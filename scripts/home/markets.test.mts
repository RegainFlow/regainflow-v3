import assert from "node:assert/strict";
import { existsSync } from "node:fs";
import { test } from "node:test";
import { workflows } from "../../lib/content/workflow-review";
import { groupBySlug, INDUSTRY_GROUPS, publicGroups } from "../../lib/content/industries";
import { marketList } from "../../lib/content/markets";
import { studyArt } from "../../lib/content/study-art";
import { NAV, SITE_URL } from "../../lib/site";
import { studyEmail } from "../../lib/study-email";

test("industry navigation resolves to unique pages in market order", () => {
  const links = NAV.find(item => item.href === "/industries")!.items;
  assert.deepEqual(links.slice(0, marketList.length).map(item => item.href),
    marketList.map(m => "/industries/" + m.slug));
  assert.equal(new Set(INDUSTRY_GROUPS.map(g => g.slug)).size, INDUSTRY_GROUPS.length);
  for (const market of marketList) {
    assert.equal(groupBySlug(market.slug)?.name, market.name);
  }
  for (const slug of ["defense-aerospace", "public-safety", "federal-state-local", "infrastructure-utilities"]) {
    assert.ok(groupBySlug(slug));
  }
  const manufacturing = groupBySlug("manufacturing")!;
  assert.equal(marketList[0].slug, manufacturing.slug);
  assert.match(manufacturing.metaTitle, /aerospace/i);
  assert.ok(manufacturing.industries.some(i => /gas turbines/i.test(i.name)));
});

test("the public lineup stays in sync without retiring historical tags", () => {
  assert.deepEqual(marketList.map(m => m.slug), ["manufacturing", "healthcare", "franchises"]);
  assert.deepEqual(workflows.map(w => w.sector), marketList.map(m => m.name));
  assert.deepEqual(publicGroups.map(g => g.slug), [...marketList.map(m => m.slug), "defense-aerospace"]);
  const links = NAV.find(item => item.href === "/industries")!.items;
  assert.deepEqual(links.filter(link => !link.external).map(link => link.label), workflows.map(w => w.sector));
  assert.ok(links.some(link => link.featured === "government" && link.external));
});

test("illustrated case studies open distinct, recipient-free email drafts", () => {
  const subjects = new Set<string>();
  for (const slug of ["aerospace-rag-evaluation", "policy-assistant-field-demonstration", "government-energy-rag-platform"]) {
    const art = studyArt(slug)!;
    assert.ok(art.imageAlt && existsSync("public" + art.image));
    const link = SITE_URL + "/insights/" + slug;
    const email = new URL(studyEmail({ slug, title: "Title", summary: "Summary" }, link));
    assert.equal(email.protocol, "mailto:");
    assert.equal(email.pathname, "");
    assert.ok(email.searchParams.get("body")?.endsWith(link));
    subjects.add(email.searchParams.get("subject")!);
  }
  assert.equal(subjects.size, 3);
});

test("new editorial content keeps its own artwork and cannot inject email headers", () => {
  const story = { slug: "new-study", title: "A&B\r\nCc: example", summary: "Parts #1 & #2" };
  assert.equal(studyArt(story.slug), undefined);
  const email = new URL(studyEmail(story, "https://example.org/a"));
  assert.equal(email.searchParams.get("subject"), "A&B Cc: example");
  assert.deepEqual([...email.searchParams.keys()], ["subject", "body"]);
  assert.ok(email.searchParams.get("body")?.startsWith(story.summary));
});
