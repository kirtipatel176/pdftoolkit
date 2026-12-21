"use client";

import * as React from "react";
import { ArrowLeft, LockKeyhole } from "lucide-react";

interface WorkspaceLayoutProps {
  embedded?: boolean;
  toolName: string;
  toolSlug: string;
  leftPanel: React.ReactNode;
  rightPanel: React.ReactNode;
  statusArea?: React.ReactNode;
  focusStatus?: string;
  mobileActionBar?: React.ReactNode;
}

export function WorkspaceLayout({
  embedded = false,
  toolName,
  toolSlug,
  leftPanel,
  rightPanel,
  statusArea,
  focusStatus,
  mobileActionBar,
}: WorkspaceLayoutProps) {
  const Root = embedded ? "section" : "main";
  const statusRef = React.useRef<HTMLDivElement>(null);

  React.useEffect(() => {
    if (focusStatus) statusRef.current?.focus();
  }, [focusStatus]);

  const actionRef = React.useRef<HTMLDivElement>(null);
  const hasMobileAction = Boolean(mobileActionBar);

  React.useEffect(() => {
    if (!hasMobileAction) return;
    const viewport = window.visualViewport;
    const action = actionRef.current;
    if (!viewport || !action) return;

    function updateAction() {
      if (!viewport || !action) return;
      const editing = document.activeElement?.matches(
        "input, textarea, [contenteditable]",
      );
      const keyboardVisible =
        editing &&
        viewport.scale === 1 &&
        window.innerHeight - viewport.height > 120;
      action.toggleAttribute("data-keyboard-open", Boolean(keyboardVisible));
    }

    updateAction();
    viewport.addEventListener("resize", updateAction);
    return () => viewport.removeEventListener("resize", updateAction);
  }, [hasMobileAction]);

  return (
    <div
      className={
        "pdf-tool-workspace flex flex-col bg-[var(--color-background)]" +
        (embedded ? "" : " min-h-dvh")
      }
    >
      {!embedded && (
        <header className="border-b border-[var(--color-border)] bg-[var(--color-surface)]">
          <div className="container-pdftoolkit flex h-14 items-center gap-2 sm:gap-3">
            {/* A document navigation applies the public route's security headers. */}
            <a
              href={`/${toolSlug}/`}
              aria-label={`Back to ${toolName} information`}
              className="-ml-2 inline-flex size-11 shrink-0 items-center justify-center rounded-lg text-[var(--color-heading)] hover:bg-[var(--color-background)]"
            >
              <ArrowLeft className="size-[19px]" aria-hidden="true" />
            </a>
            <h1 className="min-w-0 flex-1 truncate text-base leading-tight font-semibold text-[var(--color-heading)] sm:text-xl">
              {toolName}
            </h1>
            <p className="flex shrink-0 items-center gap-1.5 whitespace-nowrap text-xs font-medium text-[var(--color-body)]">
              <LockKeyhole
                className="size-4 shrink-0 text-[var(--color-success)]"
                aria-hidden="true"
              />
              <span className="hidden min-[360px]:inline">
                Private processing
              </span>
              <span className="sr-only min-[360px]:hidden">
                Private processing
              </span>
            </p>
          </div>
        </header>
      )}

      <Root
        id={embedded ? undefined : "main-content"}
        className="container-pdftoolkit w-full flex-1 py-4 sm:py-6"
      >
        {statusArea && (
          <div
            ref={statusRef}
            tabIndex={focusStatus ? -1 : undefined}
            className={
              leftPanel || rightPanel ? "mb-4 outline-none" : "outline-none"
            }
          >
            {statusArea}
          </div>
        )}

        {(leftPanel || rightPanel) && (
          <div
            className={
              rightPanel
                ? "grid grid-cols-1 gap-4 lg:grid-cols-12 lg:items-start lg:gap-6"
                : "mx-auto max-w-[780px]"
            }
          >
            <section
              aria-label="Files and preview"
              className="min-w-0 space-y-4 lg:col-span-7"
            >
              {leftPanel}
            </section>
            {rightPanel && (
              <aside
                aria-label="Tool settings and actions"
                className="min-w-0 space-y-4 lg:col-span-5"
              >
                {rightPanel}
              </aside>
            )}
          </div>
        )}
      </Root>

      {mobileActionBar && (
        <div
          ref={actionRef}
          className="pdf-workspace-action sticky bottom-0 z-20 border-t border-[var(--color-border)] bg-[var(--color-surface)] px-4 py-2.5 pb-[calc(0.625rem+env(safe-area-inset-bottom))] lg:hidden"
        >
          <div className="mx-auto max-w-2xl">{mobileActionBar}</div>
        </div>
      )}
    </div>
  );
}
