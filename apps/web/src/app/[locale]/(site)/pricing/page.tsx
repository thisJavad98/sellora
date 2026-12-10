import type { Metadata } from "next";
import { SiteFooter } from "@/components/site-footer";
import { SiteHeader } from "@/components/site-header";
import { getCopy } from "@/content/copy";
import "@/styles/inner.css";

export async function generateMetadata({ params }: { params: Promise<{ locale: string }> }): Promise<Metadata> {
  const { locale } = await params;
  const plans = getCopy(locale).plans;
  return {
    title: `${plans.title} · Sellora`,
    description: plans.lede,
  };
}

export default async function PricingPage({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  const copy = getCopy(locale);
  return (
    <>
      <SiteHeader copy={copy} home={false} />
      <main id="top" className="page">
        <div className="wrap">
          <p className="kicker">{copy.plans.note}</p>
          <h1>{copy.plans.title}</h1>
          <p className="lede">{copy.plans.lede}</p>
          <div className="grid plans">
            {copy.plans.items.map((plan) => (
              <article className="card span-4" key={plan.name}>
                <h2>{plan.name}</h2>
                <p>{plan.who}</p>
                <p className="badge">{copy.plans.note}</p>
                <ul>
                  {plan.lines.map((line) => <li key={line}>{line}</li>)}
                </ul>
              </article>
            ))}
          </div>
        </div>
      </main>
      <SiteFooter copy={copy} home={false} />
    </>
  );
}
