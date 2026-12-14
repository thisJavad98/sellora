import { StateFrame } from "@/components/state-frame";
import { getCopy, pathFor } from "@/content/copy";

export default async function DiscoverPage({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  const copy = getCopy(locale);
  return (
    <StateFrame message={copy.shell.emptyDiscover}>
      <a className="btn btn--secondary" href={pathFor(copy.locale, "chat")}>{copy.primary}</a>
    </StateFrame>
  );
}
