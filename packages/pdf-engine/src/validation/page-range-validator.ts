export interface ParsedPageRange {
  start: number;
  end: number;
  label: string;
}

export interface PageRangeValidationResult {
  valid: boolean;
  ranges: ParsedPageRange[];
  pages: number[];
  error?: string;
}

/**
 * Parses and validates page-range expressions such as "1-5, 8, 10-12".
 * Enforces positive integers, existing page boundaries, and optional overlap checks.
 */
export function parsePageRanges(
  input: string,
  totalPages: number,
  options?: { allowOverlap?: boolean; preserveOrder?: boolean }
): PageRangeValidationResult {
  const trimmed = input.trim();
  if (!trimmed) {
    return {
      valid: false,
      ranges: [],
      pages: [],
      error: "Page range cannot be empty.",
    };
  }

  const allowOverlap = options?.allowOverlap ?? false;
  const preserveOrder = options?.preserveOrder ?? true;
  const parts = trimmed.split(",").map((p) => p.trim());
  const ranges: ParsedPageRange[] = [];
  const pages: number[] = [];
  const seen = new Set<number>();

  for (const part of parts) {
    if (!part) {
      return {
        valid: false,
        ranges: [],
        pages: [],
        error: "Invalid empty segment in page range.",
      };
    }

    const singleMatch = part.match(/^(\d+)$/);
    const spanMatch = part.match(/^(\d+)\s*-\s*(\d+)$/);

    if (singleMatch) {
      const page = Number(singleMatch[1]);
      if (page < 1 || page > totalPages) {
        return {
          valid: false,
          ranges: [],
          pages: [],
          error: `Page ${page} is out of bounds (1-${totalPages}).`,
        };
      }
      if (!allowOverlap && seen.has(page)) {
        return {
          valid: false,
          ranges: [],
          pages: [],
          error: `Duplicate or overlapping page ${page}.`,
        };
      }
      seen.add(page);
      ranges.push({ start: page, end: page, label: `${page}` });
      pages.push(page);
      continue;
    }

    if (spanMatch) {
      const start = Number(spanMatch[1]);
      const end = Number(spanMatch[2]);
      if (start < 1 || end < 1 || start > totalPages || end > totalPages) {
        return {
          valid: false,
          ranges: [],
          pages: [],
          error: `Range ${start}-${end} is out of bounds (1-${totalPages}).`,
        };
      }
      if (start > end) {
        return {
          valid: false,
          ranges: [],
          pages: [],
          error: `Invalid descending range ${start}-${end}.`,
        };
      }
      for (let p = start; p <= end; p++) {
        if (!allowOverlap && seen.has(p)) {
          return {
            valid: false,
            ranges: [],
            pages: [],
            error: `Overlapping page ${p} in range ${start}-${end}.`,
          };
        }
        seen.add(p);
        pages.push(p);
      }
      ranges.push({ start, end, label: `${start}-${end}` });
      continue;
    }

    return {
      valid: false,
      ranges: [],
      pages: [],
      error: `Invalid page range syntax: "${part}". Use e.g. 1-5, 8, 10-12.`,
    };
  }

  if (!preserveOrder) {
    pages.sort((a, b) => a - b);
  }

  return { valid: true, ranges, pages };
}
