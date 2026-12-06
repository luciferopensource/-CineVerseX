import Script from "next/script";

/**
 * Sakuga registration.
 *
 * Every file in public/sakuga-vfx is the original, byte-identical component
 * (verified with SHA-256). They are classic scripts, not modules, and each
 * carries its own copy of the Sakuga core. `beforeInteractive` puts them in the
 * initial HTML so the custom elements are defined before React hydrates;
 * the first file defines window.SakugaFX and the rest reuse it.
 */
const FILES = [
  "button",
  "checkbox",
  "input",
  "progress",
  "radio",
  "rating",
  "slider",
  "tabs",
  "toggle",
  "tooltip",
  "toast",
] as const;

export function SakugaScripts() {
  return (
    <>
      {FILES.map((file) => (
        // App Router root layout is the supported location for beforeInteractive scripts.
        // eslint-disable-next-line @next/next/no-before-interactive-script-outside-document
        <Script
          key={file}
          src={`/sakuga-vfx/${file}.js`}
          strategy="beforeInteractive"
        />
      ))}
    </>
  );
}
