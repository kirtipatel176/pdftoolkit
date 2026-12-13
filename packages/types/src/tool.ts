export type ToolCategory = "pdf" | "image" | "application";

export type ToolBadgeCategory =
  | "pdf"
  | "image"
  | "compression"
  | "conversion"
  | "security"
  | "application";

export type ToolImplementationStatus =
  | "planned"
  | "development"
  | "beta"
  | "available"
  | "disabled";

export type ToolVerificationStatus = "verified" | "pending" | "failed";

export type ProcessingStrategy =
  | "browser-only"
  | "browser-preferred"
  | "hybrid"
  | "server-required";

export type ImageToolGroup = "optimize" | "convert" | "edit" | "advanced";

export type SupportedFormat =
  | "pdf"
  | "jpg"
  | "jpeg"
  | "png"
  | "webp"
  | "heic"
  | "heif"
  | "bmp"
  | "gif"
  | "tiff"
  | "avif"
  | "svg"
  | "txt"
  | "zip";

export interface ToolFileLimits {
  /** Maximum individual file size in decimal bytes (1 MB = 1,000,000 bytes). */
  maxFileSizeBytes: number;
  /** Maximum batch size in decimal bytes. */
  maxBatchSizeBytes: number;
  /** Maximum files allowed in a single batch. */
  maxFiles: number;
  /** Maximum PDF pages per file, when applicable. */
  maxPagesPerFile?: number;
  /** Maximum image megapixels, when applicable. */
  maxMegapixels?: number;
}

export interface ToolDefinition {
  id: string;
  name: string;
  slug: string;
  category: ToolCategory;
  accentCategory: ToolBadgeCategory;
  imageGroup?: ImageToolGroup;
  description: string;
  icon: string;
  keywords: readonly string[];
  inputFormats: readonly SupportedFormat[];
  outputFormats: readonly SupportedFormat[];
  limits: ToolFileLimits;
  processingStrategy: ProcessingStrategy;
  adEligible: boolean;
  popular?: boolean;
  seoTitle: string;
  seoDescription: string;
  relatedTools: readonly string[];
  status: ToolImplementationStatus;
  verificationStatus?: ToolVerificationStatus;
  releaseEnabled?: boolean;
  publicRoute?: string;
  workspaceRoute?: string;
}

export type SearchIntent = "transactional" | "informational" | "navigational";

export interface ToolFaqItem {
  question: string;
  answer: string;
}

export interface ToolSeoRegistryEntry {
  toolId: string;
  slug: string;
  seoTitle: string;
  metaDescription: string;
  h1: string;
  primaryKeyword: string;
  secondaryKeywords: readonly string[];
  longTailKeywords: readonly string[];
  searchIntent: SearchIntent;
  canonicalUrl: string;
  ogTitle: string;
  ogDescription: string;
  ogImage: string;
  faqs: readonly ToolFaqItem[];
  relatedTools: readonly string[];
  implementationStatus: ToolImplementationStatus;
  verificationStatus: ToolVerificationStatus;
  indexingEligibility: boolean;
  lastModified: string;
}

export type CompressionPresetTargetType = "pdf" | "image";

export interface CompressionPresetDefinition {
  id: string;
  slug: string;
  targetType: CompressionPresetTargetType;
  targetSizeBytes: number;
  label: string;
  title: string;
  description: string;
  seoTitle: string;
  seoDescription: string;
  relatedToolId: string;
  status: ToolImplementationStatus;
}
