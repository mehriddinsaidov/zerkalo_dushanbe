import { ViewTransition } from "react";

/**
 * Wrap a page's content so it fades in when the user navigates to it with a <Link>.
 * Put it in each page, not in a layout: layouts stay mounted, so they never enter or exit.
 */
export function PageTransition({ children }: { children: React.ReactNode }) {
  return (
    <ViewTransition enter="page-enter" exit="page-exit" default="none">
      {children}
    </ViewTransition>
  );
}
