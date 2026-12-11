import type { Metadata } from "next";
import { AccountPage } from "@/components/account-page";
import { getCopy } from "@/content/copy";

export async function generateMetadata({ params }: { params: Promise<{ locale: string }> }): Promise<Metadata> {
  const { locale } = await params;
  const copy = getCopy(locale);
  return { title: `${copy.auth.registerTitle} · Sellora`, description: copy.auth.registerLede };
}

export default async function RegisterPage({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  const copy = getCopy(locale);
  return <AccountPage copy={copy} mode="register" />;
}
