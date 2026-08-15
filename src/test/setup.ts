import "@testing-library/jest-dom/vitest";

// jsdom ships <dialog> as an element but implements none of its methods, so any component
// using the native dialog API throws under test. Real browsers have all of this.
// ponytail: minimal shim — open/close semantics and the `close`/`cancel` events, nothing else
// (no focus trap, no inert background). Swap for a real polyfill only if a test needs those.
if (typeof HTMLDialogElement !== "undefined" && !HTMLDialogElement.prototype.showModal) {
  const show = function (this: HTMLDialogElement) {
    this.setAttribute("open", "");
  };
  HTMLDialogElement.prototype.show = show;
  HTMLDialogElement.prototype.showModal = show;
  HTMLDialogElement.prototype.close = function (this: HTMLDialogElement, returnValue?: string) {
    if (!this.hasAttribute("open")) return;
    this.removeAttribute("open");
    if (returnValue !== undefined) this.returnValue = returnValue;
    this.dispatchEvent(new Event("close"));
  };
}
