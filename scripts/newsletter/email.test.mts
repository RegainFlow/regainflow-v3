import assert from "node:assert/strict";
import { test } from "node:test";

import { confirmEmail, postIssue, RESEND_UNSUBSCRIBE, type IssuePost } from "../../lib/email";
import { sender } from "../../lib/mail";

const URL = "https://www.regainflow.com/newsletter/confirm?token=abc_DEF-123";

test("the confirmation carries the link in both the HTML and the text", () => {
  const message = confirmEmail({ email: "reader@example.com", confirmUrl: URL });
  assert.ok(message.html.includes(`href="${URL}"`));
  assert.ok(message.text.includes(URL));
  assert.match(message.text, /7 days/);
});

test("the subscriber's address is escaped", () => {
  const message = confirmEmail({ email: `"><script>x</script>@example.com`, confirmUrl: URL });
  assert.ok(!message.html.includes("<script>"));
  assert.ok(message.html.includes("&lt;script&gt;"));
});

const post: IssuePost = {
  title: "Costs & <budgets>",
  summary: "What it takes.",
  url: "https://www.regainflow.com/insights/blog/costs",
  date: "October 16, 2026",
  topic: "Production AI",
  author: "Leo Ramirez",
  minutes: 6,
  takeaways: ["First", "Second"],
};

test("an issue escapes the post and keeps Resend's unsubscribe placeholder intact", () => {
  const message = postIssue(post, RESEND_UNSUBSCRIBE);
  assert.equal(message.subject, post.title);
  assert.ok(message.html.includes("Costs &amp; &lt;budgets&gt;"));
  assert.ok(message.html.includes(`href="${RESEND_UNSUBSCRIBE}"`));
  assert.ok(message.text.includes(`Unsubscribe: ${RESEND_UNSUBSCRIBE}`));
  assert.ok(message.text.includes("02  Second"));
});

test("an issue without takeaways or a cover leaves both out", () => {
  const message = postIssue({ ...post, takeaways: [] }, RESEND_UNSUBSCRIBE);
  assert.ok(!message.html.includes("TL;DR"));
  assert.ok(!message.html.includes("<img"));
});

test("sender names a bare address and leaves a named one alone", () => {
  assert.equal(sender("insights@mail.regainflow.com", "RegainFlow"), "RegainFlow <insights@mail.regainflow.com>");
  assert.equal(sender("RegainFlow <insights@mail.regainflow.com>", "RegainFlow"), "RegainFlow <insights@mail.regainflow.com>");
});
