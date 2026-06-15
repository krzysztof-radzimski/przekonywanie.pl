import { site } from "@/content/site";
import { fixOrphans } from "@/lib/client";
import Reveal from "./Reveal";
import { DownloadIcon } from "./Icons";

export default function ReadingPlan() {
  const { readingPlan } = site;
  return (
    <section className="section section--walnut reading-plan" id="plan">
      <div className="reading-plan__glow" />
      <div className="container">
        <Reveal>
          <div className="folio">
            <img className="folio__logo" src="/logo.svg" alt="" width={54} height={54} />
            <p className="eyebrow">{readingPlan.eyebrow}</p>
            <h2 className="folio__title">{fixOrphans(readingPlan.title)}</h2>
            <p className="folio__desc">{fixOrphans(readingPlan.description)}</p>
            <a className="btn btn--gold" href={readingPlan.file} download>
              <DownloadIcon /> {readingPlan.cta}
            </a>
            <p className="folio__byline">{readingPlan.byline}</p>
          </div>
        </Reveal>
      </div>
    </section>
  );
}
