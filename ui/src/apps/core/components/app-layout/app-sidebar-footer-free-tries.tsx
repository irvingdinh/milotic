import { SparklesIcon } from "@hugeicons/core-free-icons";
import { HugeiconsIcon } from "@hugeicons/react";

export const AppSidebarFooterFreeTries = ({
  remaining,
  total,
}: {
  remaining: number;
  total: number;
}) => {
  return (
    <div className="text-muted-foreground flex items-center gap-1.5 px-2 py-1.5 text-xs">
      <HugeiconsIcon icon={SparklesIcon} className="size-3.5" />
      <span>
        {remaining}/{total} free AI {remaining === 1 ? "try" : "tries"}
      </span>
    </div>
  );
};
