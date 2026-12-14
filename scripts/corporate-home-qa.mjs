import assert from "node:assert/strict";
import {readFileSync} from "node:fs";
const files=["index.html","about/index.html","companies/index.html","careers/index.html","investors/index.html"];
for(const name of files){
  const html=readFileSync(name,"utf8");
  assert.doesNotMatch(html,/https?:\/\/[^"')\s]*base44\./i,`${name} still depends on legacy hosted media`);
  assert.match(html,/\/assets\/changegrows-leaf\.svg/,`${name} must use local ChangeGrows brandmark`);
}
const home=readFileSync("index.html","utf8");
const leaf=readFileSync("assets/changegrows-leaf.svg","utf8");
assert.match(leaf,/<svg[^>]+viewBox=/);
assert.match(leaf,/<path\b/);
assert.match(home, /expressive-eyes-v2-2026-12-12/);
assert.equal((home.match(/class="cg-boho-open-eyes"/g)||[]).length,2,"Boho must have awake eyes in hero and Ask Boho button");
assert.match(home, /@keyframes cg-boho-true-blink/);
assert.match(home, /@keyframes cg-boho-open-between-blinks/);
assert.match(home, /href="https:\/\/boho\.chat\//);
assert.match(home, /data-company="3" href="https:\/\/buzzi\.changegrowsinc\.com\//);

for(const name of files){
  const html=readFileSync(name,"utf8");
  const nav=html.match(/<nav[^>]*aria-label="Corporate navigation"[^>]*>[\s\S]*?<\/nav>/)?.[0];
  assert.ok(nav,`${name} must include corporate navigation`);
  assert.match(nav,/<a href="\/about\/"[^>]*>About<\/a>|<a href="\/about\/"[^>]*>ABOUT<\/a>/,`${name} must keep a visible About link`);
  assert.ok(nav.indexOf('href="/about/"') < nav.indexOf('href="/companies/'),`${name} must put About before Companies`);
  for(const route of ["/companies/","/careers/","/investors/"]) {
    assert.ok(nav.includes('href="'+route),`${name} missing navigation to ${route}`);
  }
}
const about=readFileSync("about/index.html","utf8");
assert.match(about,/The future grows from change\./,"About hero heading");
assert.doesNotMatch(about,/id="cg-about-hero-proportions"/,"About leaf should use the original large corporate sizing");


assert.match(about,/id="cg-about-warm-spectrum"/,"Warm spectrum styles must be present");
assert.match(about,/id="cg-about-spectrum"/,"Warm spectrum must be scoped to About");
for(const section of ["who","story","values-section","research","ending"]) {
  assert.match(about,new RegExp('class="section '+section+'"'),"Warm-spectrum "+section+" section missing");
}
assert.match(about,/\.section p\{color:#e6e6ee\}/,"Body text stays readable on dark panels");
assert.match(about,/\.section h2\{color:#fff\}/,"Headings stay white on dark panels");
assert.match(about,/@media\(prefers-contrast:more\)/,"Higher contrast preference supported");
for(const color of ["#1b1830","#25201e","#162826","#152537","#2a1b2b"]) assert.ok(about.includes(color),`Distinct section tone ${color} missing`);
assert.match(about,/data-living-leaf/,"Original animated ChangeGrows leaf must remain");
assert.doesNotMatch(about,/<img\b/,"Warm spectrum uses CSS color, not synthetic photography");


// Tranquify keeps the approved wordmark throughout the independent corporate site.
const tranquilityPage=readFileSync("tranquify/index.html","utf8");
const companiesPage=readFileSync("companies/index.html","utf8");
const tranquilityLogo=readFileSync("assets/tranquify-logo.svg","utf8");
assert.match(tranquilityLogo,/<svg[^>]+viewBox="0 0 660 199"/);
assert.match(tranquilityLogo, /fill="#b39465"/, "Tranquify gold dot");
assert.match(home,/src="\/assets\/tranquify-logo\.svg"/);
assert.match(home,/data-company="6" href="\/tranquify\/"/);
assert.doesNotMatch(home,/<img[^>]*class="cg-original-logo cg-original-money"/,'Old Money image must no longer be displayed in Tranquify slot');
assert.match(companiesPage,/portfolio-tranquify-logo/);
assert.match(companiesPage,/href="\/tranquify\/" aria-label="Explore Tranquify"/);
assert.match(tranquilityPage,/src="\/assets\/tranquify-logo\.svg"/);

console.log("PASS: Independent corporate homepage assets, Boho animation, Buzzi and brandmark");
