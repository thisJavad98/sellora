import { ShellFrame } from "@/components/shell-frame";
import { getCopy } from "@/content/copy";

export default async function ShellLayout({
  children,
  params,
}: {
  children: React.ReactNode;
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;
  return <ShellFrame copy={getCopy(locale)}>{children}</ShellFrame>;
}
