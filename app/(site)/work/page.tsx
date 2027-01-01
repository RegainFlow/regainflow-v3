import CaseCall from "@/components/CaseCall";
import PageHeader from "@/components/PageHeader";
import { projects } from "@/lib/content/projects";
import { breadcrumbJsonLd, pageMetadata, serializeJsonLd } from "@/lib/seo";

export const metadata = pageMetadata({
  title: "Field guides for manufacturing records",
  description: "Five short checks to run on your own inspection, repair and change records. Each takes one known answer and shows where a search would miss it.",
  path: "/work",
});

export default function WorkPage() {
  return (
    <>
      <PageHeader title="Checks to run on your own records" lead="Start with a record whose answer you already know. Change one thing, then see whether your current system still finds it." />
      <section className="wrap parts" aria-label="Field guides">
        <div className="guides">
          {projects.map(guide => (
            <article key={guide.id} id={guide.id}>
              <div><p className="cell">{guide.category}</p><h2>{guide.title}</h2></div>
              <p>{guide.record}</p>
              <p><strong>Try this</strong>{guide.check}</p>
            </article>
          ))}
        </div>
      </section>
      <CaseCall location="field_guides" />
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: serializeJsonLd(breadcrumbJsonLd("Field guides", "/work", { name: "Insights", path: "/insights" })) }} />
    </>
  );
}
