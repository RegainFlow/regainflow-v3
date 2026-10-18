/**
 * Renders the newsletter's emails, and sends an issue.
 *
 *   pnpm newsletter:mail confirm                     preview the confirmation email
 *   pnpm newsletter:mail confirm --to <email>        send a sample of it to one address
 *   pnpm newsletter:mail post <slug>                 preview the issue for a published post
 *   pnpm newsletter:mail post <slug> --to <email>    send that issue to one address
 *   pnpm newsletter:mail post <slug> --broadcast     send it to everyone in RESEND_SEGMENT_ID
 *   pnpm newsletter:mail:prod ...                    the same, reading posts from production (.env)
 *
 * Every run writes the HTML to `.newsletter/` to open in a browser, so a
 * preview never needs a send. `--to` goes through Resend's single-send
 * endpoint and is the way to check a real inbox; the unsubscribe link in it is
 * a placeholder, because only a broadcast has a per-contact one.
 *
 * `--broadcast` is a Resend broadcast named `post:<slug>`, which Resend sends
 * to every subscribed contact in the segment with its own unsubscribe link and
 * headers. It refuses when a broadcast of that name has already gone out, so a
 * re-run cannot mail every subscriber twice; `--again` overrides that.
 */

import { mkdir, writeFile } from "node:fs/promises";
import { join } from "node:path";

import { resolveAuthor } from "@/lib/content/blog-authors";
import { postDate, readingMinutes } from "@/lib/content/blog";
import { topicBySlug } from "@/lib/content/blog-topics";
import { confirmEmail, postIssue, RESEND_UNSUBSCRIBE, type RenderedEmail } from "@/lib/email";
import { sender } from "@/lib/mail";
import { CONTACT_EMAIL, SITE_NAME, SITE_URL } from "@/lib/site";

import { requireEnv } from "./case-study/core.mjs";
import { client } from "./case-study/remote.mjs";

const API = "https://api.resend.com";
const OUT = ".newsletter";

const args = process.argv.slice(2);
const flag = (name: string) => args.includes(name);
const option = (name: string) => {
  const at = args.indexOf(name);
  return at === -1 ? undefined : args[at + 1];
};

const [kind, slug] = args;
const to = option("--to");

if (kind === "confirm") {
  // The token is a dummy: pressing the button lands on the expired page.
  const message = confirmEmail({
    email: to ?? "you@example.com",
    confirmUrl: `${SITE_URL}/newsletter/confirm?token=sample`,
  });
  await preview("confirm", message);
  if (to) await sendOne(to, message);
} else if (kind === "post" && slug) {
  const name = `post:${slug}`;

  if (flag("--broadcast")) {
    const message = postIssue(await loadPost(slug), RESEND_UNSUBSCRIBE);
    await preview(slug, message);
    await broadcast(name, message);
  } else {
    const message = postIssue(await loadPost(slug), `mailto:${CONTACT_EMAIL}?subject=Unsubscribe`);
    await preview(slug, message);
    if (to) await sendOne(to, message);
  }
} else {
  console.error("Usage: newsletter:mail confirm [--to <email>] | post <slug> [--to <email> | --broadcast]");
  process.exit(1);
}

async function loadPost(slug: string) {
  const { data, error } = await client()
    .from("blog_posts")
    .select("slug, title, summary, published, author, topic, body, cover_url, cover_alt, takeaways")
    .eq("slug", slug)
    .eq("status", "published")
    .maybeSingle();

  if (error) throw new Error(`Could not read blog_posts: ${error.message}`);
  if (!data) {
    const host = new URL(requireEnv("SUPABASE_URL")).host;
    throw new Error(`No published post "${slug}" in ${host}.`);
  }

  const cover = data.cover_url
    ? { src: data.cover_url.startsWith("/") ? `${SITE_URL}${data.cover_url}` : data.cover_url, alt: data.cover_alt ?? "" }
    : undefined;

  return {
    title: data.title,
    summary: data.summary,
    url: `${SITE_URL}/insights/blog/${data.slug}`,
    date: postDate(data.published),
    topic: topicBySlug(data.topic)?.name,
    author: resolveAuthor(data.author).name,
    minutes: readingMinutes(data.body),
    cover,
    takeaways: data.takeaways ?? [],
  };
}

async function preview(name: string, message: RenderedEmail): Promise<void> {
  await mkdir(OUT, { recursive: true });
  const path = join(OUT, `${name}.html`);
  await writeFile(path, message.html);
  console.log(`Subject: ${message.subject}`);
  console.log(`Preview: ${path}`);
}

function resend(path: string, body?: unknown): Promise<Response> {
  return fetch(`${API}${path}`, {
    method: body === undefined ? "GET" : "POST",
    headers: {
      Authorization: `Bearer ${requireEnv("RESEND_API_KEY")}`,
      "Content-Type": "application/json",
    },
    body: body === undefined ? undefined : JSON.stringify(body),
  });
}

async function sendOne(address: string, message: RenderedEmail): Promise<void> {
  const response = await resend("/emails", {
    from: sender(requireEnv("RESEND_FROM"), SITE_NAME),
    to: [address],
    reply_to: CONTACT_EMAIL,
    subject: message.subject,
    html: message.html,
    text: message.text,
  });

  if (!response.ok) throw new Error(`Resend refused the email: ${response.status} ${await response.text()}`);
  console.log(`Sent to ${address}.`);
}

async function broadcast(name: string, message: RenderedEmail): Promise<void> {
  const segment = requireEnv("RESEND_SEGMENT_ID");

  const listed = await resend("/broadcasts");
  if (!listed.ok) throw new Error(`Could not list broadcasts: ${listed.status} ${await listed.text()}`);
  const { data } = (await listed.json()) as { data: { name: string | null; status: string }[] };
  const earlier = data.find((item) => item.name === name && item.status !== "draft");

  if (earlier && !flag("--again")) {
    throw new Error(`A broadcast named "${name}" is already ${earlier.status}. Re-run with --again to send it a second time.`);
  }

  const response = await resend("/broadcasts", {
    segment_id: segment,
    name,
    from: sender(requireEnv("RESEND_FROM"), SITE_NAME),
    reply_to: CONTACT_EMAIL,
    subject: message.subject,
    html: message.html,
    text: message.text,
    send: true,
  });

  if (!response.ok) throw new Error(`Resend refused the broadcast: ${response.status} ${await response.text()}`);
  const { id } = (await response.json()) as { id: string };
  console.log(`Broadcast ${id} sent to segment ${segment}. Status: https://resend.com/broadcasts/${id}`);
}
