import assert from "node:assert/strict";
import {readFileSync,existsSync} from "node:fs";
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


// Verify Tranquify is fully absent from the public homepage and company directory.
const companiesPage=readFileSync("companies/index.html","utf8");
assert.match(home, /data-company="6" href="https:\/\/wellness\.changegrowsinc\.com\/" title="Explore ChangeGrows Wellness">Wellness<\/a>/, 'Wellness is linked in the visible homepage company strip');
assert.match(companiesPage, /<h3>Wellness<\/h3>[\s\S]*?href="https:\/\/wellness\.changegrowsinc\.com\/">Visit Wellness<\/a>/, 'Companies directory links the public Wellness app');
const featured=[...home.matchAll(/data-company="([0-9]+)"/g)].map(match=>match[1]);
assert.deepEqual(featured,["6","0","1","2","3","4","5"],"Wellness hover and the six established company scenes remain");
const botanicalScene=readFileSync("assets/wellness-hover-garden.svg","utf8");
assert.match(home, /cg-company-6 cg-wellness-hover-scene/,"Wellness gets its own hover artwork layer");
assert.match(home, /cg-wellness-scene-active/,"Wellness hover state activates its scene styling");
assert.match(home, /--a:#f4e2c8;--b:#d4b88f;--c:#7a8d68/,"Wellness gradient remains isolated");
assert.match(botanicalScene, /ChangeGrows/,"Botanical scene contains the ChangeGrows sign");
assert.match(botanicalScene, /Wellness/,"Botanical scene contains the Wellness sign");
assert.match(botanicalScene, /plant-breeze/,"Botanical leaves sway independently");
assert.match(botanicalScene, /prefers-reduced-motion/,"Plant motion respects reduced-motion settings");
assert.ok(home.includes('<a data-company="1" href="/marketplace">Marketplace</a>'),"Marketplace homepage carousel must open the independent storefront, not Companies");
assert.ok(!home.includes('<a data-company="1" href="/companies/">Marketplace</a>'),"Marketplace must not route to the corporate Companies directory");
assert.ok(home.includes("touchMode&&a.dataset.company!=='1'&&active!==+a.dataset.company"),"Marketplace must navigate on the first touch instead of using the touch-preview handler");
assert.ok(home.includes('data-company="2" href="https://convert.changegrowsinc.com/"'),"Convert stays in the featured carousel");
assert.ok(home.includes('data-company="3" href="https://buzzi.changegrowsinc.com/"'),"Buzzi stays in the featured carousel");
assert.ok(home.includes('data-company="5" href="https://boho.chat/"'),"Boho stays in the featured carousel");
assert.ok(!home.includes('href="/tranquify/"'),"Homepage must not advertise Tranquify");
assert.ok(!home.includes('alt="Tranquify original'),"Homepage must not render the archived Tranquify wordmark");
assert.ok(!companiesPage.includes('Tranquify'),"Public directory must not advertise Tranquify");
assert.ok(!companiesPage.includes('href="/tranquify/"'),"Public directory must not link to Tranquify");
assert.equal(existsSync("tranquify/index.html"),false,"Shelved landing page must not be published");
assert.equal(existsSync("assets/tranquify-logo.svg"),false,"Shelved logo must not be publicly served");
assert.ok(companiesPage.includes('<h3>Robić</h3>'));
assert.ok(companiesPage.includes('<h3>Pages</h3>'));

console.log("PASS: Independent corporate homepage assets, Boho animation, Buzzi and brandmark");
