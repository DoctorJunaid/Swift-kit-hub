export default function handler(req, res) {
  res.status(410);
  res.setHeader('Content-Type', 'text/html; charset=utf-8');
  res.setHeader('X-Robots-Tag', 'noindex, nofollow');
  res.setHeader('Cache-Control', 'public, max-age=86400');
  res.send(
    '<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><meta name="robots" content="noindex, nofollow"><title>410 Gone — SwiftKitHub</title></head><body style="font-family:system-ui,-apple-system,sans-serif;max-width:560px;margin:80px auto;padding:0 20px;color:#0f172a;line-height:1.6"><h1 style="font-size:22px;margin-bottom:8px">Page permanently removed (410)</h1><p style="color:#475569;font-size:15px">SwiftKitHub now focuses exclusively on 2026 e-commerce seller fee, import tariff, and payout calculators.</p><p style="margin-top:20px"><a href="/" style="color:#047857;font-weight:600;text-decoration:none">Open Seller Fee &amp; Payout Ledger &rarr;</a></p></body></html>'
  );
}
