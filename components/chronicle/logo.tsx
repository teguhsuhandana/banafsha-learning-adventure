import Image from "next/image"
import { cn } from "@/lib/utils"

export function BANAFSHAMark({ className }: { className?: string }) {
  return (
    <Image
      src="/banafsha-owl.webp"
      alt="BANAFSHA"
      width={24}
      height={24}
      className={cn("size-6 shrink-0 object-contain", className)}
      draggable={false}
    />
  )
}
