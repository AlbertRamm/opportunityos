import Link from "next/link";

export function OpportunityCycleLinks({ current }: { current: "matches" | "lookouts" }) {
  const link = "inline-flex min-h-11 items-center rounded-full border border-line px-4 py-2 text-sm font-semibold hover:bg-accent-soft aria-[current=page]:border-accent aria-[current=page]:bg-accent-soft";
  return (
    <nav aria-label="Application cycle" className="my-4 flex flex-wrap gap-2">
      <Link href="/dashboard" className={link} aria-current={current === "matches" ? "page" : undefined}>Your matches</Link>
      <Link href="/lookouts" className={link} aria-current={current === "lookouts" ? "page" : undefined}>Likely next application cycle</Link>
    </nav>
  );
}
