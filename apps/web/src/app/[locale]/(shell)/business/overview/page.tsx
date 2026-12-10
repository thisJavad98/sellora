import { ShellFrame } from "@/components/shell-frame";
import { StateFrame } from "@/components/state-frame";
import { ZeroQueue } from "@/components/zero-queue";
import { getCopy } from "@/content/copy";

export default async function OverviewPage({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  const copy = getCopy(locale);
  const s = copy.shell;
  return (
    <ShellFrame copy={copy} current="overview" title={s.overview}>
      <StateFrame
        copy={copy}
        initial="example"
        empty={s.overviewEmpty}
        error={s.errorGeneric}
        example={
          <>
            <p className="shell__note">{s.overviewEmpty}</p>
            <ZeroQueue items={[
              { label: s.catalog, value: "0" },
              { label: s.knowledge, value: "0" },
              { label: s.conversations, value: "0" },
              { label: s.leads, value: "0" },
            ]} />
          </>
        }
      />
    </ShellFrame>
  );
}
