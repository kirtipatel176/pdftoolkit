import Link from "next/link";

export default function NotFound() {
  return (
    <section className="container-pdftoolkit py-16 sm:py-24">
      <h1 className="text-3xl font-bold text-[var(--color-heading)]">
        Page not found
      </h1>
      <p className="mt-3">
        Check the address or choose a PDF tool to continue.
      </p>
      <div className="mt-6 flex flex-wrap items-center gap-4">
        <Link
          href="/tools/"
          className="rounded-[var(--radius-button)] bg-[var(--color-primary)] px-4 py-2 font-semibold text-white hover:bg-[var(--color-primary-hover)]"
        >
          Browse PDF tools
        </Link>
        <Link href="/" className="font-semibold underline">
          Return home
        </Link>
      </div>
    </section>
  );
}
