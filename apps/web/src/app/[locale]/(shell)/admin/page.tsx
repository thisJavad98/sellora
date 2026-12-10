import { ShellFrame } from "@/components/shell-frame";
import { StateFrame } from "@/components/state-frame";
import { ZeroQueue } from "@/components/zero-queue";
import { getCopy } from "@/content/copy";

export default async function AdminPage({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  const copy = getCopy(locale);
  const s = copy.shell;
  return (
    <ShellFrame copy={copy} current="admin" title={s.admin}>
      <StateFrame
        copy={copy}
        initial="example"
        empty={s.adminEmpty}
        error={s.errorGeneric}
        example={
          <>
            <p className="shell__note">{s.adminEmpty}</p>
            <p className="shell__note">{s.queue}</p>
            <ZeroQueue items={[
              { label: s.open, value: "0" },
              { label: s.working, value: "0" },
              { label: s.replied, value: "0" },
            ]} />
          </>
        }
      />
    </ShellFrame>
  );
}
