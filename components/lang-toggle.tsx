"use client";

import { useEffect, useState } from "react";

type Lang = "en" | "pt";

export function LangToggle({ className = "" }: { className?: string }) {
  const [lang, setLang] = useState<Lang>("en");

  useEffect(() => {
    // <html data-lang> is set pre-paint by the root layout; mirror it here and
    // stay in sync if another toggle changes it.
    const sync = () => setLang(document.documentElement.getAttribute("data-lang") === "pt" ? "pt" : "en");
    sync();
    window.addEventListener("vy-langchange", sync);
    return () => window.removeEventListener("vy-langchange", sync);
  }, []);

  const pick = (next: Lang) => {
    document.documentElement.setAttribute("data-lang", next);
    document.documentElement.setAttribute("lang", next);
    try {
      localStorage.setItem("lang", next);
    } catch {
      /* storage disabled — choice lasts for this page */
    }
    window.dispatchEvent(new Event("vy-langchange"));
  };

  return (
    <div role="group" aria-label="Language" className={`glass flex gap-1 rounded-full p-1 text-[13px] font-semibold ${className}`}>
      {(["en", "pt"] as const).map((l) => (
        <button
          key={l}
          type="button"
          onClick={() => pick(l)}
          aria-pressed={lang === l}
          className="chip min-w-9 justify-center border-0 px-2 min-[400px]:min-w-11 min-[400px]:px-3 uppercase"
        >
          {l}
        </button>
      ))}
    </div>
  );
}
