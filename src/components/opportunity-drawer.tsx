import { useEffect, useRef } from "react";
import { X } from "lucide-react";
import type { Opportunity } from "@/content/types";
import { THEME_LABELS } from "@/components/opportunity-map";
import { SourceBadges } from "@/components/source-badge";

export function OpportunityDrawer({
  opportunity,
  open,
  onOpenChange,
}: {
  opportunity: Opportunity | undefined;
  open: boolean;
  onOpenChange: (open: boolean) => void;
}) {
  const dialogRef = useRef<HTMLDialogElement>(null);

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;

    if (open) {
      // Guard for jsdom safety
      if (typeof dialog.showModal === "function") {
        dialog.showModal();
      } else {
        // Fallback: set open attribute for tests/jsdom
        dialog.setAttribute("open", "");
      }
    } else {
      // Only close if it's open
      if (dialog.hasAttribute("open") || dialog.open) {
        dialog.close();
      }
    }
  }, [open]);

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;

    const handleClose = () => {
      onOpenChange(false);
    };

    const handleCancel = (e: Event) => {
      e.preventDefault();
      onOpenChange(false);
    };

    dialog.addEventListener("close", handleClose);
    dialog.addEventListener("cancel", handleCancel);

    return () => {
      dialog.removeEventListener("close", handleClose);
      dialog.removeEventListener("cancel", handleCancel);
    };
  }, [onOpenChange]);

  if (!opportunity) return null;

  return (
    <dialog
      ref={dialogRef}
      aria-labelledby="opportunity-title"
      className="relative w-full max-w-none m-0 mt-auto border border-edge bg-pitch p-5 sm:p-6 text-ivory max-h-[85dvh] overflow-y-auto md:ml-auto md:mr-0 md:my-0 md:h-full md:max-w-md md:rounded-none before:absolute before:top-0 before:left-0 before:w-1 before:h-full before:bg-copper md:before:w-full md:before:h-1"
    >
      {/* Close button */}
      <button
        type="button"
        aria-label="Close"
        onClick={() => onOpenChange(false)}
        className="absolute top-5 right-5 sm:top-6 sm:right-6 p-1 text-ash hover:text-ivory transition-colors"
      >
        <X className="w-5 h-5" />
      </button>

      {/* Content */}
      <div className="pr-8">
        {/* Theme label */}
        <p className="eyebrow mb-3 text-copper">
          {THEME_LABELS[opportunity.theme]}
        </p>

        {/* Title */}
        <h2 id="opportunity-title" className="font-display text-3xl mb-4">
          {opportunity.title}
        </h2>

        {/* Summary */}
        <p className="text-ash mb-6">{opportunity.summary}</p>

        {/* Why now section */}
        <div className="mb-6">
          <p className="eyebrow text-copper mb-3">Why now</p>
          <p className="text-ivory text-sm">{opportunity.whyNow}</p>
        </div>

        {/* Divider */}
        <div className="rule mb-6" />

        {/* Proposed next step section */}
        <div className="mb-6">
          <p className="eyebrow text-copper mb-3">Proposed next step</p>
          <p className="text-ivory text-sm">{opportunity.nextStep}</p>
        </div>

        {/* Source badges */}
        <SourceBadges provenance={opportunity.provenance} />
      </div>
    </dialog>
  );
}
