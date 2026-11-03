import sharp from 'sharp';

const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="1200" height="630" viewBox="0 0 1200 630">
<defs><linearGradient id="bg" x2="1" y2="1"><stop stop-color="#f8fafc"/><stop offset="1" stop-color="#e0f2fe"/></linearGradient>
<linearGradient id="accent"><stop stop-color="#2563eb"/><stop offset="1" stop-color="#0891b2"/></linearGradient></defs>
<rect width="1200" height="630" fill="url(#bg)"/>
<path d="M80 80H1120" stroke="#cbd5e1" stroke-width="2"/>
<rect x="80" y="80" width="140" height="6" rx="3" fill="#2563eb"/>
<text x="80" y="164" font-family="Arial, sans-serif" font-size="22" letter-spacing="5" fill="#475569">LIZYOKO / TECHNICAL NOTES</text>
<text x="76" y="322" font-family="Arial, sans-serif" font-weight="700" font-size="110" fill="url(#accent)">&lt;Lizlog /&gt;</text>
<text x="84" y="404" font-family="Arial, sans-serif" font-size="32" fill="#334155">Communications · Agent · AI Systems</text>
<path d="M84 456C105 436 126 436 147 456S189 476 210 456S252 436 273 456S315 476 336 456" fill="none" stroke="#fb7185" stroke-width="7" stroke-linecap="round"/>
<text x="84" y="550" font-family="Arial, sans-serif" font-size="23" fill="#475569">lizyoko9.github.io</text>
</svg>`;
await sharp(Buffer.from(svg)).png({ compressionLevel: 9, palette: true }).toFile('public/social-card.png');
console.log('Generated 1200×630 social card');
