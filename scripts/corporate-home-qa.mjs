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


// Shelved Tranquify is absent from every public discovery surface.
// Preserve the other six brands and the original art/hover functionality.
const companiesPage=readFileSync("companies/index.html","utf8");
assert.equal((home.match(/data-company="\\d+"/g)||[]).length,6,"All six active companies remain");
assert.match(home,/data-company="2" href="https:\\/\\/convert\\.changegrowsinc\\.com\\//);
assert.match(home,/data-company="3" href="https:\\/\\/buzzi\\.changegrowsinc\\.com\\//);
assert.match(home,/data-company="5" href="https:\\/\\/boho\\.chat\\//);
assert.doesNotMatch(home,/data-company="6"|href="\\/tranquify\\/"|alt="Tranquify original/i);
assert.doesNotMatch(companiesPage,/portfolio-tranquify-logo|href="\\/tranquify\\/"|<h3>Tranquify<\\/h3>/i);
assert.equal(existsSync("tranquify/index.html"),false,"Shelved landing page must not be published");
assert.equal(existsSync("assets/tranquify-logo.svg"),false,"Shelved logo must not be publicly served");
assert.match(companiesPage,/<h3>Robić<\\/h3>/);
assert.match(companiesPage,/<h3>Pages<\\/h3>/);

console.log("PASS: Independent corporate homepage assets, Boho animation, Buzzi and brandmark");
