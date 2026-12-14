import { ChatPanel } from "@/components/chat-panel";
import { getCopy } from "@/content/copy";

export default async function ChatPage({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  return <ChatPanel copy={getCopy(locale)} />;
}
