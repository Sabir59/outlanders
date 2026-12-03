"use client";

import type { ComponentProps, MouseEvent } from "react";
import Link from "next/link";

type SmoothLinkProps = Omit<ComponentProps<typeof Link>, "href"> & { href: string };

/** Ease in and out, soft at both ends: the page sets off gently and settles onto the section. */
const ease = (t: number) => (t < 0.5 ? 16 * t ** 5 : 1 - (-2 * t + 2) ** 5 / 2);

let cancelRunning: (() => void) | null = null;

/** The sheet menu locks page scroll while it closes; start once it lets go (or after half a second at most). */
function whenScrollUnlocked(run: () => void, started = performance.now()) {
  if (!document.body.hasAttribute("data-scroll-locked") || performance.now() - started > 500) run();
  else requestAnimationFrame(() => whenScrollUnlocked(run, started));
}

function glideTo(target: HTMLElement, hash: string) {
  cancelRunning?.();
  const margin = parseFloat(getComputedStyle(target).scrollMarginTop) || 0;
  const from = window.scrollY;
  const to = Math.max(0, target.getBoundingClientRect().top + from - margin);
  const distance = to - from;
  const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  // Long jumps take longer, within limits: short hops stay snappy, the full page never drags.
  const duration = reduced ? 0 : Math.min(1400, Math.max(650, Math.abs(distance) * 0.35));

  const finish = () => {
    cancelRunning = null;
    ["wheel", "touchstart", "keydown"].forEach((type) => window.removeEventListener(type, stop));
    // Move keyboard and screen-reader focus to the section, without a second jump.
    if (!target.hasAttribute("tabindex")) target.setAttribute("tabindex", "-1");
    target.focus({ preventScroll: true });
  };
  let frame = 0;
  const stop = () => {
    cancelAnimationFrame(frame);
    cancelRunning = null;
    ["wheel", "touchstart", "keydown"].forEach((type) => window.removeEventListener(type, stop));
  };

  window.history.pushState(null, "", hash);
  if (duration === 0) {
    window.scrollTo({ top: to, behavior: "instant" });
    finish();
    return;
  }

  // The visitor taking over (wheel, touch, keys) wins over the animation.
  ["wheel", "touchstart", "keydown"].forEach((type) => window.addEventListener(type, stop, { passive: true }));
  cancelRunning = stop;
  const start = performance.now();
  const step = (now: number) => {
    const progress = Math.min(1, (now - start) / duration);
    window.scrollTo({ top: from + distance * ease(progress), behavior: "instant" });
    if (progress < 1) frame = requestAnimationFrame(step);
    else finish();
  };
  frame = requestAnimationFrame(step);
}

/**
 * A link to a Home section (`/#training`). On Home it glides there; from any other page it opens Home at that
 * section like a normal link. Other links pass straight through to next/link.
 */
export function SmoothLink({ href, onClick, ...props }: SmoothLinkProps) {
  const [path, id] = href.split("#");

  function handleClick(event: MouseEvent<HTMLAnchorElement>) {
    onClick?.(event);
    // The URL is read on click, not with usePathname: the footer renders outside any Suspense boundary.
    if (event.defaultPrevented || !id || path !== window.location.pathname) return;
    if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey || event.button !== 0) return;
    const target = document.getElementById(id);
    if (!target) return;
    event.preventDefault();
    whenScrollUnlocked(() => glideTo(target, `#${id}`));
  }

  return <Link href={href} onClick={handleClick} {...props} />;
}
