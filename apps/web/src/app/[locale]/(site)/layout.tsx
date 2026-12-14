import { FloatingSupport } from "@/components/floating-support";
import { getCopy } from "@/content/copy";

const boot = `(() => {
  const boot = () => {
    for (const src of ["/assets/system.js", "/assets/motion/motion.js", "/assets/layout/layout.js"]) {
      const s = document.createElement("script");
      s.type = "module";
      s.src = src;
      document.body.appendChild(s);
    }
  };
  if (document.readyState === "complete") boot();
  else window.addEventListener("load", boot, { once: true });
})();`;

export default async function SiteLayout({
  children,
  params,
}: {
  children: React.ReactNode;
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;
  return (
    <>
      {children}
      <FloatingSupport copy={getCopy(locale)} />
      <script dangerouslySetInnerHTML={{ __html: boot }} />
    </>
  );
}
