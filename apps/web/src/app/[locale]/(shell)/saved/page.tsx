import { ShellFrame } from "@/components/shell-frame";
import { StateFrame } from "@/components/state-frame";
import { getCopy, pathFor } from "@/content/copy";

export default async function SavedPage({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  const copy = getCopy(locale);
  return (
    <ShellFrame copy={copy} current="saved" title={copy.shell.saved}>
      <StateFrame message={copy.shell.emptySaved}>
        <a className="btn btn--secondary" href={pathFor(copy.locale, "chat")}>{copy.primary}</a>
      </StateFrame>
    </ShellFrame>
  );
}
