import type { Metadata } from "next";
import { ContactForm } from "@/components/contact-form";
import { SiteFooter } from "@/components/site-footer";
import { SiteHeader } from "@/components/site-header";
import { getCopy } from "@/content/copy";
import "@/styles/inner.css";

export async function generateMetadata({ params }: { params: Promise<{ locale: string }> }): Promise<Metadata> {
  const { locale } = await params;
  const copy = getCopy(locale);
  return {
    title: `${copy.contactWord} · Sellora`,
    description: copy.contact.disconnected,
  };
}

export default async function ContactPage({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  const copy = getCopy(locale);
  return (
    <>
      <SiteHeader copy={copy} home={false} />
      <main id="top" className="page" tabIndex={-1}>
        <div className="wrap">
          <h1>{copy.contactWord}</h1>
          <p className="lede">{copy.contact.disconnected}</p>
          <ContactForm copy={copy} />
        </div>
      </main>
      <SiteFooter copy={copy} home={false} />
    </>
  );
}
