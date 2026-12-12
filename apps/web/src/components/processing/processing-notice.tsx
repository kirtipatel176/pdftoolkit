import type { ReactNode } from "react";
import { AlertTriangle, CheckCircle2, CircleAlert, Info } from "lucide-react";
import type { ProcessingErrorInfo } from "@pdftoolkit/types";

const styles = {
  error: { icon: CircleAlert, label: "Error", className: "border-[#FECACA] bg-[#FEF2F2] text-[#B91C1C]" },
  warning: { icon: AlertTriangle, label: "Warning", className: "border-[#FDE68A] bg-[#FFFBEB] text-[#92400E]" },
  info: { icon: Info, label: "Information", className: "border-[#E4E4E7] bg-[#F8F9FA] text-[#3F3F46]" },
  success: { icon: CheckCircle2, label: "Success", className: "border-[#BBF7D0] bg-[#F0FDF4] text-[#15803D]" },
};

export function ProcessingNotice({
  title,
  message,
  severity = "error",
  hint,
  details,
  children,
}: Pick<ProcessingErrorInfo, "title" | "message" | "severity" | "hint" | "details"> & { children?: ReactNode }) {
  const style = styles[severity];
  const Icon = style.icon;
  return (
    <div role={severity === "error" ? "alert" : "status"} className={`min-w-0 rounded-[10px] border p-3.5 sm:p-4 ${style.className}`}>
      <div className="flex items-start gap-2.5">
        <Icon className="mt-0.5 size-5 shrink-0" aria-hidden="true" />
        <div className="min-w-0 flex-1 space-y-1.5 [overflow-wrap:anywhere]">
          <h2 className="text-base leading-snug font-semibold text-current">
            <span className="sr-only">{style.label}: </span>{title}
          </h2>
          <p className="text-sm leading-relaxed text-[#18181B]">{message}</p>
          {details && details.length > 0 && (
            <dl className="space-y-1 py-1 text-[13px] text-[#3F3F46]">
              {details.map(({ label, value }) => (
                <div key={label} className="flex flex-wrap gap-x-2">
                  <dt className="font-medium">{label}</dt>
                  <dd>{value}</dd>
                </div>
              ))}
            </dl>
          )}
          {hint && <p className="text-sm leading-relaxed text-[#3F3F46]">{hint}</p>}
        </div>
      </div>
      {children && <div className="mt-3 flex flex-col gap-2 sm:flex-row sm:flex-wrap">{children}</div>}
    </div>
  );
}
