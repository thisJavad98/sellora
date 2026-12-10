import type { Metadata } from "next";
import { AccountForm } from "@/components/account-form";
import { SiteFooter } from "@/components/site-footer";
import { SiteHeader } from "@/components/site-header";
import { getCopy } from "@/content/copy";
import "@/styles/inner.css";

export async function generateMetadata({ params }: { params: Promise<{ locale: string }> }): Promise<Metadata> {
  const { locale } = await params;
  const copy = getCopy(locale);
  return { title: `${copy.auth.loginTitle} · Sellora`, description: copy.auth.loginLede };
}

export default async function LoginPage({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  const copy = getCopy(locale);
  return (
    <>
      <SiteHeader copy={copy} home={false} />
      <main id="top" className="page">
        <div className="wrap">
          <h1>{copy.auth.loginTitle}</h1>
          <p className="lede">{copy.auth.loginLede}</p>
          <AccountForm copy={copy} mode="login" />
        </div>
      </main>
      <SiteFooter copy={copy} home={false} />
    </>
  );
}
