import { ShellFrame } from "@/components/shell-frame";
import { StateFrame } from "@/components/state-frame";
import { getCopy } from "@/content/copy";

export default async function DiscoverPage({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  const copy = getCopy(locale);
  return (
    <ShellFrame copy={copy} current="discover" title={copy.shell.discover}>
      <StateFrame copy={copy} empty={copy.shell.emptyDiscover} error={copy.shell.errorGeneric} />
    </ShellFrame>
  );
}
