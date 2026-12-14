import { cn } from "@/lib/utils"

export function BANAFSHAMark({ className }: { className?: string }) {
  return (
    <img
      src="/banafsha-owl.jpg"
      alt="BANAFSHA"
      className={cn("size-6 shrink-0 rounded-md object-cover", className)}
      draggable={false}
    />
  )
}
