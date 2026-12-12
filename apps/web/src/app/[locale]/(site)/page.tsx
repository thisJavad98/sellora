import type { Metadata } from "next";
import { HomePage } from "@/components/home-page";
import { getCopy } from "@/content/copy";
import { getHomeCopy } from "@/content/home-copy";
import "./home.css";

export async function generateMetadata({ params }: { params: Promise<{ locale: string }> }): Promise<Metadata> {
  const { locale } = await params;
  const copy = getCopy(locale);
  const landing = getHomeCopy(copy.locale);
  const featured = landing.storyProduct;
  const title = `${copy.brand} | ${landing.title.join(" ")}`;
  const description = landing.description;
  return {
    title,
    description,
    alternates: { languages: { en: "/en", fa: "/fa" } },
    openGraph: {
      title,
      description,
      type: "website",
      locale: copy.locale === "fa" ? "fa_IR" : "en_US",
      images: [{ url: featured.image, alt: featured.alt }],
    },
  };
}

export default async function Page({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  return <HomePage copy={getCopy(locale)} />;
}
