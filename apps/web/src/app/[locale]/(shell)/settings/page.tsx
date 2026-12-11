import { SettingsForm } from "@/components/settings-form";
import { ShellFrame } from "@/components/shell-frame";
import { getCopy } from "@/content/copy";

export default async function SettingsPage({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  const copy = getCopy(locale);
  return (
    <ShellFrame copy={copy} current="settings" title={copy.shell.settings}>
      <SettingsForm copy={copy} />
    </ShellFrame>
  );
}
