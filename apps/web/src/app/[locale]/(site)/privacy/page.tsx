import type { Metadata } from "next";
import { TextPage } from "@/components/text-page";
import { getCopy } from "@/content/copy";

export async function generateMetadata({ params }: { params: Promise<{ locale: string }> }): Promise<Metadata> {
  const { locale } = await params;
  const page = getCopy(locale).pages.privacy;
  return { title: `${page.title} · Sellora`, description: page.description };
}

export default async function PrivacyPage({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  return <TextPage copy={getCopy(locale)} page="privacy" draft />;
}
