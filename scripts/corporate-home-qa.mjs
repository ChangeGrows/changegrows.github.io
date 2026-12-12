import assert from "node:assert/strict";
import {readFileSync} from "node:fs";
const files=["index.html","companies/index.html","careers/index.html","investors/index.html"];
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
console.log("PASS: Independent corporate homepage assets, Boho animation, Buzzi and brandmark");
