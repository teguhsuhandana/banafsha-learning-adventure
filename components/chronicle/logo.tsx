import { cn } from "@/lib/utils"

export function BANAFSHAMark({ className }: { className?: string }) {
  return (
    <img
      src="/banafsha-owl.webp"
      alt="BANAFSHA"
      className={cn("size-6 shrink-0 object-contain", className)}
      draggable={false}
    />
  )
}
