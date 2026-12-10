import * as React from "react";
import Link from "next/link";
import { ChevronRight } from "lucide-react";

interface InfoPageLayoutProps {
  title: string;
  description: string;
  lastUpdated?: string;
  children: React.ReactNode;
}

export function InfoPageLayout({
  title,
  description,
  lastUpdated,
  children,
}: InfoPageLayoutProps) {
  return (
    <article className="py-10 sm:py-14">
      <div className="container-pdftoolkit">
        <div className="mx-auto max-w-3xl">
          <nav
            aria-label="Breadcrumb"
            className="text-xs text-[var(--color-muted)]"
          >
            <ol className="flex items-center gap-1.5">
              <li>
                <Link href="/" className="hover:text-[var(--color-heading)]">
                  Home
                </Link>
              </li>
              <li aria-hidden="true">
                <ChevronRight className="h-3.5 w-3.5" />
              </li>
              <li className="font-medium text-[var(--color-heading)]">
                {title}
              </li>
            </ol>
          </nav>

          <header className="mt-4 border-b border-[var(--color-border)] pb-6">
            <h1 className="text-3xl font-bold tracking-tight text-[var(--color-heading)] sm:text-4xl">
              {title}
            </h1>
            <p className="mt-2 text-base text-[var(--color-body)]">
              {description}
            </p>
            {lastUpdated && (
              <p className="mt-2 text-xs text-[var(--color-muted)]">
                Last updated: {lastUpdated}
              </p>
            )}
          </header>

          <div className="mt-8 space-y-6 text-sm leading-relaxed text-[var(--color-body)] sm:text-base">
            {children}
          </div>
        </div>
      </div>
    </article>
  );
}
