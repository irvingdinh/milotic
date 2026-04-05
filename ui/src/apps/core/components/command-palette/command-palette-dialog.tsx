import { useCallback, useEffect, useState } from "react";

import { CommandPalette } from "@/apps/core/components/command-palette/command-palette.tsx";
import { Dialog, DialogContent, DialogTitle } from "@/components/ui/dialog.tsx";

export function CommandPaletteDialog() {
  const [open, setOpen] = useState(false);

  useEffect(() => {
    const handler = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key === "k") {
        e.preventDefault();
        setOpen((prev) => !prev);
      }
    };
    const openHandler = () => setOpen(true);
    document.addEventListener("keydown", handler);
    document.addEventListener("open-command-palette", openHandler);
    return () => {
      document.removeEventListener("keydown", handler);
      document.removeEventListener("open-command-palette", openHandler);
    };
  }, []);

  const handleNavigate = useCallback(() => {
    setOpen(false);
  }, []);

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogContent
        showCloseButton={false}
        className="top-[20%] translate-y-0 gap-0 p-3 sm:max-w-lg"
      >
        <DialogTitle className="sr-only">Command Palette</DialogTitle>
        <CommandPalette onNavigate={handleNavigate} autoFocus />
      </DialogContent>
    </Dialog>
  );
}
