import { SiteFooter } from "@/components/site-footer";
import { SiteHeader } from "@/components/site-header";
import { pathFor, type SiteCopy } from "@/content/copy";
import "@/styles/inner.css";

export function TextPage({
  copy,
  page,
  draft = false,
  children,
}: {
  copy: SiteCopy;
  page: keyof SiteCopy["pages"];
  draft?: boolean;
  children?: React.ReactNode;
}) {
  const data = copy.pages[page];
  const start = page === "features" || page === "business" || page === "about";
  return (
    <>
      <SiteHeader copy={copy} home={false} />
      <main id="top" className="page" tabIndex={-1}>
        <div className="wrap">
          {draft ? <p className="draft-flag">{data.kicker}</p> : <p className="kicker">{data.kicker}</p>}
          <h1>{data.title}</h1>
          <p className="lede">{data.lede}</p>
          <div className="blocks">
            {data.blocks.map((block) => (
              <section key={block.h}>
                <h2>{block.h}</h2>
                <p>{block.p}</p>
              </section>
            ))}
          </div>
          {children}
          {start && (
            <p className="page-action">
              <a className="btn btn--primary" href={pathFor(copy.locale, "register")}>{copy.primary}</a>
            </p>
          )}
        </div>
      </main>
      <SiteFooter copy={copy} home={false} />
    </>
  );
}
