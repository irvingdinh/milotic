import {
  Copy01Icon,
  NewTwitterIcon,
  Share01Icon,
} from "@hugeicons/core-free-icons";
import { HugeiconsIcon } from "@hugeicons/react";
import { useState } from "react";

import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";

interface ShareButtonProps {
  url: string;
  title?: string;
}

export const ShareButton = ({ url, title }: ShareButtonProps) => {
  const [copied, setCopied] = useState(false);
  const canNativeShare = typeof navigator.share === "function";

  const handleCopyLink = async () => {
    await navigator.clipboard.writeText(url);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const handleShareX = () => {
    const params = new URLSearchParams({ url });
    if (title) params.set("text", title);
    window.open(`https://x.com/intent/tweet?${params.toString()}`, "_blank");
  };

  const handleNativeShare = async () => {
    try {
      await navigator.share({ url, title });
    } catch {
      // User cancelled or API unavailable — no-op
    }
  };

  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <Button variant="outline" size="sm">
          <HugeiconsIcon icon={Share01Icon} size={14} strokeWidth={2} />
          Share
        </Button>
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end">
        <DropdownMenuItem onSelect={handleCopyLink}>
          <HugeiconsIcon icon={Copy01Icon} size={14} strokeWidth={2} />
          {copied ? "Copied!" : "Copy link"}
        </DropdownMenuItem>
        <DropdownMenuItem onSelect={handleShareX}>
          <HugeiconsIcon icon={NewTwitterIcon} size={14} strokeWidth={2} />
          Share on X
        </DropdownMenuItem>
        {canNativeShare && (
          <DropdownMenuItem onSelect={handleNativeShare}>
            <HugeiconsIcon icon={Share01Icon} size={14} strokeWidth={2} />
            More...
          </DropdownMenuItem>
        )}
      </DropdownMenuContent>
    </DropdownMenu>
  );
};
