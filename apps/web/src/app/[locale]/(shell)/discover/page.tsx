import { ShellFrame } from "@/components/shell-frame";
import { StateFrame } from "@/components/state-frame";
import { getCopy, pathFor } from "@/content/copy";

export default async function DiscoverPage({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  const copy = getCopy(locale);
  return (
    <ShellFrame copy={copy} current="discover" title={copy.shell.discover}>
      <StateFrame message={copy.shell.emptyDiscover}>
        <a className="btn btn--secondary" href={pathFor(copy.locale, "chat")}>{copy.primary}</a>
      </StateFrame>
    </ShellFrame>
  );
}
