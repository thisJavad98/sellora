import { SettingsForm } from "@/components/settings-form";
import { getCopy } from "@/content/copy";

export default async function SettingsPage({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  return <SettingsForm copy={getCopy(locale)} />;
}
