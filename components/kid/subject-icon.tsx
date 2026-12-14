"use client";

import Image from "next/image";
import { BookOpen } from "lucide-react";
import { cn } from "@/lib/utils";
import { getSubjectIconPath } from "@/lib/subject-assets";

type SubjectIconProps = {
  subject: string;
  size?: number;
  className?: string;
  priority?: boolean;
};

export function SubjectIcon({ subject, size = 64, className, priority = false }: SubjectIconProps) {
  const src = getSubjectIconPath(subject);

  return (
    <span
      className={cn("inline-flex shrink-0 items-center justify-center", className)}
      style={{ width: size, height: size }}
      aria-hidden="true"
    >
      {src ? (
        <Image
          src={src}
          alt=""
          width={size}
          height={size}
          unoptimized
          priority={priority}
          draggable={false}
          className="h-full w-full object-contain"
        />
      ) : (
        <BookOpen className="h-2/5 w-2/5 text-slate-400" strokeWidth={1.8} />
      )}
    </span>
  );
}
