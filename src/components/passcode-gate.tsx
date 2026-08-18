import { useEffect, useRef, useState } from "react";
import { Reveal, WipeHeading } from "@/components/reveal";
import { verifyCode } from "@/lib/passcode";

const UNLOCKED_KEY = "rrk-unlocked";

/** Whether this tab has already entered the code from the laptop. */
export function alreadyUnlocked(): boolean {
  if (typeof window === "undefined") return false;
  try {
    return sessionStorage.getItem(UNLOCKED_KEY) === "1";
  } catch {
    // Private mode can throw on storage access; prompt rather than fail open.
    return false;
  }
}

export function rememberUnlocked(): void {
  try {
    sessionStorage.setItem(UNLOCKED_KEY, "1");
  } catch {
    /* not essential */
  }
}

/**
 * The handoff. The laptop shows a code beside the QR; typing it here is how the
 * reader proves they are standing in the room. It is a ritual, not a lock — the
 * derivation ships in this bundle — so it must never feel punitive: no lockout,
 * no attempt counter, and the code rotates slowly enough to type calmly.
 */
export function PasscodeGate({ onUnlock }: { onUnlock: () => void }) {
  const [value, setValue] = useState("");
  const [error, setError] = useState(false);
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    inputRef.current?.focus();
  }, []);

  const submit = (event: React.FormEvent) => {
    event.preventDefault();
    if (verifyCode(value)) {
      rememberUnlocked();
      onUnlock();
      return;
    }
    setError(true);
    setValue("");
    inputRef.current?.focus();
  };

  return (
    <div className="stage relative flex min-h-dvh items-center justify-center bg-pitch px-6 py-12">
      <div className="w-full max-w-sm">
        <Reveal index={0} className="eyebrow text-copper mb-8 block">
          Prepared for RR Kabel
        </Reveal>

        <WipeHeading
          lines={["Enter the code", "shown on the screen."]}
          className="font-display text-4xl mb-8"
        />

        <Reveal index={1} className="mb-10 block text-sm leading-relaxed text-ash">
          <p>Six characters, beside the code you just scanned.</p>
        </Reveal>

        <Reveal as="hr" variant="draw-rule" index={2} className="mb-10 h-px border-0 bg-copper" />

        <Reveal index={3}>
          <form onSubmit={submit} noValidate>
            <label htmlFor="passcode" className="eyebrow mb-4 block text-copper">
              Passcode
            </label>
            <input
              ref={inputRef}
              id="passcode"
              name="passcode"
              type="text"
              inputMode="text"
              autoComplete="off"
              autoCapitalize="characters"
              autoCorrect="off"
              spellCheck={false}
              maxLength={8}
              value={value}
              aria-describedby={error ? "passcode-error" : undefined}
              aria-invalid={error || undefined}
              onChange={(event) => {
                setValue(event.target.value.toUpperCase());
                if (error) setError(false);
              }}
              className="min-h-14 w-full border border-edge bg-raised px-4 text-center font-mono text-2xl uppercase tracking-[0.4em] text-ivory outline-none transition-colors focus:border-copper"
            />

            {/* Reserve the row so the layout never jumps when the message appears. */}
            <p
              id="passcode-error"
              role="status"
              aria-live="polite"
              className="mt-4 min-h-5 font-mono text-xs uppercase tracking-[0.2em] text-signal"
            >
              {error ? "Not the current code — check the screen again" : ""}
            </p>

            <button
              type="submit"
              disabled={value.trim().length === 0}
              className="mt-6 inline-flex min-h-12 w-full items-center justify-center gap-2 bg-copper px-5 text-sm text-pitch transition-colors hover:bg-copper-lit disabled:cursor-not-allowed disabled:opacity-40"
            >
              Open the proposal
            </button>
          </form>
        </Reveal>
      </div>
    </div>
  );
}
