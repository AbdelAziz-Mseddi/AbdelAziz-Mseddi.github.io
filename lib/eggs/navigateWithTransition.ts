"use client";

import { useRouter } from "next/navigation";
import { useLayoutEffect, useRef } from "react";
import { flushSync } from "react-dom";
import { useReducedMotion } from "@/lib/useReducedMotion";
import { setTakeFocus, useSingleTakeMode, useTakeFocus, type TakeSection } from "./singleTake";

type RouterLike = { push: (href: string) => void };
let pending: { href: string; finish: () => void } | undefined;

// App Router push returns before the new page commits. Keep the snapshot
// open until its layout effect runs, with a bound for cancelled navigations.
function changePage(router: RouterLike, href: string) {
  pending?.finish();
  return new Promise<void>((resolve) => {
    function finish() {
      window.clearTimeout(timer);
      pending = undefined;
      resolve();
    }
    const timer = window.setTimeout(finish, 1200);
    pending = { href, finish };
    router.push(href);
  });
}

export function navigateWithTransition(router: RouterLike, href: string, reducedMotion: boolean) {
  if (reducedMotion) {
    router.push(href);
    return;
  }

  const navigate = () => changePage(router, href);
  if (document.startViewTransition) {
    document.startViewTransition(navigate);
    return;
  }

  const fade = document.body.animate({ opacity: [1, 0] }, {
    duration: 160, easing: "ease", fill: "forwards",
  });
  fade.finished.then(navigate).finally(() => fade.reverse());
}

export function useProjectTake(section: TakeSection, detailId?: string) {
  const router = useRouter();
  const enabled = useSingleTakeMode();
  const reduced = useReducedMotion();
  const focused = useTakeFocus(detailId ? undefined : section);
  const row = useRef<HTMLAnchorElement>(null);

  useLayoutEffect(() => {
    const destination = detailId ? `/work/${detailId}/` : `/#${section}`;
    if (pending?.href !== destination) return;
    // Finish after Next's parent scroll handler, before the new snapshot.
    queueMicrotask(() => {
      if (pending?.href !== destination) return;
      if (detailId) window.scrollTo({ top: 0, behavior: "instant" });
      else if (row.current) row.current.scrollIntoView({ block: "center", behavior: "instant" });
      else document.getElementById(section)?.scrollIntoView({ behavior: "instant" });
      pending.finish();
    });
  }, [section, detailId]);

  const active = enabled && !reduced;
  return (id: string, href = `/work/${id}/`) => {
    const named = active && focused === id;

    function onNavigate(event: { preventDefault(): void }) {
      event.preventDefault();
      // Name only the clicked subject before the browser takes its first snapshot.
      flushSync(() => setTakeFocus(id, section));
      navigateWithTransition(router, href, reduced);
    }

    return {
      link: {
        href,
        onNavigate: active ? onNavigate : undefined,
        ref: named && !detailId ? row : undefined,
      },
      title: named ? { viewTransitionName: `take-title-${id}`, viewTransitionClass: "take-title" } : undefined,
      // The redesign uses captions in place of the old session numbers.
      label: named ? { viewTransitionName: `take-num-${id}`, viewTransitionClass: "take-num" } : undefined,
    };
  };
}
