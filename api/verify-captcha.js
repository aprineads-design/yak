module.exports = async (req, res) => {
  res.setHeader('Cache-Control', 'no-store');
  if (req.method !== 'POST') return res.status(405).json({success:false});
  const secret = process.env.RECAPTCHA_SECRET_KEY;
  if (!secret) return res.status(500).json({success:false,message:'Secret Key belum dikonfigurasi di Vercel.'});
  const token = req.body?.token;
  if (typeof token !== 'string' || !token || token.length > 10000) return res.status(400).json({success:false,message:'Token tidak valid.'});
  try {
    const response = await fetch('https://www.google.com/recaptcha/api/siteverify', {method:'POST',body:new URLSearchParams({secret,response:token}),signal:AbortSignal.timeout(10000)});
    const result = await response.json();
    if (!response.ok || !result.success || result.hostname !== 'projects.yakkdev.my.id') return res.status(403).json({success:false,message:'Verifikasi Google gagal. Periksa key dan domain.'});
    return res.status(200).json({success:true});
  } catch { return res.status(502).json({success:false,message:'Server verifikasi tidak dapat dihubungi.'}); }
};
