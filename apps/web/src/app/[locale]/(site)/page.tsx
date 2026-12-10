import { HomePage } from "@/components/home-page";
import { getCopy } from "@/content/copy";
import "./home.css";

export default async function Page({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  return <HomePage copy={getCopy(locale)} />;
}
