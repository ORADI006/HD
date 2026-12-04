const SUPABASE_URL = 'https://cxwlfplkimnqlzmdsajj.supabase.co';
const PUBLISHABLE_KEY = 'sb_publishable_ISAB6iARgJB_F0n9kr4l-A_4NLPH4_n';
module.exports = async (req, res) => {
  try {
    const url = new URL(req.url, 'https://hd-portfolio-hd.vercel.app');
    if (!url.pathname.startsWith('/api/')) return res.status(404).json({ error: 'Route introuvable.' });
    const route = url.pathname.slice(5);
    const requestOrigin = req.headers.origin || '';
    let originHost = '';
    try { originHost = new URL(requestOrigin).hostname; } catch (_) {}
    const trustedOrigin = originHost === 'hd-portfolio-hd.vercel.app'
      || originHost === 'hd-oradi006s-projects.vercel.app'
      || originHost === 'hd-git-main-oradi006s-projects.vercel.app'
      || /^hd-[a-z0-9]+-oradi006s-projects\\.vercel\\.app$/.test(originHost);
    if (!['GET','HEAD','OPTIONS'].includes(req.method) && !trustedOrigin) return res.status(403).json({ error: 'Origine de requête non autorisée.' });
    if (!route || route.includes('..')) return res.status(404).json({ error: 'Route introuvable.' });
    const headers = { apikey: PUBLISHABLE_KEY, origin: requestOrigin || 'https://hd-portfolio-hd.vercel.app',
      'x-forwarded-for': req.headers['x-forwarded-for'] || req.socket?.remoteAddress || 'unknown' };
    if (req.headers.cookie) headers.cookie = req.headers.cookie;
    if (req.headers.authorization) headers.authorization = req.headers.authorization;
    if (req.headers['content-type']) headers['content-type'] = req.headers['content-type'];
    let body;
    if (!['GET','HEAD'].includes(req.method)) {
      if (req.body !== undefined && req.body !== null) {
        body = Buffer.isBuffer(req.body) ? req.body : Buffer.from(typeof req.body === 'string' ? req.body : JSON.stringify(req.body));
      } else {
        const chunks=[]; let size=0;
        for await (const chunk of req) { size+=chunk.length; if(size>2*1024*1024) return res.status(413).json({error:'Requête trop volumineuse.'}); chunks.push(chunk); }
        body=Buffer.concat(chunks);
      }
    }
    const upstream=await fetch(SUPABASE_URL+'/functions/v1/hadassa-admin/'+route+url.search,{method:req.method,headers,body,redirect:'manual'});
    res.statusCode=upstream.status;
    res.setHeader('Content-Type',upstream.headers.get('content-type')||'application/json');
    res.setHeader('Cache-Control','no-store');
    const cookies=typeof upstream.headers.getSetCookie==='function'?upstream.headers.getSetCookie():(upstream.headers.get('set-cookie')?[upstream.headers.get('set-cookie')]:[]);
    if(cookies.length)res.setHeader('Set-Cookie',cookies);
    res.end(Buffer.from(await upstream.arrayBuffer()));
  } catch(error) { console.error('HADASSA API proxy:',error); res.status(502).json({error:'Le service d’administration est momentanément indisponible.'}); }
};