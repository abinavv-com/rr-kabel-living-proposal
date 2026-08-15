import type { ReactNode } from "react";
import { Compass, Home, Map, MessageCircleQuestion } from "lucide-react";

export interface NavItem {
  id: string;
  label: string;
  href: string;
}

export const NAV_ITEMS: NavItem[] = [
  { id: "home", label: "Overview", href: "#/" },
  { id: "opportunities", label: "Opportunities", href: "#/opportunities" },
  { id: "roadmap", label: "90 days", href: "#/roadmap" },
];

const NAV_ICONS: Record<string, typeof Home> = {
  home: Home,
  opportunities: Compass,
  roadmap: Map,
};

export function AppShell({
  recipient,
  activeId,
  onOpenGuide,
  children,
}: {
  recipient: string;
  activeId: string;
  onOpenGuide: () => void;
  children: ReactNode;
}) {
  return (
    <div className="min-h-dvh">
      <header className="sticky top-0 z-20 border-b border-stone bg-ivory/90 backdrop-blur">
        <div className="mx-auto flex max-w-5xl items-center gap-3 px-4 py-3">
          <img src="/rr-kabel-logo.png" alt="RR Kabel" className="h-7 w-auto" />
          <p className="eyebrow">Prepared for {recipient} · by HMC</p>
        </div>
      </header>

      <div className="mx-auto flex max-w-5xl gap-8 px-4 pb-32 pt-6 md:pb-12">
        <nav aria-label="Sections" className="hidden w-40 shrink-0 md:block">
          <ul className="sticky top-24 space-y-1">
            {NAV_ITEMS.map((item) => (
              <li key={item.id}>
                <a
                  href={item.href}
                  aria-current={activeId === item.id ? "page" : undefined}
                  className={`flex items-center gap-2 rounded-xl px-3 text-sm transition-colors ${
                    activeId === item.id
                      ? "bg-signal-soft text-signal"
                      : "text-graphite-soft hover:text-signal"
                  }`}
                >
                  {item.label}
                </a>
              </li>
            ))}
            <li>
              <button
                type="button"
                onClick={onOpenGuide}
                className="flex w-full items-center gap-2 rounded-xl px-3 text-left text-sm text-graphite-soft transition-colors hover:text-signal"
              >
                Ask
              </button>
            </li>
          </ul>
        </nav>

        <main id="main" className="min-w-0 flex-1">
          {children}
        </main>
      </div>

      {/* Mobile command dock */}
      <nav
        aria-label="Sections"
        className="fixed inset-x-0 bottom-0 z-20 border-t border-stone bg-ivory-raised/95 backdrop-blur md:hidden"
        style={{ paddingBottom: "env(safe-area-inset-bottom)" }}
      >
        <ul className="mx-auto flex max-w-lg items-stretch justify-around px-2 py-1">
          {NAV_ITEMS.map((item) => {
            const Icon = NAV_ICONS[item.id];
            return (
              <li key={item.id} className="flex-1">
                <a
                  href={item.href}
                  aria-current={activeId === item.id ? "page" : undefined}
                  className={`flex flex-col items-center justify-center gap-0.5 rounded-xl px-2 text-[0.65rem] ${
                    activeId === item.id ? "text-signal" : "text-graphite-soft"
                  }`}
                >
                  <Icon size={18} aria-hidden="true" />
                  {item.label}
                </a>
              </li>
            );
          })}
          <li className="flex-1">
            <button
              type="button"
              onClick={onOpenGuide}
              className="flex w-full flex-col items-center justify-center gap-0.5 rounded-xl px-2 text-[0.65rem] text-graphite-soft"
            >
              <MessageCircleQuestion size={18} aria-hidden="true" />
              Ask
            </button>
          </li>
        </ul>
      </nav>
    </div>
  );
}
