import { CONFIRM_WINDOW_DAYS, NEWSLETTER } from "@/lib/content/newsletter";
import { SITE_NAME, SITE_URL } from "@/lib/site";

/**
 * The HTML every RegainFlow email is built from: the newsletter confirmation
 * (`sendNewsletterConfirm` in `lib/mail.ts`) and the issue that announces a new
 * post (`scripts/newsletter-mail.mts`). Each template returns HTML and a plain
 * text version, and both are sent.
 *
 * Email HTML is its own medium, and three facts shape everything below:
 *
 * - **Tables and inline styles.** Outlook on Windows renders with Word, which
 *   ignores most CSS layout. Inline styles are the baseline every client gets;
 *   the `<style>` block only adds dark mode and the phone width.
 * - **Light first, dark on request.** The site is dark, but a dark email is at
 *   the mercy of each client's dark-mode inversion. The body uses the light
 *   palette `.rf-gov` and `.rf-read` already measured; clients that honour
 *   `prefers-color-scheme` (Apple Mail, iOS Mail, Outlook for Mac) get the
 *   site's own dark tokens. The masthead is Void in both, so the wordmark
 *   always sits on the ground it was drawn for.
 * - **Fonts are a bonus.** Space Grotesk loads where a client fetches web fonts
 *   (Apple's do); everywhere else the system stack stands in. Outlook gets
 *   Arial outright, because it falls back to Times when a stack opens with a
 *   font it cannot load.
 *
 * Nothing user-supplied reaches the markup unescaped. The only such value is
 * the subscriber's address, but post titles and summaries go through `esc` too.
 */

/** The light palette from `app/globals.css` (`.rf-read[data-theme="light"]`). */
const LIGHT = {
  page: "#f6f7fa",
  card: "#ffffff",
  hairline: "#d8dde6",
  heading: "#0a1222",
  body: "#2b3445",
  slate: "#4b5568",
  link: "#1d4fd8",
};

/** The site's tokens, for clients in dark mode. */
const DARK = {
  page: "#050912",
  card: "#0a1222",
  hairline: "#253149",
  heading: "#f2f5fa",
  body: "#bcc4d0",
  slate: "#8b96aa",
  link: "#6e9bff",
};

const VOID = "#050912";
const WARM = "#f2f5fa";
const FLOW = "#2f6bff";

const SANS = "'Space Grotesk', -apple-system, BlinkMacSystemFont, 'Segoe UI', Helvetica, Arial, sans-serif";
const MONO = "'IBM Plex Mono', ui-monospace, Menlo, Consolas, monospace";

export interface RenderedEmail {
  subject: string;
  html: string;
  text: string;
}

export function esc(value: string): string {
  return value
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}

/** Dark mode and the phone width. Classes, so inline styles stay the baseline. */
const STYLE = `
  body { margin: 0; padding: 0; }
  a { text-decoration: underline; }
  @media (max-width: 620px) {
    .rf-pad { padding-left: 24px !important; padding-right: 24px !important; }
    .rf-h1 { font-size: 26px !important; }
  }
  @media (prefers-color-scheme: dark) {
    .rf-page { background: ${DARK.page} !important; }
    .rf-card { background: ${DARK.card} !important; border-color: ${DARK.hairline} !important; }
    .rf-heading, .rf-heading a { color: ${DARK.heading} !important; }
    .rf-text { color: ${DARK.body} !important; }
    .rf-muted { color: ${DARK.slate} !important; }
    .rf-link { color: ${DARK.link} !important; }
    .rf-rule { border-color: ${DARK.hairline} !important; }
    .rf-button { background: ${WARM} !important; }
    .rf-button a { color: ${VOID} !important; }
  }`;

/**
 * The page around every message: the Void masthead with the extruded wordmark,
 * a white card, and the footer under it. `label` is the mono tag at the
 * masthead's right; `preheader` is the line inboxes show after the subject.
 */
export function emailLayout(input: {
  title: string;
  preheader: string;
  label: string;
  body: string;
  footer: string;
}): string {
  return `<!doctype html>
<html lang="en" xmlns="http://www.w3.org/1999/xhtml" xmlns:o="urn:schemas-microsoft-com:office:office">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<meta name="x-apple-disable-message-reformatting">
<meta name="color-scheme" content="light dark">
<meta name="supported-color-schemes" content="light dark">
<title>${esc(input.title)}</title>
<!--[if !mso]><!-->
<link href="https://fonts.googleapis.com/css2?family=IBM+Plex+Mono:wght@400;500&family=Space+Grotesk:wght@400;500;600&display=swap" rel="stylesheet">
<!--<![endif]-->
<!--[if mso]><style>body, table, td, p, a, h1, span { font-family: Arial, sans-serif !important; }</style><![endif]-->
<style>${STYLE}</style>
</head>
<body class="rf-page" style="margin:0;padding:0;background:${LIGHT.page};">
<div style="display:none;max-height:0;overflow:hidden;opacity:0;color:transparent;">${esc(input.preheader)}&#8199;&#847;&#8199;&#847;&#8199;&#847;&#8199;&#847;&#8199;&#847;&#8199;&#847;&#8199;&#847;&#8199;&#847;</div>
<table role="presentation" class="rf-page" width="100%" cellpadding="0" cellspacing="0" border="0" style="background:${LIGHT.page};">
<tr><td align="center" style="padding:32px 12px 40px;">
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" style="max-width:600px;">
<tr><td>
<table role="presentation" class="rf-card" width="100%" cellpadding="0" cellspacing="0" border="0" style="background:${LIGHT.card};border:1px solid ${LIGHT.hairline};border-radius:8px;border-collapse:separate;overflow:hidden;">
<tr><td class="rf-pad" bgcolor="${VOID}" style="background:${VOID};padding:22px 40px;border-radius:7px 7px 0 0;">
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0"><tr>
<td style="font-family:${SANS};font-size:20px;font-weight:600;letter-spacing:-0.01em;line-height:1;">
<a href="${SITE_URL}" style="color:${WARM};text-decoration:none;text-shadow:0.5px 0.5px 0 ${FLOW},1px 1px 0 ${FLOW},1.5px 1.5px 0 ${FLOW},2px 2px 0 ${FLOW},2.5px 2.5px 0 ${FLOW};">${SITE_NAME}</a>
</td>
<td align="right" style="font-family:${MONO};font-size:11px;font-weight:500;letter-spacing:0.2em;text-transform:uppercase;color:#8b96aa;line-height:1;">${esc(input.label)}</td>
</tr></table>
</td></tr>
${input.body}
</table>
</td></tr>
<tr><td class="rf-pad rf-muted" style="padding:24px 40px 0;font-family:${SANS};font-size:13px;line-height:1.6;color:${LIGHT.slate};">
${input.footer}
</td></tr>
</table>
</td></tr>
</table>
</body>
</html>`;
}

/** A padded row inside the card. */
function section(content: string, padding = "40px 40px 0"): string {
  return `<tr><td class="rf-pad" style="padding:${padding};">${content}</td></tr>`;
}

function eyebrow(text: string): string {
  return `<p class="rf-muted" style="margin:0 0 14px;font-family:${MONO};font-size:12px;font-weight:500;letter-spacing:0.2em;text-transform:uppercase;color:${LIGHT.slate};">${esc(text)}</p>`;
}

function heading(text: string, href?: string): string {
  const inner = href
    ? `<a href="${esc(href)}" style="color:${LIGHT.heading};text-decoration:none;">${esc(text)}</a>`
    : esc(text);
  return `<h1 class="rf-h1 rf-heading" style="margin:0;font-family:${SANS};font-size:30px;font-weight:500;line-height:1.2;letter-spacing:-0.02em;color:${LIGHT.heading};">${inner}</h1>`;
}

/** `html` is trusted markup; callers escape what goes into it. */
function paragraph(html: string, style = ""): string {
  return `<p class="rf-text" style="margin:16px 0 0;font-family:${SANS};font-size:16px;line-height:1.6;color:${LIGHT.body};${style}">${html}</p>`;
}

function small(html: string): string {
  return `<p class="rf-muted" style="margin:12px 0 0;font-family:${SANS};font-size:14px;line-height:1.6;color:${LIGHT.slate};">${html}</p>`;
}

/**
 * The primary CTA: Navy in light mode, Warm in dark, as on the site, with the
 * Flow route stub before the label. A padded cell rather than a padded link,
 * so the button keeps its shape in Outlook.
 */
function button(href: string, label: string): string {
  return `<table role="presentation" cellpadding="0" cellspacing="0" border="0" style="margin-top:28px;"><tr>
<td class="rf-button" bgcolor="${LIGHT.heading}" style="background:${LIGHT.heading};border-radius:6px;">
<a href="${esc(href)}" style="display:inline-block;padding:15px 24px;font-family:${SANS};font-size:15px;font-weight:500;line-height:1.2;color:${WARM};text-decoration:none;border-radius:6px;"><span style="display:inline-block;width:14px;height:1px;background:${FLOW};vertical-align:middle;margin-right:11px;"></span>${esc(label)}</a>
</td></tr></table>`;
}

function link(href: string, label: string, style = ""): string {
  return `<a class="rf-link" href="${esc(href)}" style="color:${LIGHT.link};${style}">${esc(label)}</a>`;
}

/** A footer link: Slate and underlined, so the fine print stays quiet. */
function quiet(href: string, label: string): string {
  return `<a class="rf-muted" href="${esc(href)}" style="color:${LIGHT.slate};">${esc(label)}</a>`;
}

function footerLinks(): string {
  return `${SITE_NAME} · ${quiet(SITE_URL, "regainflow.com")} · ${quiet(`${SITE_URL}/privacy`, "Privacy")}`;
}

// ---------------------------------------------------------------------------
// The confirmation
// ---------------------------------------------------------------------------

/**
 * The double opt-in mail. One button, the promise from `NEWSLETTER`, and the
 * raw link underneath for anyone whose client mangles the button.
 */
export function confirmEmail(input: { email: string; confirmUrl: string }): RenderedEmail {
  const subject = `Confirm your ${SITE_NAME} newsletter subscription`;
  const expiry = `The link works for ${CONFIRM_WINDOW_DAYS} days. If you didn't ask for this, ignore this email and nothing will be sent.`;

  const body = [
    section(
      [
        heading("Confirm your subscription"),
        paragraph(
          `Someone, hopefully you, asked to get the ${SITE_NAME} newsletter at <strong style="color:inherit;font-weight:500;">${esc(input.email)}</strong>.`,
        ),
        paragraph(esc(NEWSLETTER.body)),
        button(input.confirmUrl, "Confirm subscription"),
      ].join("\n"),
    ),
    section(
      [
        small(esc(expiry)),
        `<p class="rf-muted rf-rule" style="margin:20px 0 0;padding-top:20px;border-top:1px solid ${LIGHT.hairline};font-family:${SANS};font-size:13px;line-height:1.6;color:${LIGHT.slate};">Button not working? Paste this into your browser:<br>${link(input.confirmUrl, input.confirmUrl, "word-break:break-all;")}</p>`,
      ].join("\n"),
      "8px 40px 40px",
    ),
  ].join("\n");

  const html = emailLayout({
    title: subject,
    preheader: `One click to confirm. ${NEWSLETTER.short}`,
    label: "Newsletter",
    body,
    footer: `You're getting this because this address was entered on regainflow.com.<br>${footerLinks()}`,
  });

  const text = [
    `Someone, hopefully you, asked to get the ${SITE_NAME} newsletter at this address.`,
    "",
    NEWSLETTER.body,
    "",
    "Confirm here:",
    input.confirmUrl,
    "",
    expiry,
  ].join("\n");

  return { subject, html, text };
}

// ---------------------------------------------------------------------------
// An issue: one new post
// ---------------------------------------------------------------------------

/** Resend swaps this for each contact's own link when a broadcast is sent. */
export const RESEND_UNSUBSCRIBE = "{{{RESEND_UNSUBSCRIBE_URL}}}";

export interface IssuePost {
  title: string;
  summary: string;
  url: string;
  /** "October 16, 2026". */
  date: string;
  topic?: string;
  author: string;
  minutes: number;
  cover?: { src: string; alt: string };
  takeaways: string[];
}

/**
 * The issue for a new post. The TL;DR rides along so the email is worth
 * opening on its own, and the button goes to the full post. `unsubscribeUrl`
 * is `RESEND_UNSUBSCRIBE` for a broadcast.
 */
export function postIssue(post: IssuePost, unsubscribeUrl: string): RenderedEmail {
  const subject = post.title;
  const label = post.topic ? `New post · ${post.topic}` : "New post";

  const takeaways = post.takeaways.length
    ? section(
        [
          eyebrow("TL;DR"),
          `<table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0">`,
          ...post.takeaways.map(
            (item, i) =>
              `<tr><td valign="top" class="rf-link" style="width:34px;padding:0 0 12px;font-family:${MONO};font-size:13px;font-weight:500;line-height:1.75;color:${LIGHT.link};">${String(i + 1).padStart(2, "0")}</td><td valign="top" class="rf-text" style="padding:0 0 12px;font-family:${SANS};font-size:16px;line-height:1.6;color:${LIGHT.body};">${esc(item)}</td></tr>`,
          ),
          `</table>`,
        ].join("\n"),
        "32px 40px 0",
      )
    : "";

  const cover = post.cover
    ? section(
        `<a href="${esc(post.url)}"><img src="${esc(post.cover.src)}" alt="${esc(post.cover.alt)}" width="518" style="display:block;width:100%;max-width:518px;height:auto;border:0;border-radius:6px;"></a>`,
        "28px 40px 0",
      )
    : "";

  const body = [
    section(
      [
        eyebrow(label),
        heading(post.title, post.url),
        paragraph(esc(post.summary), "font-size:17px;"),
        small(`${esc(post.author)} · ${esc(post.date)} · ${post.minutes}&nbsp;min&nbsp;read`),
      ].join("\n"),
    ),
    cover,
    takeaways,
    section(button(post.url, "Read the post"), "4px 40px 40px"),
  ].join("\n");

  const html = emailLayout({
    title: post.title,
    preheader: post.summary,
    label: "Newsletter",
    body,
    footer: `You're getting this because you subscribed to the ${SITE_NAME} newsletter. ${quiet(unsubscribeUrl, "Unsubscribe")} anytime.<br>${footerLinks()}`,
  });

  const text = [
    label.toUpperCase(),
    "",
    post.title,
    "",
    post.summary,
    "",
    `${post.author} · ${post.date} · ${post.minutes} min read`,
    ...(post.takeaways.length
      ? ["", "TL;DR", ...post.takeaways.map((item, i) => `${String(i + 1).padStart(2, "0")}  ${item}`)]
      : []),
    "",
    `Read the post: ${post.url}`,
    "",
    "—",
    `You're getting this because you subscribed to the ${SITE_NAME} newsletter.`,
    `Unsubscribe: ${unsubscribeUrl}`,
  ].join("\n");

  return { subject, html, text };
}
