// Read-only smoke test for a deployment with the site's server credentials.
// Check public files without sending credentials to Storage or following redirects.
import { createClient } from "@supabase/supabase-js";
import assert from "node:assert/strict";

const { SUPABASE_URL: url, SUPABASE_SECRET_KEY: key } = process.env;
assert(url && key, "Configure the server-side Supabase connection");
const db = createClient(url, key, {auth:{persistSession:false,autoRefreshToken:false}});

async function rows(table, columns) {
  const {data,error} = await db.from(table).select(columns).eq("status","published")
    .abortSignal(AbortSignal.timeout(15000));
  assert(!error, table + " could not be read");
  assert(data.length, table + " has no published records");
  return data;
}
const [studies,reports]=await Promise.all([
  rows("case_studies","slug,title,summary,image_url"),
  rows("reports","slug,title,summary,cover_url,pdf_url,audio_url"),
]);
console.info("%d published studies and %d published reports",studies.length,reports.length);
if(process.argv.includes("--snapshot")){
  for(const slug of ["aerospace-rag-evaluation","government-energy-rag-platform",
    "policy-assistant-field-demonstration","market-intelligence-platform",
    "product-catalog-golden-record","ai-engineering-enablement"])
    assert(studies.some(s=>s.slug===slug), "Missing published study: "+slug);
  for(const slug of ["surviving-the-ai-hype-cycle","the-no-brainer-ai-investment",
    "the-ai-roi-problem","closing-the-ambition-circuit"])
    assert(reports.some(r=>r.slug===slug), "Missing published report: "+slug);
}

const files=[];
for(const row of [...studies,...reports]){
  assert(row.title && row.summary && row.slug, "Incomplete published metadata");
  if ("pdf_url" in row) {
    assert(row.pdf_url && row.cover_url, "Report needs a PDF and cover");
    files.push(row.pdf_url, row.cover_url);
    if(row.audio_url) files.push(row.audio_url);
  } else if (row.image_url) files.push(row.image_url);
}

for(let i=0;i<files.length;i+=4) {
  await Promise.all(files.slice(i,i+4).map(async file=>{
    const asset=new URL(file);
    assert(asset.origin===new URL(url).origin && asset.pathname.startsWith("/storage/v1/object/public/"),
      "Expected an asset in the project's public Storage");
    const response=await fetch(asset,{method:"HEAD",redirect:"error",signal:AbortSignal.timeout(15000)});
    assert(response.ok, "Public asset unavailable, HTTP "+response.status);
  }));
}
console.info("Verified %d public asset links",files.length);
