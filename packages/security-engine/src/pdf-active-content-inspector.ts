import type {
  ActiveContentFinding,
  PDFActiveContentReport,
} from "@pdftoolkit/types";
import { stripPdfStreamData } from "@pdftoolkit/validation-engine";

const INSPECTED_TOKENS: readonly {
  token: string;
  severity: "info" | "warning" | "reject";
  description: string;
}[] = [
  {
    token: "/JavaScript",
    severity: "reject",
    description: "Embedded PDF JavaScript action detected and blocked.",
  },
  {
    token: "/JS",
    severity: "reject",
    description: "Embedded PDF /JS script entry detected and blocked.",
  },
  {
    token: "/Launch",
    severity: "reject",
    description: "External application launch action (/Launch) is disallowed.",
  },
  {
    token: "/OpenAction",
    severity: "reject",
    description: "Automatic document open action (/OpenAction) is disallowed.",
  },
  {
    token: "/AA",
    severity: "reject",
    description: "Additional automatic trigger action (/AA) is disallowed.",
  },
  {
    token: "/EmbeddedFile",
    severity: "reject",
    description: "Embedded file attachment (/EmbeddedFile) is not permitted.",
  },
  {
    token: "/RichMedia",
    severity: "reject",
    description: "RichMedia active content (/RichMedia) is not supported.",
  },
  {
    token: "/SubmitForm",
    severity: "reject",
    description: "External form submission (/SubmitForm) is disallowed.",
  },
  {
    token: "/ImportData",
    severity: "reject",
    description: "External data import (/ImportData) is disallowed.",
  },
  {
    token: "/XFA",
    severity: "warning",
    description: "XFA dynamic form structure detected; may not be preserved.",
  },
  {
    token: "/AcroForm",
    severity: "info",
    description: "Interactive PDF form fields detected.",
  },
  {
    token: "/URI",
    severity: "info",
    description: "Hyperlink (/URI) detected; automatic network requests are disabled.",
  },
  {
    token: "/Encrypt",
    severity: "info",
    description: "PDF encryption dictionary present.",
  },
  {
    token: "/Sig",
    severity: "warning",
    description:
      "Digital signature detected; modifying this PDF may invalidate the signature.",
  },
];

/**
 * Context-aware PDF active content inspector.
 * Note: Does not claim complete malware detection.
 */
export class PDFActiveContentInspector {
  static inspect(bytes: Uint8Array): PDFActiveContentReport {
    const text = stripPdfStreamData(bytes);
    const findings: ActiveContentFinding[] = [];
    const rejectedReasons: string[] = [];
    const warnings: string[] = [];

    for (const rule of INSPECTED_TOKENS) {
      // Match PDF name token boundary (e.g. /JS followed by whitespace, /, <, [, or ()
      const escaped = rule.token.replace("/", "\\/");
      const regex = new RegExp(`${escaped}(?=[\\s/<\\[\\(]|$)`);
      if (regex.test(text)) {
        findings.push({
          token: rule.token,
          severity: rule.severity,
          description: rule.description,
        });
        if (rule.severity === "reject") {
          rejectedReasons.push(rule.description);
        } else if (rule.severity === "warning") {
          warnings.push(rule.description);
        }
      }
    }

    const hasToken = (t: string) => findings.some((f) => f.token === t);

    return {
      safeToProcess: rejectedReasons.length === 0,
      findings,
      hasJavaScript: hasToken("/JavaScript") || hasToken("/JS"),
      hasAutomaticActions:
        hasToken("/OpenAction") || hasToken("/AA") || hasToken("/Launch"),
      hasEmbeddedFiles: hasToken("/EmbeddedFile"),
      hasForms: hasToken("/AcroForm") || hasToken("/XFA"),
      hasDigitalSignatures: hasToken("/Sig"),
      hasExternalUris: hasToken("/URI"),
      rejectedReasons,
      warnings,
    };
  }
}
