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

export default function SiteLayout({ children }: { children: React.ReactNode }) {
  return (
    <>
      {children}
      <script dangerouslySetInnerHTML={{ __html: boot }} />
    </>
  );
}
