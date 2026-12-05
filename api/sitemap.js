// Vercel serverless function: /sitemap.xml -> live sitemap (home page + every active product),
// generated on each request from the products table so it never goes stale as products change.
const SB = 'https://pkgkyfaeabcaxpoawsso.supabase.co';
const KEY = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6InBrZ2t5ZmFlYWJjYXhwb2F3c3NvIiwicm9sZSI6ImFub24iLCJpYXQiOjE3OTQ5Nzg1OTgsImV4cCI6MjExMDU1NDU5OH0.rgT2x_dzf6wD4dr89iRYiuV3CY6dPN-L9a4G5JLuy_8'; // public anon key (same one the website already uses)
const SITE = 'https://salis-store-eg.vercel.app';
const esc = s => String(s == null ? '' : s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
module.exports = async (req, res) => {
  let ids = [];
  try {
    const r = await fetch(SB + '/rest/v1/products?active=eq.true&select=id&order=sort.asc,id.asc&limit=5000', { headers: { apikey: KEY, Authorization: 'Bearer ' + KEY } });
    if (r.ok) { const rows = await r.json(); ids = (rows || []).map(x => parseInt(x.id, 10)).filter(n => Number.isInteger(n) && n > 0); }
  } catch (e) { ids = []; }
  const urls = [{ loc: SITE + '/', priority: '1.0', changefreq: 'daily' }]
    .concat(ids.map(id => ({ loc: SITE + '/p/' + id, priority: '0.8', changefreq: 'weekly' })));
  const xml = '<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n'
    + urls.map(u => '  <url><loc>' + esc(u.loc) + '</loc><changefreq>' + u.changefreq + '</changefreq><priority>' + u.priority + '</priority></url>').join('\n')
    + '\n</urlset>\n';
  res.statusCode = 200;
  res.setHeader('Content-Type', 'application/xml; charset=utf-8');
  res.setHeader('Cache-Control', 'public, s-maxage=3600, stale-while-revalidate=86400');
  res.end(xml);
};
