"use client";

import * as React from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { ChevronDown, ChevronRight, Menu, Search, X } from "lucide-react";
import {
  getEnabledTools,
  examTargets,
  manualApplications,
  getToolsByCategory,
  searchTools as searchRegistryTools,
} from "@pdftoolkit/tool-registry";
import { BrandLogo } from "@/components/brand/logo";

interface NavDropdownItem {
  label: string;
  href: string;
}

interface NavSection {
  title: string;
  items: readonly NavDropdownItem[];
}

interface NavMenu {
  label: string;
  href: string;
  wide?: boolean;
  sections: readonly NavSection[];
}

function buildNavMenus(): readonly NavMenu[] {
  const allEnabled = getEnabledTools();
  const pdfTools = getToolsByCategory("pdf");
  const imageTools = getToolsByCategory("image");

  const optimizeImages = imageTools
    .filter((t) => t.imageGroup === "optimize")
    .map((t) => ({ label: t.name, href: `/${t.slug}/` }));
  const convertImages = imageTools
    .filter((t) => t.imageGroup === "convert")
    .map((t) => ({ label: t.name, href: `/${t.slug}/` }));
  const editImages = imageTools
    .filter((t) => t.imageGroup === "edit")
    .map((t) => ({ label: t.name, href: `/${t.slug}/` }));
  const advancedImages = imageTools
    .filter((t) => t.imageGroup === "advanced")
    .map((t) => ({ label: t.name, href: `/${t.slug}/` }));

  const imageSections: NavSection[] = [
    ...(optimizeImages.length
      ? [{ title: "Optimize Image", items: optimizeImages }]
      : []),
    ...(convertImages.length
      ? [{ title: "Convert Image", items: convertImages }]
      : []),
    ...(editImages.length ? [{ title: "Edit Image", items: editImages }] : []),
    ...(advancedImages.length
      ? [{ title: "Advanced Image Tools", items: advancedImages }]
      : []),
  ];

  const menus: NavMenu[] = [
    {
      label: "PDF TOOLS",
      href: "/pdf-tools/",
      wide: true,
      sections: [
        {
          title: "Organize & Optimize",
          items: [
            { label: "Merge PDF", href: "/merge-pdf/" },
            { label: "Split PDF", href: "/split-pdf/" },
            { label: "Compress PDF", href: "/compress-pdf/" },
            { label: "Rotate PDF", href: "/rotate-pdf/" },
            { label: "Remove PDF Pages", href: "/remove-pdf-pages/" },
            { label: "Extract PDF Pages", href: "/extract-pdf-pages/" },
            { label: "Add Blank Pages", href: "/add-blank-pages-to-pdf/" },
            { label: "PDF Page Counter", href: "/pdf-page-counter/" },
            { label: "Organize PDF", href: "/organize-pdf/" },
            { label: "Add Page Numbers", href: "/add-page-numbers/" },
          ],
        },
        {
          title: "Convert & Security",
          items: [
            { label: "PDF to JPG", href: "/pdf-to-jpg/" },
            { label: "JPG to PDF", href: "/jpg-to-pdf/" },
            { label: "PNG to PDF", href: "/png-to-pdf/" },
            { label: "PDF to PNG", href: "/pdf-to-png/" },
            { label: "Unlock PDF", href: "/unlock-pdf/" },
            { label: "Sign PDF", href: "/sign-pdf/" },
            { label: "Watermark PDF", href: "/watermark-pdf/" },
            { label: "Image to PDF", href: "/image-to-pdf/" },
            { label: "Protect PDF", href: "/protect-pdf/" },
          ],
        },
      ],
    },
  ];

  if (imageSections.length > 0) {
    menus.push({
      label: "IMAGE TOOLS",
      href: "/image-tools/",
      wide: true,
      sections: imageSections,
    });
  }

  menus.push({
    label: "ALL TOOLS",
    href: "/tools/",
    sections: [
      {
        title: "Browse Directory",
        items: [
          { label: `All Tools (${allEnabled.length})`, href: "/tools/" },
          { label: `PDF Tools (${pdfTools.length})`, href: "/pdf-tools/" },
          ...(imageTools.length > 0
            ? [
                {
                  label: `Image Tools (${imageTools.length})`,
                  href: "/image-tools/",
                },
              ]
            : []),
        ],
      },
      {
        title: "Popular Target Presets",
        items: [
          {
            label: "Compress PDF to 200 KB",
            href: "/compress-pdf-to-200kb/",
          },
          ...(imageTools.some((t) => t.id === "compress-image")
            ? [
                {
                  label: "Compress Image to 20 KB",
                  href: "/compress-image-to-20kb/",
                },
                {
                  label: "Compress Image to 50 KB",
                  href: "/compress-image-to-50kb/",
                },
                {
                  label: "Compress Image to 100 KB",
                  href: "/compress-image-to-100kb/",
                },
              ]
            : []),
        ],
      },
    ],
  });

  return menus;
}

const POPULAR_TOOLS: readonly NavDropdownItem[] = [
  { label: "Merge PDF", href: "/merge-pdf/" },
  { label: "Compress PDF", href: "/compress-pdf/" },
  { label: "Compress Image", href: "/compress-image/" },
  { label: "Resize Image", href: "/resize-image/" },
  { label: "Crop Image", href: "/crop-image/" },
  { label: "JPG to PNG", href: "/jpg-to-png/" },
];

export function Header() {
  const pathname = usePathname();
  const [openDropdown, setOpenDropdown] = React.useState<string | null>(null);
  const [dialogMode, setDialogMode] = React.useState<"menu" | "search" | null>(
    null,
  );
  const [query, setQuery] = React.useState("");
  const dialogRef = React.useRef<HTMLDialogElement>(null);
  const searchRef = React.useRef<HTMLInputElement>(null);
  const menuCloseRef = React.useRef<HTMLButtonElement>(null);

  const navMenus = React.useMemo(() => buildNavMenus(), []);
  const enabledTools = React.useMemo(() => getEnabledTools(), []);
  const popularItems = React.useMemo(
    () =>
      POPULAR_TOOLS.filter((p) =>
        enabledTools.some((t) => `/${t.slug}/` === p.href),
      ),
    [enabledTools],
  );

  const matches = query.trim() ? searchRegistryTools(query, "all") : [];
  const terms = query.trim().toLowerCase().split(/\s+/);
  const exams =
    query.trim().length >= 2 &&
    enabledTools.some((t) => t.id === "exam-photo-signature-resizer")
      ? [...examTargets, ...manualApplications]
          .filter((t) =>
            terms.every((term) =>
              (t.label + " " + t.slug + " " + (t.notice?.authority ?? ""))
                .toLowerCase()
                .includes(term),
            ),
          )
          .map((t) => ({
            label:
              t.label +
              (t.notice?.status === "manual"
                ? " · custom settings"
                : t.notice?.live === "only"
                  ? " · signature"
                  : " · photo" + (t.notice?.signature ? " and signature" : "")),
            href:
              t.notice?.status === "manual"
                ? "/exam-photo-signature-resizer/#preset-links"
                : "/" + t.slug + "/",
          }))
      : [];
  const searchResults = query.trim()
    ? [
        ...exams,
        ...matches
          .map((tool) => ({ label: tool.name, href: `/${tool.slug}/` }))
          .filter(
            (item) => !exams.some((e) => e.href.split("#")[0] === item.href),
          ),
      ]
    : popularItems;

  React.useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") setOpenDropdown(null);
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, []);

  React.useEffect(() => {
    dialogRef.current?.close();
  }, [pathname]);

  function openDialog(mode: "menu" | "search") {
    setDialogMode(mode);
    setQuery("");
    dialogRef.current?.showModal();
    requestAnimationFrame(() => {
      if (!dialogRef.current?.open) return;
      (mode === "search" ? searchRef.current : menuCloseRef.current)?.focus();
    });
  }

  const closeDialog = () => dialogRef.current?.close();

  return (
    <header className="sticky top-0 z-40 border-b border-[var(--color-border)] bg-[var(--color-surface)]">
      <div className="container-pdftoolkit flex h-14 items-center lg:h-[var(--header-height)] justify-between gap-3">
        <BrandLogo />

        <nav
          aria-label="Primary navigation"
          className="hidden lg:flex items-center gap-1 xl:gap-2"
          onMouseLeave={() => setOpenDropdown(null)}
        >
          <Link
            prefetch={false}
            href="/"
            className="shrink-0 whitespace-nowrap rounded-[var(--radius-sm)] px-2 py-2 text-[11px] xl:text-xs font-semibold tracking-wide text-[var(--color-heading)] transition-colors hover:text-[var(--color-primary)]"
          >
            HOME
          </Link>

          {navMenus.map((menu) => {
            const isOpen = openDropdown === menu.label;
            return (
              <div
                key={menu.label}
                className="relative shrink-0"
                onMouseEnter={() => setOpenDropdown(menu.label)}
              >
                <button
                  type="button"
                  aria-expanded={isOpen}
                  aria-haspopup="true"
                  onClick={() =>
                    setOpenDropdown((prev) =>
                      prev === menu.label ? null : menu.label,
                    )
                  }
                  className="inline-flex shrink-0 items-center gap-1 whitespace-nowrap rounded-[var(--radius-sm)] px-2 py-2 text-[11px] xl:text-xs font-semibold tracking-wide text-[var(--color-heading)] transition-colors hover:text-[var(--color-primary)] cursor-pointer"
                >
                  <span>{menu.label}</span>
                  <ChevronDown className="h-3.5 w-3.5" aria-hidden="true" />
                </button>

                {isOpen && (
                  <div
                    className={`absolute left-0 top-full z-50 mt-1 rounded-[var(--radius-card)] border border-[var(--color-border)] bg-[var(--color-surface)] p-3 shadow-sm ${
                      menu.wide && menu.sections.length > 1
                        ? "w-[520px] max-w-[90vw]"
                        : "w-64"
                    }`}
                  >
                    <Link
                      prefetch={false}
                      href={menu.href}
                      onClick={() => setOpenDropdown(null)}
                      className="block rounded-[4px] px-2.5 py-1.5 text-xs font-semibold uppercase tracking-wider text-[var(--color-primary)] hover:bg-[var(--color-primary-light)]"
                    >
                      View {menu.label}
                    </Link>
                    <div className="my-2 border-t border-[var(--color-border)]" />
                    <div
                      className={
                        menu.wide && menu.sections.length > 1
                          ? `grid gap-4 ${
                              menu.sections.length >= 3
                                ? "grid-cols-3"
                                : "grid-cols-2"
                            }`
                          : "space-y-3"
                      }
                    >
                      {menu.sections.map((section) => (
                        <div key={section.title} className="min-w-0">
                          <p className="px-2.5 pb-1 text-[11px] font-semibold uppercase tracking-wider text-[var(--color-muted)]">
                            {section.title}
                          </p>
                          <div className="space-y-0.5">
                            {section.items.map((item) => (
                              <Link
                                prefetch={false}
                                key={item.href}
                                href={item.href}
                                onClick={() => setOpenDropdown(null)}
                                className="block rounded-[4px] px-2.5 py-1.5 text-sm text-[var(--color-heading)] hover:bg-[var(--color-background)] hover:text-[var(--color-primary)]"
                              >
                                {item.label}
                              </Link>
                            ))}
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                )}
              </div>
            );
          })}

          <Link
            prefetch={false}
            href="/compress-pdf/"
            className="shrink-0 whitespace-nowrap rounded-[var(--radius-sm)] px-2 py-2 text-[11px] xl:text-xs font-semibold tracking-wide text-[var(--color-heading)] transition-colors hover:text-[var(--color-primary)]"
          >
            COMPRESS PDF
          </Link>
          <Link
            prefetch={false}
            href="/compress-image/"
            className="shrink-0 whitespace-nowrap rounded-[var(--radius-sm)] px-2 py-2 text-[11px] xl:text-xs font-semibold tracking-wide text-[var(--color-heading)] transition-colors hover:text-[var(--color-primary)]"
          >
            COMPRESS IMAGE
          </Link>
          <Link
            prefetch={false}
            href="/security/"
            className="hidden xl:inline-block shrink-0 whitespace-nowrap rounded-[var(--radius-sm)] px-2 py-2 text-[11px] xl:text-xs font-semibold tracking-wide text-[var(--color-heading)] transition-colors hover:text-[var(--color-primary)]"
          >
            SECURITY
          </Link>
        </nav>

        <div className="flex shrink-0 items-center gap-2">
          <button
            type="button"
            onClick={() => openDialog("search")}
            aria-label="Search PDF and image tools"
            className="inline-flex h-11 w-11 shrink-0 items-center justify-center rounded-[var(--radius-sm)] text-[var(--color-heading)] hover:bg-[var(--color-background)] hover:text-[var(--color-primary)] cursor-pointer"
          >
            <Search className="h-4 w-4" aria-hidden="true" />
          </button>

          <button
            type="button"
            className="inline-flex h-11 w-11 items-center justify-center rounded-[var(--radius-sm)] border border-[var(--color-border)] text-[var(--color-heading)] hover:bg-[var(--color-background)] lg:hidden"
            aria-haspopup="dialog"
            aria-controls="tool-navigation-dialog"
            aria-label="Open menu"
            onClick={() => openDialog("menu")}
          >
            <Menu className="h-5 w-5" aria-hidden="true" />
          </button>
        </div>
      </div>

      <dialog
        ref={dialogRef}
        id="tool-navigation-dialog"
        onClose={() => setDialogMode(null)}
        aria-labelledby="tool-navigation-title"
        className="pdf-navigation-dialog fixed inset-x-0 top-0 m-0 w-full max-w-none overflow-y-auto overscroll-contain border-b border-[var(--color-border)] bg-white text-[var(--color-heading)] backdrop:bg-black/30 sm:inset-x-auto sm:right-5 sm:top-3 sm:w-[440px] sm:rounded-[12px] sm:border"
      >
        {dialogMode && (
          <div className="px-4 pb-[calc(1rem+env(safe-area-inset-bottom))]">
            <div className="sticky top-0 flex min-h-14 items-center justify-between gap-3 bg-white">
              <h2 id="tool-navigation-title" className="text-lg font-semibold">
                {dialogMode === "search"
                  ? "Search all tools"
                  : "PDF & Image tools"}
              </h2>
              <button
                ref={menuCloseRef}
                type="button"
                onClick={closeDialog}
                aria-label={
                  dialogMode === "search" ? "Close search" : "Close menu"
                }
                className="inline-flex size-11 items-center justify-center rounded-lg hover:bg-[var(--color-background)]"
              >
                <X className="size-5" aria-hidden="true" />
              </button>
            </div>
            {dialogMode === "search" ? (
              <>
                <form
                  role="search"
                  onSubmit={(event) => event.preventDefault()}
                >
                  <label htmlFor="header-tool-search" className="sr-only">
                    Find a PDF or image tool
                  </label>
                  <div className="flex items-center rounded-lg border border-[var(--color-input-border)] px-3 focus-within:border-[var(--color-action)]">
                    <Search
                      className="size-4 shrink-0 text-[var(--color-muted)]"
                      aria-hidden="true"
                    />
                    <input
                      ref={searchRef}
                      id="header-tool-search"
                      type="search"
                      value={query}
                      onChange={(event) => setQuery(event.target.value)}
                      placeholder="Search PDF, image, SSC, NEET, GATE…"
                      className="min-h-12 min-w-0 flex-1 px-2 text-base focus:outline-none"
                    />
                  </div>
                </form>
                <p className="sr-only" role="status">
                  {query.trim()
                    ? `${searchResults.length} tools found`
                    : "Popular tools"}
                </p>
                {searchResults.length ? (
                  <ul className="mt-2 divide-y divide-[var(--color-border)]">
                    {searchResults.map((item) => (
                      <ToolNavigationItem
                        key={item.href}
                        item={item}
                        onClick={closeDialog}
                      />
                    ))}
                  </ul>
                ) : (
                  <p className="py-4 text-sm">
                    No tools found. Try a name such as “merge”, “compress”,
                    “crop”, or “jpg to png”.
                  </p>
                )}
              </>
            ) : (
              <nav aria-label="Mobile navigation" className="space-y-4">
                <div>
                  <h3 className="border-b border-[var(--color-border)] pb-1.5 text-xs font-semibold text-[var(--color-muted)]">
                    Popular Tools
                  </h3>
                  <ul className="grid grid-cols-2 gap-x-3">
                    {popularItems.map((item) => (
                      <ToolNavigationItem
                        key={item.href}
                        item={item}
                        onClick={closeDialog}
                      />
                    ))}
                  </ul>
                </div>
                {navMenus.map((menu) => (
                  <div key={menu.label} className="space-y-2">
                    <div className="flex items-center justify-between border-b border-[var(--color-border)] pb-1.5">
                      <h3 className="text-xs font-semibold uppercase tracking-wider text-[var(--color-muted)]">
                        {menu.label}
                      </h3>
                      <Link
                        prefetch={false}
                        href={menu.href}
                        onClick={closeDialog}
                        className="text-xs font-semibold text-[var(--color-primary)]"
                      >
                        View all
                      </Link>
                    </div>
                    {menu.sections.map((section) => (
                      <div key={section.title}>
                        <p className="pt-1 text-[11px] font-medium text-[var(--color-muted)]">
                          {section.title}
                        </p>
                        <ul className="grid grid-cols-2 gap-x-3">
                          {section.items.map((item) => (
                            <ToolNavigationItem
                              key={item.href}
                              item={item}
                              onClick={closeDialog}
                            />
                          ))}
                        </ul>
                      </div>
                    ))}
                  </div>
                ))}
              </nav>
            )}
          </div>
        )}
      </dialog>
    </header>
  );
}

function ToolNavigationItem({
  item,
  onClick,
}: {
  item: NavDropdownItem;
  onClick: () => void;
}) {
  return (
    <li>
      <Link
        prefetch={false}
        href={item.href}
        onClick={onClick}
        className="flex min-h-11 items-center justify-between gap-1.5 py-1 text-sm font-medium hover:text-[var(--color-action)]"
      >
        {item.label}
        <ChevronRight
          className="size-3.5 shrink-0 text-[var(--color-muted)]"
          aria-hidden="true"
        />
      </Link>
    </li>
  );
}
