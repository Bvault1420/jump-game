"use client";

import { wrapGameCodeForIframe } from "@/lib/gameGenerator";

/**
 * Sandboxed iframe that runs generated mini-game JavaScript.
 */
export default function GamePlayer({ code }: { code: string }) {
  const srcDoc = wrapGameCodeForIframe(code);

  return (
    <div className="overflow-hidden rounded-2xl border border-white/10 bg-zinc-900/50">
      <iframe
        title="Mini-game player"
        srcDoc={srcDoc}
        sandbox="allow-scripts"
        className="w-full min-h-[320px] border-0 bg-zinc-950"
        style={{ height: "360px" }}
      />
      <p className="px-4 py-3 text-center text-xs text-zinc-500">
        Dummy mini-game — replace{" "}
        <code className="text-zinc-400">generateGameCode()</code> with an AI API
        for real generated games.
      </p>
    </div>
  );
}
