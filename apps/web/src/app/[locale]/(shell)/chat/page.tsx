import { ShellFrame } from "@/components/shell-frame";
import { StateFrame } from "@/components/state-frame";
import { getCopy } from "@/content/copy";

export default async function ChatPage({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  const copy = getCopy(locale);
  const s = copy.shell;
  return (
    <ShellFrame copy={copy} current="chat" title={s.chat}>
      <p className="shell__note">{s.live}</p>
      <StateFrame
        copy={copy}
        initial="example"
        empty={s.emptyChat}
        error={s.errorChat}
        example={
          <div className="transcript">
            <div className="bubble bubble--me">{copy.hero.ask}</div>
            <div className="bubble">{copy.hero.chatAnswer}</div>
            <article className="pcard" id="source-card">
              <p><strong>Navy wool coat</strong></p>
              <p>Source on the card</p>
              <a href="#source-card">Open the source</a>
            </article>
            <article className="pcard">
              <p><strong>Navy rain coat</strong></p>
              <p>Unknown</p>
              <span>Price unknown</span>
            </article>
          </div>
        }
      />
    </ShellFrame>
  );
}
