import { EnergyIcon } from "@hugeicons/core-free-icons";
import { HugeiconsIcon } from "@hugeicons/react";

export const AppSidebarFooterCredits = ({ credits }: { credits: number }) => {
  return (
    <div className="text-muted-foreground flex items-center gap-1.5 px-2 py-1.5 text-xs">
      <HugeiconsIcon icon={EnergyIcon} className="size-3.5" />
      <span>
        {credits.toLocaleString()} credit{credits !== 1 ? "s" : ""}
        {credits === 0 && (
          <span className="ml-1 opacity-70">· Refills at midnight UTC</span>
        )}
      </span>
    </div>
  );
};
