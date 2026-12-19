import assert from "node:assert/strict";
import { test } from "node:test";
import { existsSync } from "node:fs";
import { estimate } from "../../lib/estimate";
import { INDUSTRY_GROUPS } from "../../lib/content/industries";
import { equipment } from "../../lib/content/equipment";
import { comparisons } from "../../lib/content/comparisons";
import { projects, scenarios } from "../../lib/content/projects";
import { STAGES } from "../../lib/content/stages";
import { NAV } from "../../lib/site";

test("annual time and capacity use hands-on minutes and the chosen fraction", () => {
  const result = estimate(80, 25, 55, 30)!;
  assert.equal(result.hours, 400);
  assert.equal(result.annual, 22000);
  assert.equal(result.recovered, 120);
  assert.equal(result.value, 6600);
  assert.equal(estimate(10, 10, 45, 0)?.value, 0);
  assert.equal(estimate(0, 60, 45, 100)?.hours, 0);
  assert.equal(estimate(-1, 10, 45, 30), null);
  assert.equal(estimate(10, NaN, 45, 30), null);
  assert.equal(estimate(10, 60, 45, 101), null);
});

test("every page has a local 3D poster and a real project or exercise anchor", () => {
  const anchors = new Set([...projects, ...scenarios].map(entry => entry.id));
  for (const group of INDUSTRY_GROUPS) {
    const scene = equipment[group.slug];
    assert.ok(scene, group.slug);
    assert.ok(existsSync(`public/flow/${scene.kind}.webp`), scene.kind);
    assert.ok(anchors.has(scene.example), scene.example);
  }
});

test("stage links retain existing deep links and follow the delivery sequence", () => {
  const targets = NAV.find(group => group.href === "/services")!.items.map(item => item.href);
  assert.deepEqual(targets.slice(0,4), STAGES.map(s => "/services#" + s.id));
  assert.ok(targets.includes("/services#scale") && targets.includes("/assessment"));
});

test("each comparison has a distinct route and a vendor source", () => {
  assert.equal(new Set(comparisons.map(c=>c.slug)).size,comparisons.length);
  for(const entry of comparisons){
    assert.ok(entry.sources.length>0);
    for(const [,url] of entry.sources) assert.equal(new URL(url).protocol,"https:");
  }
});
