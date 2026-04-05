import { useState } from "react";

import { ShareButton } from "@/components/share-button";
import { Button } from "@/components/ui/button";

export const UrlResultCard = ({ slug }: { slug: string }) => {
  const [copied, setCopied] = useState(false);
  const shortUrl = `${window.location.origin}/r/${slug}`;

  const handleCopy = async () => {
    await navigator.clipboard.writeText(shortUrl);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <div className="border-border bg-muted/50 flex items-center justify-between gap-3 rounded-lg border p-4">
      <p className="min-w-0 truncate font-mono text-sm">{shortUrl}</p>
      <div className="flex shrink-0 gap-2">
        <Button variant="outline" size="sm" onClick={handleCopy}>
          {copied ? "Copied!" : "Copy"}
        </Button>
        <ShareButton url={shortUrl} />
      </div>
    </div>
  );
};
