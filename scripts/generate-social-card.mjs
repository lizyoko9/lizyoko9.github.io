import { readFile } from 'node:fs/promises';
import sharp from 'sharp';

// Share the site's lettering with both PNGs, including its hand-drawn L.
const mark = (await readFile(new URL('../src/assets/wordmark.svg', import.meta.url), 'utf8'))
  .replace(/<svg[^>]*>|<\/svg>/g, '')
  .replaceAll('currentColor', '#252723')
  .replaceAll('<use href=', '<use xlink:href=');
const defs = mark.match(/<defs>[\s\S]*?<\/defs>/)[0];
const namespaces = 'xmlns="http://www.w3.org/2000/svg" xmlns:xlink="http://www.w3.org/1999/xlink"';
const favicon = `<svg ${namespaces} width="64" height="64" viewBox="-43 -13 230 230">
  ${defs}
  <rect x="-43" y="-13" width="230" height="230" rx="32" fill="#faf6eb"/>
  <use xlink:href="#liz-step-L" stroke="#c1321b" stroke-width="8" fill="none"/>
  <use xlink:href="#liz-serif-L" fill="#202d30" stroke="#202d30" stroke-width="3"/>
</svg>`;

const card = `<svg ${namespaces} width="1200" height="630">
  <defs>
    <linearGradient id="sky" x2="0" y2="1">
      <stop stop-color="#87b8cc"/><stop offset=".6" stop-color="#d6e0d3"/><stop offset="1" stop-color="#fff0cc"/>
    </linearGradient>
    <pattern id="rails" width="42" height="80" patternUnits="userSpaceOnUse">
      <rect width="5" height="80" fill="#c33523"/><rect width="1" height="80" fill="#f77d46"/>
    </pattern>
  </defs>
  <rect width="1200" height="630" fill="#faf6eb"/>
  <rect width="1200" height="275" fill="url(#sky)"/>
  <circle cx="848" cy="103" r="29" fill="#fffde7"/>
  <rect x="809" y="64" width="78" height="78" fill="none" stroke="#e51e10" stroke-width="2"/>
  <path d="M0 195H40V165H95V195H127V180H157V160H219V195H260V150H302V133H325V150H355V200H403V180H467V201H535V181H585V160H648V213H723V172H769V188H960V130H1015V185H1200V280H0Z" fill="#adc0b8"/>
  <path d="M0 208H93V226H174V185H224V230H312V202H430V214H528V193H568V215H685V203H785V227H875V162H943V190H995V160H1090V129H1200V284H0Z" fill="#637e7e"/>
  <path d="M0 180Q211 245 351 102M0 194Q211 253 351 110M351 102Q508 182 674 -4M351 110Q520 191 685 -4" fill="none" stroke="#516c71" stroke-width="1.5"/>
  <path d="M349 87H354L357 275H344Z" fill="#294649"/>
  <path d="M334 101H368M334 110H368" stroke="#294649" stroke-width="4"/>
  <g transform="translate(0 220) skewY(-4)">
    <rect width="1200" height="70" fill="url(#rails)"/>
    <path d="M0 0H1200M0 24H1200" stroke="#d33822" stroke-width="7"/>
    <rect y="66" width="1200" height="27" fill="#d33822"/>
    <rect y="93" width="1200" height="220" fill="#faf6eb"/>
  </g>
  <g transform="translate(82 336)">${mark}</g>
  <text x="82" y="590" font-family="Georgia, serif" font-style="italic" font-size="30" font-weight="bold" fill="#202d30">Lizyoko</text>
  <text x="1115" y="590" text-anchor="end" font-family="monospace" font-size="21" fill="#515e5e">lizyoko9.github.io</text>
</svg>`;

for (const [name, svg] of [['social-card', card], ['favicon', favicon]]) {
  await sharp(Buffer.from(svg)).png({ compressionLevel: 9, palette: true }).toFile(`public/${name}.png`);
  console.log(`Generated public/${name}.png`);
}
