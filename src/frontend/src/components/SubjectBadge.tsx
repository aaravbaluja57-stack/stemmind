import { cn } from "@/lib/utils";
import type { Subject } from "../types";
import { SUBJECT_COLORS, SUBJECT_LABELS } from "../types";

interface SubjectBadgeProps {
  subject: Subject;
  className?: string;
}

export function SubjectBadge({ subject, className }: SubjectBadgeProps) {
  return (
    <span
      className={cn(
        "inline-flex items-center rounded-sm border px-2 py-0.5 text-[10px] font-semibold uppercase tracking-wider",
        SUBJECT_COLORS[subject],
        className,
      )}
    >
      {SUBJECT_LABELS[subject]}
    </span>
  );
}
