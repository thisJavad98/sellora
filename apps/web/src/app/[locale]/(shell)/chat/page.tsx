import { ChatPanel } from "@/components/chat-panel";
import { ShellFrame } from "@/components/shell-frame";
import { getCopy } from "@/content/copy";

export default async function ChatPage({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  const copy = getCopy(locale);
  return (
    <ShellFrame copy={copy} current="chat" title={copy.shell.chat}>
      <ChatPanel copy={copy} />
    </ShellFrame>
  );
}
