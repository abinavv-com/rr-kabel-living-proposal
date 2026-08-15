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
      className="w-full max-w-none m-0 mt-auto rounded-t-2xl md:ml-auto md:mr-0 md:my-0 md:h-full md:max-w-md md:rounded-none md:rounded-l-2xl bg-ivory-raised text-graphite p-5 sm:p-6 border border-stone max-h-[85dvh] overflow-y-auto"
    >
      {/* Close button */}
      <button
        type="button"
        aria-label="Close"
        onClick={() => onOpenChange(false)}
        className="absolute top-5 right-5 sm:top-6 sm:right-6 p-1 hover:bg-stone rounded text-graphite"
      >
        <X className="w-5 h-5" />
      </button>

      {/* Content */}
      <div className="pr-8">
        {/* Theme label */}
        <p className="eyebrow mb-2">
          {THEME_LABELS[opportunity.theme]}
        </p>

        {/* Title */}
        <h2 id="opportunity-title" className="font-display text-2xl mb-4">
          {opportunity.title}
        </h2>

        {/* Summary */}
        <p className="text-graphite mb-6">{opportunity.summary}</p>

        {/* Why now section */}
        <div className="mb-6">
          <p className="eyebrow mb-2">Why now</p>
          <p className="text-graphite text-sm">{opportunity.whyNow}</p>
        </div>

        {/* Proposed next step section */}
        <div className="mb-6">
          <p className="eyebrow mb-2">Proposed next step</p>
          <p className="text-graphite text-sm">{opportunity.nextStep}</p>
        </div>

        {/* Source badges */}
        <SourceBadges provenance={opportunity.provenance} />
      </div>
    </dialog>
  );
}
