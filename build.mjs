// Builds the pages from the app repository's docs/store-listing.md (sections 6–8), in Glowby's look.
// Run: node build.mjs ../glowby/docs/store-listing.md
import fs from 'node:fs';

const md = fs.readFileSync(process.argv[2], 'utf8').replaceAll('\r\n', '\n');
const blocks = [...md.matchAll(/```html\n([\s\S]*?)```/g)].map((m) => m[1]);
if (blocks.length !== 3) throw new Error(`expected 3 html blocks, got ${blocks.length}`);

const SCENE = `<svg class="scene" viewBox="0 0 340 120" preserveAspectRatio="xMidYMax slice" aria-hidden="true">
  <path class="cloud" d="M14 40a12 12 0 0 1 12 -12a16 16 0 0 1 27 -5a12 12 0 0 1 19 9a8 8 0 0 1 1 17H14z"/>
  <path class="cloud" d="M262 26a9 9 0 0 1 9 -9a12 12 0 0 1 21 -4a9 9 0 0 1 14 7a6 6 0 0 1 1 13h-45z"/>
  <path class="h1" d="M0 92Q90 70 180 86T340 80V120H0z"/>
  <path class="h2" d="M0 108Q120 88 220 102T340 98V120H0z"/>
</svg>`;

const page = ({ name, title, heading, sub = '', body, buddy, home = false }) => `<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">
<title>${title}</title>
<meta name="description" content="Glowby is a glow companion that helps you find out what helps you sleep.">
<meta name="theme-color" content="#CFE7FF" media="(prefers-color-scheme: light)">
<meta name="theme-color" content="#140D33" media="(prefers-color-scheme: dark)">
<link rel="icon" type="image/png" href="favicon.png">
<link rel="apple-touch-icon" href="img/icon.png">
<link rel="stylesheet" href="style.css">
</head>
<body${home ? ' class="home"' : ''}>
<div class="sky">
${SCENE}
<header class="top">
  <a class="brand" href="./"><img src="img/icon.png" alt="">Glowby</a>
  <nav aria-label="Pages">${[['support', 'Support'], ['privacy', 'Privacy'], ['terms', 'Terms']]
    .map(([n, l]) => `<a href="${n}.html"${n === name ? ' aria-current="page"' : ''}>${l}</a>`).join('')}</nav>
</header>
<div class="hero">
  ${buddy}
  <div>
    <h1>${heading}</h1>
    ${sub}
  </div>
</div>
</div>
<main>
${body}
</main>
<footer>
  <p>Glowby is made by Afonso Cardoso in Portugal · <a href="mailto:glowbysupport@gmail.com">glowbysupport@gmail.com</a></p>
  <p><a href="support.html">Support</a> · <a href="privacy.html">Privacy Policy</a> · <a href="terms.html">Terms of Service</a></p>
</footer>
</body>
</html>
`;

const base = 'https://afonso-projects.github.io/glowby-site';
const names = ['privacy', 'support', 'terms'];
blocks.forEach((html, i) => {
  const name = names[i];
  let body = html.match(/<body>\n?([\s\S]*?)<\/body>/)[1];
  const heading = body.match(/<h1>(.*?)<\/h1>/)[1];
  body = body.replace(/<h1>.*?<\/h1>\n?/, '');
  const date = body.match(/<p class="muted">(Last updated[^<]*)<\/p>\n?/);
  if (date) body = body.replace(date[0], '');
  // Links between the pages stay inside the site.
  body = body.replaceAll(`${base}/`, '').trim();
  if (/\[[a-z][^\]]*\]/i.test(body.replace(/<[^>]+>/g, ''))) throw new Error(`${name} still has a [placeholder]`);
  fs.writeFileSync(`${name}.html`, page({
    name, title: heading, heading: heading.replace(/^Glowby /, ''),
    sub: date ? `<p class="muted">${date[1]}</p>` : `<p class="muted">Answers about your glow companion</p>`,
    buddy: `<img class="buddy" src="img/${name}.svg" alt="">`,
    body: `<div class="card">\n${body}\n</div>`,
  }));
});

const tile = (href, img, title, text) => `<a class="tile" href="${href}"><img src="img/${img}.svg" alt=""><div><b>${title}</b><span>${text}</span></div></a>`;
fs.writeFileSync('index.html', page({
  name: 'home', home: true, title: 'Glowby: find out what helps you sleep',
  heading: 'Find out what helps <em>you</em> sleep',
  sub: `<p class="lead">I’m a glow companion. I grow while we find out what helps you sleep, and I never shrink if you miss a day.</p>
    <ul class="facts"><li style="--c:var(--sunshine)">14-night experiments</li><li style="--c:var(--turquoise)">Works offline</li><li style="--c:var(--lime)">Stays on your phone</li></ul>`,
  buddy: `<div class="glow"><img src="img/hero.svg" alt="Glowby, a small purple glow companion with two antennae"></div>`,
  body: `<div class="tiles">
${tile('support.html', 'support', 'Support', 'How experiments, tuck-ins and check-ins work, and how to reach us')}
${tile('privacy.html', 'privacy', 'Privacy Policy', 'Everything you enter stays on your phone. We can’t see it.')}
${tile('terms.html', 'terms', 'Terms of Service', 'The agreement for using Glowby')}
</div>`,
}));
