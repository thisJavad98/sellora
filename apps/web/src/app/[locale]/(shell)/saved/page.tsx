import { ShellFrame } from "@/components/shell-frame";
import { StateFrame } from "@/components/state-frame";
import { getCopy } from "@/content/copy";

export default async function SavedPage({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  const copy = getCopy(locale);
  return (
    <ShellFrame copy={copy} current="saved" title={copy.shell.saved}>
      <StateFrame copy={copy} empty={copy.shell.emptySaved} error={copy.shell.errorGeneric} />
    </ShellFrame>
  );
}
