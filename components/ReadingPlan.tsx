import { site } from "@/content/site";
import { fixOrphans } from "@/lib/client";
import Reveal from "./Reveal";
import { DownloadIcon } from "./Icons";

export default function ReadingPlan() {
  const { readingPlan } = site;
  return (
    <section className="section section--dark reading-plan" id="plan">
      <img src="/images/scripture.webp" alt="" width={1080} height={608} loading="lazy" />
      <div className="container">
        <Reveal>
          <p className="eyebrow">{readingPlan.eyebrow}</p>
          <h2 className="section__title">{fixOrphans(readingPlan.title)}</h2>
          <p className="reading-plan__desc">{fixOrphans(readingPlan.description)}</p>
          <a className="btn btn--gold" href={readingPlan.file} download>
            <DownloadIcon /> {readingPlan.cta}
          </a>
        </Reveal>
      </div>
    </section>
  );
}
