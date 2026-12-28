import * as React from "react";
import type { ToolCategory } from "@pdftoolkit/types";

export interface WalkthroughStep {
  readonly title: string;
  readonly text: string;
}

type WalkthroughVariant =
  | "merge"
  | "split"
  | "remove"
  | "compress"
  | "crop"
  | "security"
  | "convert"
  | "organize";

function resolveVariant(
  toolId: string,
  category: ToolCategory,
): WalkthroughVariant {
  if (toolId === "merge-pdf" || toolId === "merge-images") return "merge";
  if (toolId === "split-pdf" || toolId === "extract-pdf-pages") return "split";
  if (toolId === "remove-pdf-pages") return "remove";
  if (toolId.includes("compress") || toolId.includes("size-reducer")) {
    return "compress";
  }
  if (
    toolId === "crop-image" ||
    toolId === "resize-image" ||
    toolId.includes("photo") ||
    toolId.includes("signature")
  ) {
    return "crop";
  }
  if (toolId === "protect-pdf" || toolId === "unlock-pdf") return "security";
  if (
    toolId.includes("-to-") ||
    toolId === "convert-image" ||
    toolId === "heic-to-jpg"
  ) {
    return "convert";
  }
  if (category === "image") return "crop";
  return "organize";
}

function getAccentPalette(variant: WalkthroughVariant, category: ToolCategory) {
  if (variant === "split") {
    return {
      pillBg: "bg-[#F3E8FF]",
      pillText: "text-[#6D28D9]",
      accentHex: "#7C3AED",
      accentSoft: "#F3E8FF",
    };
  }
  if (variant === "crop" || category === "image") {
    return {
      pillBg: "bg-[#E8F1FF]",
      pillText: "text-[#0066CC]",
      accentHex: "#0071E3",
      accentSoft: "#E8F1FF",
    };
  }
  if (variant === "security") {
    return {
      pillBg: "bg-[#ECFDF5]",
      pillText: "text-[#15803D]",
      accentHex: "#15803D",
      accentSoft: "#DCFCE7",
    };
  }
  return {
    pillBg: "bg-[#FFF1F1]",
    pillText: "text-[#CC2025]",
    accentHex: "#E5322D",
    accentSoft: "#FFF1F1",
  };
}

function DocBadge({
  x,
  y,
  label = "PDF",
  fill = "#E5322D",
}: {
  x: number;
  y: number;
  label?: string;
  fill?: string;
}) {
  return (
    <g transform={`translate(${x}, ${y})`}>
      <rect width="26" height="12" rx="3" fill={fill} />
      <text
        x="13"
        y="8.6"
        textAnchor="middle"
        fill="#FFFFFF"
        fontSize="6.5"
        fontWeight="700"
        letterSpacing="0.04em"
      >
        {label}
      </text>
    </g>
  );
}

function DownloadCircle({
  cx,
  cy,
  fill,
}: {
  cx: number;
  cy: number;
  fill: string;
}) {
  return (
    <g transform={`translate(${cx}, ${cy})`}>
      <circle r="13" fill="#FFFFFF" opacity="0.95" />
      <circle r="11" fill={fill} />
      <path
        d="M0 -4.5v6.5m0 0-2.7-2.7m2.7 2.7 2.7-2.7M-4 4.5h8"
        stroke="#FFFFFF"
        strokeWidth="1.7"
        strokeLinecap="round"
        strokeLinejoin="round"
        fill="none"
      />
    </g>
  );
}

function PointerCursor({ x, y }: { x: number; y: number }) {
  return (
    <g transform={`translate(${x}, ${y})`}>
      <path
        d="M0 0v14.5l3.6-3.3 2.5 5.3 2-.9-2.5-5.3 4.8-.3L0 0Z"
        fill="#1D1D1F"
        stroke="#FFFFFF"
        strokeWidth="1.3"
        strokeLinejoin="round"
      />
    </g>
  );
}

function StepVisual({
  variant,
  stepIndex,
  accentHex,
  accentSoft,
}: {
  variant: WalkthroughVariant;
  stepIndex: 0 | 1 | 2;
  accentHex: string;
  accentSoft: string;
}) {
  if (variant === "merge") {
    if (stepIndex === 0) {
      return (
        <svg viewBox="0 0 180 112" className="h-24 w-full" aria-hidden="true">
          <g transform="translate(36, 18) rotate(-6)">
            <rect
              width="52"
              height="68"
              rx="6"
              fill="#FFFFFF"
              stroke="#E5E7EB"
              strokeWidth="1.2"
            />
            <DocBadge x={7} y={7} />
            <rect x="7" y="24" width="38" height="24" rx="3" fill="#DBEAFE" />
            <path
              d="M7 55h38M7 61h24"
              stroke="#CBD5E1"
              strokeWidth="2.5"
              strokeLinecap="round"
            />
          </g>
          <g transform="translate(86, 15) rotate(5)">
            <rect
              width="52"
              height="68"
              rx="6"
              fill="#FFFFFF"
              stroke="#E5E7EB"
              strokeWidth="1.2"
            />
            <DocBadge x={7} y={7} />
            <rect x="7" y="24" width="38" height="24" rx="3" fill="#FED7AA" />
            <path
              d="M7 55h38M7 61h24"
              stroke="#CBD5E1"
              strokeWidth="2.5"
              strokeLinecap="round"
            />
          </g>
        </svg>
      );
    }
    if (stepIndex === 1) {
      return (
        <svg viewBox="0 0 180 112" className="h-24 w-full" aria-hidden="true">
          <rect
            x="16"
            y="24"
            width="148"
            height="62"
            rx="12"
            fill="#FFFFFF"
            stroke="#E5E7EB"
            strokeWidth="1.2"
          />
          <rect
            x="24"
            y="32"
            width="62"
            height="46"
            rx="8"
            fill="#F8FAFC"
            stroke={accentHex}
            strokeWidth="1.8"
          />
          {[0, 1, 2].map((r) => (
            <g key={r} fill="#94A3B8">
              <circle cx="31" cy={47 + r * 7} r="1.3" />
              <circle cx="36" cy={47 + r * 7} r="1.3" />
            </g>
          ))}
          <rect x="42" y="39" width="37" height="32" rx="4" fill="#DBEAFE" />
          <rect
            x="94"
            y="32"
            width="62"
            height="46"
            rx="8"
            fill="#F8FAFC"
            stroke="#E2E8F0"
            strokeWidth="1.2"
          />
          {[0, 1, 2].map((r) => (
            <g key={r} fill="#94A3B8">
              <circle cx="101" cy={47 + r * 7} r="1.3" />
              <circle cx="106" cy={47 + r * 7} r="1.3" />
            </g>
          ))}
          <rect x="112" y="39" width="37" height="32" rx="4" fill="#FED7AA" />
          <PointerCursor x={76} y={64} />
        </svg>
      );
    }
    return (
      <svg viewBox="0 0 180 112" className="h-24 w-full" aria-hidden="true">
        <rect x="58" y="18" width="66" height="78" rx="7" fill="#E2E8F0" />
        <rect x="55" y="15" width="66" height="78" rx="7" fill="#F1F5F9" />
        <rect
          x="52"
          y="12"
          width="66"
          height="78"
          rx="7"
          fill="#FFFFFF"
          stroke="#E5E7EB"
          strokeWidth="1.2"
        />
        <DocBadge x={60} y={20} />
        <rect x="60" y="37" width="50" height="30" rx="4" fill="#DBEAFE" />
        <path
          d="M60 75h42M60 82h28"
          stroke="#CBD5E1"
          strokeWidth="2.5"
          strokeLinecap="round"
        />
        {/* Binder clip */}
        <rect x="46" y="42" width="12" height="18" rx="2" fill="#1D1D1F" />
        <path
          d="M46 47c-7 0-9 2-9 4s2 4 9 4"
          fill="none"
          stroke="#64748B"
          strokeWidth="1.6"
        />
        <DownloadCircle cx={112} cy={78} fill={accentHex} />
      </svg>
    );
  }

  if (variant === "split") {
    if (stepIndex === 0) {
      return (
        <svg viewBox="0 0 180 112" className="h-24 w-full" aria-hidden="true">
          <rect x="60" y="19" width="62" height="76" rx="7" fill="#E2E8F0" />
          <rect x="57" y="16" width="62" height="76" rx="7" fill="#F1F5F9" />
          <rect
            x="54"
            y="13"
            width="62"
            height="76"
            rx="7"
            fill="#FFFFFF"
            stroke="#E5E7EB"
            strokeWidth="1.2"
          />
          <DocBadge x={62} y={21} />
          <rect x="62" y="38" width="46" height="34" rx="4" fill="#EDE9FE" />
          <path
            d="M62 79h38"
            stroke="#CBD5E1"
            strokeWidth="2.5"
            strokeLinecap="round"
          />
        </svg>
      );
    }
    if (stepIndex === 1) {
      return (
        <svg viewBox="0 0 180 112" className="h-24 w-full" aria-hidden="true">
          <rect
            x="14"
            y="16"
            width="152"
            height="80"
            rx="10"
            fill="#FFFFFF"
            stroke="#E5E7EB"
            strokeWidth="1.2"
          />
          <circle cx="25" cy="25" r="2.6" fill="#FF5F57" />
          <circle cx="34" cy="25" r="2.6" fill="#FEBC2E" />
          <circle cx="43" cy="25" r="2.6" fill="#28C840" />
          <rect x="22" y="34" width="66" height="54" rx="7" fill={accentSoft} />
          <rect x="92" y="34" width="66" height="54" rx="7" fill="#FFF1E6" />
          {[0, 1, 2, 3].map((idx) => {
            const x = 27 + idx * 32 + (idx >= 2 ? 6 : 0);
            const selected = idx < 2;
            return (
              <g key={idx}>
                <rect
                  x={x}
                  y="39"
                  width="26"
                  height="38"
                  rx="4"
                  fill="#FFFFFF"
                  stroke={selected ? accentHex : "#CBD5E1"}
                  strokeWidth={selected ? "1.4" : "1"}
                />
                <rect
                  x={x + 3}
                  y="42"
                  width="8"
                  height="8"
                  rx="2"
                  fill={selected ? accentHex : "#F1F5F9"}
                />
                {selected && (
                  <path
                    d={`M${x + 4.8} 46l1.5 1.5 3-3`}
                    stroke="#FFFFFF"
                    strokeWidth="1.3"
                    fill="none"
                    strokeLinecap="round"
                  />
                )}
                <text
                  x={x + 13}
                  y="73"
                  textAnchor="middle"
                  fontSize="7"
                  fontWeight="600"
                  fill="#334155"
                >
                  {idx + 1}
                </text>
              </g>
            );
          })}
          <PointerCursor x={76} y={76} />
        </svg>
      );
    }
    return (
      <svg viewBox="0 0 180 112" className="h-24 w-full" aria-hidden="true">
        <g transform="translate(30, 20)">
          <rect x="4" y="4" width="48" height="64" rx="6" fill="#DDD6FE" />
          <rect
            width="48"
            height="64"
            rx="6"
            fill="#FFFFFF"
            stroke="#E5E7EB"
            strokeWidth="1.2"
          />
          <DocBadge x={7} y={8} />
          <rect x="7" y="25" width="34" height="24" rx="3" fill="#EDE9FE" />
          <DownloadCircle cx={44} cy={56} fill={accentHex} />
        </g>
        <g transform="translate(98, 20)">
          <rect x="4" y="4" width="48" height="64" rx="6" fill="#FED7AA" />
          <rect
            width="48"
            height="64"
            rx="6"
            fill="#FFFFFF"
            stroke="#E5E7EB"
            strokeWidth="1.2"
          />
          <DocBadge x={7} y={8} />
          <rect x="7" y="25" width="34" height="24" rx="3" fill="#FFEDD5" />
          <DownloadCircle cx={44} cy={56} fill="#EA580C" />
        </g>
      </svg>
    );
  }

  if (variant === "remove") {
    if (stepIndex === 0) {
      return (
        <svg viewBox="0 0 180 112" className="h-24 w-full" aria-hidden="true">
          <rect x="60" y="19" width="62" height="76" rx="7" fill="#E2E8F0" />
          <rect
            x="54"
            y="13"
            width="62"
            height="76"
            rx="7"
            fill="#FFFFFF"
            stroke="#E5E7EB"
            strokeWidth="1.2"
          />
          <DocBadge x={62} y={21} />
          <rect x="62" y="38" width="46" height="28" rx="4" fill="#DBEAFE" />
          <path
            d="M62 73h42M62 80h26"
            stroke="#CBD5E1"
            strokeWidth="2.5"
            strokeLinecap="round"
          />
        </svg>
      );
    }
    if (stepIndex === 1) {
      return (
        <svg viewBox="0 0 180 112" className="h-24 w-full" aria-hidden="true">
          <rect
            x="20"
            y="25"
            width="38"
            height="58"
            rx="5"
            fill="#FFFFFF"
            stroke="#E5E7EB"
          />
          <rect x="25" y="30" width="28" height="20" rx="3" fill="#BAE6FD" />
          <path
            d="M25 57h26M25 63h20"
            stroke="#CBD5E1"
            strokeWidth="2"
            strokeLinecap="round"
          />
          <rect
            x="67"
            y="16"
            width="46"
            height="72"
            rx="6"
            fill="#FEF2F2"
            stroke="#E5322D"
            strokeWidth="1.8"
          />
          <path
            d="M83 42h14m-11 0v15a2 2 0 0 0 2 2h4a2 2 0 0 0 2-2V42m-8 0v-3h6v3"
            stroke="#E5322D"
            strokeWidth="1.8"
            strokeLinecap="round"
            strokeLinejoin="round"
            fill="none"
          />
          <rect
            x="122"
            y="25"
            width="38"
            height="58"
            rx="5"
            fill="#FFFFFF"
            stroke="#E5E7EB"
          />
          <rect x="127" y="30" width="28" height="20" rx="3" fill="#BBF7D0" />
          <path
            d="M127 57h26M127 63h20"
            stroke="#CBD5E1"
            strokeWidth="2"
            strokeLinecap="round"
          />
          <PointerCursor x={106} y={72} />
        </svg>
      );
    }
    return (
      <svg viewBox="0 0 180 112" className="h-24 w-full" aria-hidden="true">
        <rect
          x="62"
          y="18"
          width="60"
          height="74"
          rx="7"
          fill="#F1F5F9"
          stroke="#E5E7EB"
        />
        <rect
          x="56"
          y="14"
          width="60"
          height="74"
          rx="7"
          fill="#FFFFFF"
          stroke="#E5E7EB"
          strokeWidth="1.2"
        />
        <rect x="64" y="22" width="44" height="28" rx="4" fill="#BAE6FD" />
        <path
          d="M64 58h40M64 65h28"
          stroke="#CBD5E1"
          strokeWidth="2.4"
          strokeLinecap="round"
        />
        <DownloadCircle cx={86} cy={78} fill="#0F766E" />
      </svg>
    );
  }

  if (variant === "compress") {
    if (stepIndex === 0) {
      return (
        <svg viewBox="0 0 180 112" className="h-24 w-full" aria-hidden="true">
          <rect x="60" y="21" width="62" height="72" rx="7" fill="#CBD5E1" />
          <rect x="57" y="18" width="62" height="72" rx="7" fill="#E2E8F0" />
          <rect x="54" y="15" width="62" height="72" rx="7" fill="#F1F5F9" />
          <rect
            x="51"
            y="12"
            width="62"
            height="72"
            rx="7"
            fill="#FFFFFF"
            stroke="#E5E7EB"
            strokeWidth="1.2"
          />
          <DocBadge x={59} y={20} />
          <rect x="59" y="36" width="46" height="36" rx="4" fill="#FED7AA" />
        </svg>
      );
    }
    if (stepIndex === 1) {
      return (
        <svg viewBox="0 0 180 112" className="h-24 w-full" aria-hidden="true">
          <rect
            x="58"
            y="10"
            width="64"
            height="62"
            rx="7"
            fill="#FFFFFF"
            stroke="#E5E7EB"
            strokeWidth="1.2"
          />
          <DocBadge x={66} y={17} />
          <rect x="66" y="32" width="48" height="32" rx="4" fill="#FED7AA" />
          <path
            d="M72 48h12m-4-4 4 4-4 4M108 48H96m4-4-4 4 4 4"
            stroke="#FFFFFF"
            strokeWidth="2.2"
            strokeLinecap="round"
            strokeLinejoin="round"
            fill="none"
          />
          {/* Slider track */}
          <rect
            x="30"
            y="80"
            width="120"
            height="14"
            rx="7"
            fill="#FFFFFF"
            stroke="#E5E7EB"
            strokeWidth="1.2"
          />
          <rect
            x="34"
            y="83.5"
            width="70"
            height="7"
            rx="3.5"
            fill={accentHex}
          />
          <circle
            cx="104"
            cy="87"
            r="7"
            fill={accentHex}
            stroke="#FFFFFF"
            strokeWidth="2"
          />
          <PointerCursor x={106} y={88} />
        </svg>
      );
    }
    return (
      <svg viewBox="0 0 180 112" className="h-24 w-full" aria-hidden="true">
        <rect
          x="60"
          y="18"
          width="58"
          height="72"
          rx="7"
          fill="#FFFFFF"
          stroke="#E5E7EB"
          strokeWidth="1.2"
        />
        <DocBadge x={68} y={26} />
        <rect x="68" y="42" width="42" height="34" rx="4" fill="#FED7AA" />
        <DownloadCircle cx={114} cy={78} fill={accentHex} />
      </svg>
    );
  }

  if (variant === "crop") {
    if (stepIndex === 0) {
      return (
        <svg viewBox="0 0 180 112" className="h-24 w-full" aria-hidden="true">
          <g transform="translate(56, 14) rotate(-3)">
            <rect
              width="66"
              height="80"
              rx="7"
              fill="#FFFFFF"
              stroke="#E5E7EB"
              strokeWidth="1.2"
            />
            <rect x="7" y="7" width="52" height="66" rx="4" fill="#F1F5F9" />
            <circle cx="33" cy="30" r="11" fill="#94A3B8" />
            <path
              d="M16 67c0-11 8-18 17-18s17 7 17 18"
              fill={accentHex}
              opacity="0.85"
            />
          </g>
        </svg>
      );
    }
    if (stepIndex === 1) {
      return (
        <svg viewBox="0 0 180 112" className="h-24 w-full" aria-hidden="true">
          <rect
            x="52"
            y="14"
            width="76"
            height="80"
            rx="7"
            fill="#FFFFFF"
            stroke="#E5E7EB"
            strokeWidth="1.2"
          />
          <rect x="58" y="20" width="64" height="68" rx="3" fill="#F8FAFC" />
          <circle cx="90" cy="40" r="11" fill="#94A3B8" />
          <path
            d="M72 78c0-11 8-18 18-18s18 7 18 18"
            fill={accentHex}
            opacity="0.85"
          />
          {/* Crop box & rule of thirds */}
          <rect
            x="58"
            y="20"
            width="64"
            height="68"
            fill="none"
            stroke={accentHex}
            strokeWidth="1.8"
          />
          <path
            d="M79 20v68M101 20v68M58 43h64M58 65h64"
            stroke="#CBD5E1"
            strokeWidth="0.9"
          />
          {[
            [55, 17],
            [119, 17],
            [55, 85],
            [119, 85],
          ].map(([cx, cy], i) => (
            <rect
              key={i}
              x={cx}
              y={cy}
              width="6"
              height="6"
              rx="1.5"
              fill={accentHex}
            />
          ))}
        </svg>
      );
    }
    return (
      <svg viewBox="0 0 180 112" className="h-24 w-full" aria-hidden="true">
        <rect
          x="56"
          y="16"
          width="66"
          height="78"
          rx="7"
          fill="#FFFFFF"
          stroke="#E5E7EB"
          strokeWidth="1.2"
        />
        <rect x="62" y="22" width="54" height="66" rx="4" fill="#F8FAFC" />
        <circle cx="89" cy="42" r="11" fill="#94A3B8" />
        <path
          d="M71 80c0-11 8-18 18-18s18 7 18 18"
          fill={accentHex}
          opacity="0.85"
        />
        <DownloadCircle cx={116} cy={78} fill={accentHex} />
      </svg>
    );
  }

  if (variant === "security") {
    if (stepIndex === 0) {
      return (
        <svg viewBox="0 0 180 112" className="h-24 w-full" aria-hidden="true">
          <rect
            x="56"
            y="14"
            width="66"
            height="80"
            rx="7"
            fill="#FFFFFF"
            stroke="#E5E7EB"
            strokeWidth="1.2"
          />
          <DocBadge x={64} y={22} />
          <path
            d="M64 44h48M64 53h48M64 62h32"
            stroke="#CBD5E1"
            strokeWidth="3"
            strokeLinecap="round"
          />
        </svg>
      );
    }
    if (stepIndex === 1) {
      return (
        <svg viewBox="0 0 180 112" className="h-24 w-full" aria-hidden="true">
          <rect
            x="32"
            y="28"
            width="116"
            height="54"
            rx="11"
            fill="#FFFFFF"
            stroke="#E5E7EB"
            strokeWidth="1.2"
          />
          <rect
            x="44"
            y="42"
            width="92"
            height="24"
            rx="6"
            fill={accentSoft}
            stroke={accentHex}
            strokeWidth="1.4"
          />
          {[0, 1, 2, 3, 4, 5].map((i) => (
            <circle key={i} cx={60 + i * 12} cy="54" r="3" fill={accentHex} />
          ))}
        </svg>
      );
    }
    return (
      <svg viewBox="0 0 180 112" className="h-24 w-full" aria-hidden="true">
        <rect
          x="56"
          y="14"
          width="66"
          height="80"
          rx="7"
          fill="#FFFFFF"
          stroke="#E5E7EB"
          strokeWidth="1.2"
        />
        <DocBadge x={64} y={22} fill={accentHex} label="SAFE" />
        <path
          d="M64 44h48M64 53h48M64 62h32"
          stroke="#CBD5E1"
          strokeWidth="3"
          strokeLinecap="round"
        />
        <DownloadCircle cx={116} cy={78} fill={accentHex} />
      </svg>
    );
  }

  if (variant === "convert") {
    if (stepIndex === 0) {
      return (
        <svg viewBox="0 0 180 112" className="h-24 w-full" aria-hidden="true">
          <rect
            x="56"
            y="14"
            width="66"
            height="80"
            rx="7"
            fill="#FFFFFF"
            stroke="#E5E7EB"
            strokeWidth="1.2"
          />
          <DocBadge x={64} y={22} />
          <rect x="64" y="40" width="50" height="30" rx="4" fill="#DBEAFE" />
        </svg>
      );
    }
    if (stepIndex === 1) {
      return (
        <svg viewBox="0 0 180 112" className="h-24 w-full" aria-hidden="true">
          <rect
            x="24"
            y="26"
            width="132"
            height="58"
            rx="12"
            fill="#FFFFFF"
            stroke="#E5E7EB"
            strokeWidth="1.2"
          />
          <rect x="38" y="40" width="40" height="28" rx="6" fill={accentSoft} />
          <rect x="102" y="40" width="40" height="28" rx="6" fill={accentHex} />
          <path
            d="M84 54h12m-4-4 4 4-4 4"
            stroke="#64748B"
            strokeWidth="1.8"
            strokeLinecap="round"
            strokeLinejoin="round"
            fill="none"
          />
        </svg>
      );
    }
    return (
      <svg viewBox="0 0 180 112" className="h-24 w-full" aria-hidden="true">
        <rect
          x="56"
          y="14"
          width="66"
          height="80"
          rx="7"
          fill="#FFFFFF"
          stroke="#E5E7EB"
          strokeWidth="1.2"
        />
        <rect x="64" y="24" width="50" height="44" rx="5" fill="#DBEAFE" />
        <DownloadCircle cx={116} cy={78} fill={accentHex} />
      </svg>
    );
  }

  // organize / default
  if (stepIndex === 0) {
    return (
      <svg viewBox="0 0 180 112" className="h-24 w-full" aria-hidden="true">
        <rect
          x="56"
          y="14"
          width="66"
          height="80"
          rx="7"
          fill="#FFFFFF"
          stroke="#E5E7EB"
          strokeWidth="1.2"
        />
        <DocBadge x={64} y={22} />
        <path
          d="M64 44h48M64 53h48M64 62h32"
          stroke="#CBD5E1"
          strokeWidth="3"
          strokeLinecap="round"
        />
      </svg>
    );
  }
  if (stepIndex === 1) {
    return (
      <svg viewBox="0 0 180 112" className="h-24 w-full" aria-hidden="true">
        <rect
          x="26"
          y="22"
          width="128"
          height="68"
          rx="10"
          fill="#FFFFFF"
          stroke="#E5E7EB"
          strokeWidth="1.2"
        />
        <rect
          x="36"
          y="33"
          width="32"
          height="44"
          rx="4"
          fill={accentSoft}
          stroke={accentHex}
          strokeWidth="1.5"
        />
        <rect
          x="74"
          y="33"
          width="32"
          height="44"
          rx="4"
          fill="#F8FAFC"
          stroke="#CBD5E1"
        />
        <rect
          x="112"
          y="33"
          width="32"
          height="44"
          rx="4"
          fill="#F8FAFC"
          stroke="#CBD5E1"
        />
        <PointerCursor x={56} y={64} />
      </svg>
    );
  }
  return (
    <svg viewBox="0 0 180 112" className="h-24 w-full" aria-hidden="true">
      <rect
        x="56"
        y="14"
        width="66"
        height="80"
        rx="7"
        fill="#FFFFFF"
        stroke="#E5E7EB"
        strokeWidth="1.2"
      />
      <DocBadge x={64} y={22} />
      <path
        d="M64 44h48M64 53h48M64 62h32"
        stroke="#CBD5E1"
        strokeWidth="3"
        strokeLinecap="round"
      />
      <DownloadCircle cx={116} cy={78} fill={accentHex} />
    </svg>
  );
}

export function ToolVisualWalkthrough({
  toolId,
  category,
  steps,
}: {
  toolId: string;
  category: ToolCategory;
  steps: readonly WalkthroughStep[];
}) {
  const variant = resolveVariant(toolId, category);
  const palette = getAccentPalette(variant, category);

  return (
    <ol className="mt-4 grid gap-4 sm:grid-cols-3">
      {steps.slice(0, 3).map((step, index) => {
        const stepIdx = (index > 2 ? 2 : index) as 0 | 1 | 2;
        return (
          <li
            key={step.title}
            className="flex flex-col overflow-hidden rounded-[20px] border border-black/[0.06] bg-[#F5F5F7] p-4 shadow-[0_12px_30px_-18px_rgba(15,23,42,0.18)]"
          >
            <div className="flex items-center justify-center rounded-[14px] bg-white/85 px-3 py-3 shadow-[0_4px_14px_-8px_rgba(15,23,42,0.12)] ring-1 ring-black/[0.04]">
              <StepVisual
                variant={variant}
                stepIndex={stepIdx}
                accentHex={palette.accentHex}
                accentSoft={palette.accentSoft}
              />
            </div>
            <div className="mt-3.5 flex items-start gap-2.5">
              <span
                className={`mt-0.5 inline-flex size-6 shrink-0 items-center justify-center rounded-full text-xs font-semibold ${palette.pillBg} ${palette.pillText}`}
              >
                {index + 1}
              </span>
              <div className="min-w-0">
                <h3 className="text-[15px] font-semibold tracking-[-0.015em] text-[#1D1D1F]">
                  {step.title}
                </h3>
                <p className="mt-1 text-sm leading-snug text-[#6E6E73]">
                  {step.text}
                </p>
              </div>
            </div>
          </li>
        );
      })}
    </ol>
  );
}
