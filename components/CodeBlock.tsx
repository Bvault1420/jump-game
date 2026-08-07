/**
 * Read-only code block for preview pages.
 */
export default function CodeBlock({ code }: { code: string }) {
  return (
    <pre
      className="overflow-x-auto rounded-xl border border-white/10 bg-zinc-950 p-4 text-xs leading-relaxed text-zinc-300"
    >
      <code>{code}</code>
    </pre>
  );
}
