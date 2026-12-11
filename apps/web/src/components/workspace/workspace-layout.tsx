"use client";

import * as React from "react";
import { ArrowLeft, ChevronRight, ShieldCheck } from "lucide-react";
import { BrandLogo } from "@/components/brand/logo";

interface WorkspaceLayoutProps {
  toolName: string;
  toolSlug: string;
  toolDescription?: string;
  categoryLabel?: string;
  leftPanel: React.ReactNode;
  rightPanel: React.ReactNode;
  statusArea?: React.ReactNode;
  bottomSection?: React.ReactNode;
  mobileActionBar?: React.ReactNode;
}

/**
 * Isolated processing workspace layout.
 * Never loads third-party advertising scripts or unnecessary analytics.
 */
export function WorkspaceLayout({
  toolName,
  toolSlug,
  toolDescription,
  categoryLabel = "PDF Tool",
  leftPanel,
  rightPanel,
  statusArea,
  bottomSection,
  mobileActionBar,
}: WorkspaceLayoutProps) {
  return (
    <div className="min-h-screen flex flex-col bg-[var(--color-background)]">
      {/* Compact Sticky Workspace Header */}
      <header className="sticky top-0 z-30 border-b border-[var(--color-border)] bg-[var(--color-surface)]/95 backdrop-blur-sm">
        <div className="container-pdftoolkit flex h-14 sm:h-16 items-center justify-between gap-3">
          <div className="flex items-center gap-2.5 sm:gap-3 min-w-0">
            <BrandLogo className="shrink-0" fullNavigation />
            <span
              aria-hidden="true"
              className="hidden sm:inline-block text-[var(--color-border)]"
            >
              /
            </span>
            <span className="truncate text-sm sm:text-base font-semibold text-[var(--color-heading)]">
              {toolName}
            </span>
          </div>

          <div className="flex items-center gap-3 shrink-0">
            <span className="hidden md:inline-flex items-center gap-1.5 rounded-full border border-[var(--color-border)] bg-[var(--color-background)] px-3 py-1 text-xs font-medium text-[var(--color-body)]">
              <ShieldCheck
                className="h-3.5 w-3.5 text-[var(--color-success)]"
                aria-hidden="true"
              />
              <span>100% Free · No Login</span>
            </span>

            <a
              href={`/${toolSlug}/`}
              className="inline-flex items-center gap-1.5 rounded-[var(--radius-button)] border border-[var(--color-border)] bg-[var(--color-surface)] px-2.5 sm:px-3 py-1.5 text-xs font-medium text-[var(--color-heading)] hover:bg-[var(--color-background)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--color-primary)]"
            >
              <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
              <span className="hidden sm:inline">Tool Info</span>
              <span className="sm:hidden">Info</span>
            </a>
          </div>
        </div>
      </header>

      {/* Soft Hero Banner */}
      <section className="border-b border-[var(--color-border)] bg-gradient-to-br from-[#FFF4F4] via-[var(--color-surface)] to-[#FFF8F8]">
        <div className="container-pdftoolkit py-4 sm:py-5">
          <nav aria-label="Breadcrumb" className="text-xs text-[var(--color-muted)]">
            <ol className="flex flex-wrap items-center gap-1.5">
              <li>
                {/* eslint-disable-next-line @next/next/no-html-link-for-pages -- Public pages need their own document policy. */}
                <a href="/" className="hover:text-[var(--color-heading)]">
                  Home
                </a>
              </li>
              <li aria-hidden="true">
                <ChevronRight className="h-3.5 w-3.5" />
              </li>
              <li>
                <a href="/tools/" className="hover:text-[var(--color-heading)]">
                  Tools
                </a>
              </li>
              <li aria-hidden="true">
                <ChevronRight className="h-3.5 w-3.5" />
              </li>
              <li className="font-medium text-[var(--color-heading)]">
                {toolName}
              </li>
            </ol>
          </nav>

          <div className="mt-2.5 flex flex-col gap-1 sm:flex-row sm:items-center sm:justify-between">
            <div>
              <div className="flex items-center gap-2.5">
                <span className="inline-flex items-center rounded-full bg-[var(--color-primary-light)] px-2.5 py-0.5 text-[11px] font-semibold text-[var(--color-primary)]">
                  {categoryLabel}
                </span>
              </div>
              <h1 className="mt-1.5 text-xl sm:text-2xl font-bold tracking-tight text-[var(--color-heading)]">
                {toolName}
              </h1>
              {toolDescription && (
                <p className="mt-0.5 text-xs sm:text-sm text-[var(--color-body)] max-w-2xl">
                  {toolDescription}
                </p>
              )}
            </div>
          </div>
        </div>
      </section>

      {/* Main Workspace Grid: Mobile stacked, Desktop 2-column with sticky right panel */}
      <main
        className={`container-pdftoolkit flex-1 py-5 sm:py-6 overflow-x-hidden ${
          mobileActionBar ? "pb-28 lg:pb-8" : ""
        }`}
      >
        {statusArea && <div className="mb-4 sm:mb-5">{statusArea}</div>}

        <div className="grid grid-cols-1 gap-5 lg:gap-6 lg:grid-cols-12 lg:items-start">
          <section
            aria-label="Files and preview"
            className="lg:col-span-7 space-y-4 min-w-0"
          >
            {leftPanel}
          </section>

          <aside
            aria-label="Tool settings and actions"
            className="lg:col-span-5 lg:sticky lg:top-20 space-y-4 min-w-0"
          >
            {rightPanel}
          </aside>
        </div>

        {bottomSection && <div className="mt-6 sm:mt-8">{bottomSection}</div>}
      </main>

      {/* Mobile Sticky Bottom Action Bar */}
      {mobileActionBar && (
        <div className="fixed inset-x-0 bottom-0 z-30 border-t border-[var(--color-border)] bg-[var(--color-surface)]/95 px-4 py-3 pb-[calc(0.75rem+env(safe-area-inset-bottom))] backdrop-blur-sm shadow-lg lg:hidden">
          {mobileActionBar}
        </div>
      )}
    </div>
  );
}
