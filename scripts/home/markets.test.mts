import assert from "node:assert/strict";
import { existsSync } from "node:fs";
import { test } from "node:test";
import { workflows } from "../../lib/content/workflow-review";
import { STUDY_TAGS } from "../../lib/content/industries";
import { SECTORS } from "../../lib/content/sectors";
import { studyArt } from "../../lib/content/study-art";
import nextConfig from "../../next.config";
import { NAV, SITE_URL } from "../../lib/site";
import { studyEmail } from "../../lib/study-email";

test("the menu, the record review and the industry pages name the same sectors", () => {
  assert.equal(new Set(SECTORS.map(s => s.slug)).size, SECTORS.length);
  const links = NAV.find(item => item.href === "/industries")!.items;
  assert.deepEqual(
    links.filter(link => link.href.startsWith("/industries/")).map(link => link.href),
    SECTORS.map(s => "/industries/" + s.slug));
  assert.deepEqual(workflows.map(w => w.sector.slug), SECTORS.map(s => s.slug));
  for (const w of workflows) assert.ok(w.unit && w.test, w.sector.slug + " needs its own review");
});

test("published case studies keep the tags of the retired industry pages", () => {
  for (const slug of ["manufacturing", "healthcare", "franchises", "federal-state-local", "public-safety", "infrastructure-utilities"]) {
    assert.ok(STUDY_TAGS.includes(slug), slug);
  }
  assert.equal(new Set(STUDY_TAGS).size, STUDY_TAGS.length);
});

test("every retired industry address goes somewhere", async () => {
  const config = ("redirects" in nextConfig ? nextConfig : (nextConfig as unknown as { default: typeof nextConfig }).default);
  const redirects = await config.redirects!();
  const pages = new Set(SECTORS.map(s => s.slug));
  for (const slug of STUDY_TAGS.filter(tag => !pages.has(tag))) {
    assert.ok(redirects.some(r => r.source === "/industries/" + slug), slug);
  }
  for (const slug of pages) {
    assert.ok(!redirects.some(r => r.source === "/industries/" + slug), slug + " must not be redirected");
  }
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
