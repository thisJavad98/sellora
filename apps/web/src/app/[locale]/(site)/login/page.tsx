import type { Metadata } from "next";
import { AccountPage } from "@/components/account-page";
import { getCopy } from "@/content/copy";

export async function generateMetadata({ params }: { params: Promise<{ locale: string }> }): Promise<Metadata> {
  const { locale } = await params;
  const copy = getCopy(locale);
  return { title: `${copy.auth.loginTitle} · Sellora`, description: copy.auth.loginLede };
}

export default async function LoginPage({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  const copy = getCopy(locale);
  return <AccountPage copy={copy} mode="login" />;
}
