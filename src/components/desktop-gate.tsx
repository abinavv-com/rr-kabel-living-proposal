"use client";

import { useEffect, useState } from "react";
import { Reveal, WipeHeading } from "@/components/reveal";
import { proposal } from "@/content/proposal";
import { currentWindow, deriveCode, msUntilRotation } from "@/lib/passcode";

const DISMISSED_KEY = "rrk-gate-dismissed";

/** Whether this tab has already chosen to read on the desktop screen. */
export function gateAlreadyDismissed(): boolean {
  if (typeof window === "undefined") return false;
  try {
    return sessionStorage.getItem(DISMISSED_KEY) === "1";
  } catch {
    // Private mode can throw on storage access; gate rather than fail open.
    return false;
  }
}

export function rememberGateDismissed(): void {
  try {
    sessionStorage.setItem(DISMISSED_KEY, "1");
  } catch {
    /* not essential */
  }
}

/**
 * Returns true when the viewport is at least 900px wide AND the device is not
 * touch-primary. Subscribes to the media query change event and cleans up on unmount.
 */
export function useIsDesktop(): boolean {
  const [isDesktop, setIsDesktop] = useState(() => {
    // Guard for server-side rendering and jsdom
    if (typeof window === "undefined" || typeof window.matchMedia !== "function") {
      return false;
    }
    return window.matchMedia("(min-width: 900px) and (pointer: fine)").matches;
  });

  useEffect(() => {
    // Only run on client
    if (typeof window === "undefined" || typeof window.matchMedia !== "function") {
      return;
    }

    const mediaQuery = window.matchMedia("(min-width: 900px) and (pointer: fine)");
    const handleChange = (e: MediaQueryListEvent) => {
      setIsDesktop(e.matches);
    };

    // Subscribe to changes
    mediaQuery.addEventListener("change", handleChange);

    return () => {
      mediaQuery.removeEventListener("change", handleChange);
    };
  }, []);

  return isDesktop;
}

/**
 * The code the reader types on their phone. It is derived from the clock, so both
 * devices agree without a server; it re-derives itself when the window rolls over
 * so the plate is never showing a code that has just expired.
 */
function useLiveCode(): string {
  const [code, setCode] = useState(() => deriveCode(currentWindow()));

  useEffect(() => {
    let timer = 0;
    const schedule = () => {
      // +250ms so we land just inside the new window, never on the boundary.
      timer = window.setTimeout(() => {
        setCode(deriveCode(currentWindow()));
        schedule();
      }, msUntilRotation() + 250);
    };
    schedule();
    return () => window.clearTimeout(timer);
  }, []);

  return code;
}

/**
 * Full-viewport QR code gate shown on desktop instead of the proposal.
 * Users can scan to open on their phone, or click to continue on screen.
 */
export function DesktopGate({ onDismiss }: { onDismiss: () => void }) {
  const [qrSrc, setQrSrc] = useState<string>("");
  const [failed, setFailed] = useState(false);
  const code = useLiveCode();

  useEffect(() => {
    if (typeof window === "undefined") return;

    // The reader can dismiss the gate before the module resolves, so nothing
    // settles onto an unmounted component.
    let alive = true;

    // Dynamic import to avoid server-side issues
    import("qrcode")
      .then((QRCodeModule) => {
        if (!alive) return;
        const QRCode = QRCodeModule as typeof import("qrcode");

        return QRCode.toDataURL(window.location.href, {
          errorCorrectionLevel: "H",
          margin: 1,
          width: 640,
          color: { dark: "#0b0a09", light: "#f4f1ea" },
        }).then((dataUrl: string) => {
          if (alive) setQrSrc(dataUrl);
        });
      })
      .catch(() => {
        if (alive) setFailed(true);
      });

    return () => {
      alive = false;
    };
  }, []);

  return (
    <div className="stage relative min-h-dvh bg-pitch flex items-center justify-center px-6 py-12">
      <div className="w-full max-w-2xl">
        {/* Eyebrow */}
        <Reveal index={0} className="eyebrow text-copper mb-8 block">
          Prepared for {proposal.recipient}
        </Reveal>

        {/* Heading */}
        <WipeHeading
          lines={["This proposal", "is built for your phone."]}
          className="font-display text-5xl lg:text-6xl mb-12"
        />

        {/* Description paragraph */}
        <Reveal index={1} className="text-ash max-w-xs mb-12 leading-relaxed">
          <p>
            Scan the code below to open the full proposal on your device. It takes about a minute
            to read.
          </p>
        </Reveal>

        {/* Copper divider rule */}
        <Reveal
          as="hr"
          variant="draw-rule"
          index={2}
          className="border-0 h-px bg-copper mb-12"
        />

        {/* QR Code plate */}
        {!failed && (
          <Reveal index={3} className="mb-12">
            <div className="bg-ivory p-8 inline-block">
              {qrSrc && (
                <img
                  src={qrSrc}
                  alt=""
                  aria-hidden="true"
                  className="block w-60 h-60"
                />
              )}
              {!qrSrc && (
                <div className="w-60 h-60 bg-pitch animate-pulse" />
              )}
            </div>
          </Reveal>
        )}

        {/* The passcode the reader types on their phone. */}
        <Reveal index={4} className="mb-12">
          <div>
            <span className="eyebrow text-copper block mb-4">Then enter this code</span>
            <p className="font-mono text-5xl tracking-[0.35em] text-ivory">{code}</p>
            <p className="mt-4 font-mono text-[0.65rem] uppercase tracking-[0.25em] text-dim">
              Changes every ten minutes
            </p>
          </div>
        </Reveal>

        {/* URL fallback or display */}
        <Reveal index={5} className="mb-12">
          <div>
            <span className="eyebrow text-copper block mb-4">Or open on your phone</span>
            <code className="font-mono text-xs text-dim block break-all leading-relaxed p-4 bg-raised/50 border border-edge">
              {typeof window !== "undefined" ? window.location.href : ""}
            </code>
          </div>
        </Reveal>

        {/* Dismiss button */}
        <Reveal index={6}>
          <button
            type="button"
            onClick={onDismiss}
            className="eyebrow text-dim hover:text-copper transition-colors py-4 px-0 border-0 bg-transparent cursor-pointer min-h-11 flex items-center"
          >
            Continue on this screen
          </button>
        </Reveal>
      </div>
    </div>
  );
}
