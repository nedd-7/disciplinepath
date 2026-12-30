import { cn } from "@/lib/utils";

/** Vitamin K works against warfarin, so it needs its own word next to vitamin D3 + K2. */
export function VitaminKNote({ names, className }: { names: string[]; className?: string }) {
  if (!names.some((name) => /\bk ?2\b|vitamin k/i.test(name))) return null;
  return (
    <p className={cn("font-semibold", className)}>
      Vitamin K can stop some blood thinners, like warfarin, from working. Check with a doctor
      first.
    </p>
  );
}
