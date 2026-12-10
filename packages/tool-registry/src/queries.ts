import { RELEASE_CONFIG } from "@pdftoolkit/config";
import type {
  CompressionPresetDefinition,
  CompressionPresetTargetType,
  ToolCategory,
  ToolDefinition,
} from "@pdftoolkit/types";
import { COMPRESSION_PRESETS } from "./presets";
import { TOOL_REGISTRY } from "./tools";

export function isToolEnabledForRelease(tool: ToolDefinition): boolean {
  if (tool.status !== "available") return false;
  if (tool.verificationStatus === "failed" || tool.verificationStatus === "pending") {
    return false;
  }
  if (tool.releaseEnabled === false) return false;
  if (tool.category === "pdf") return RELEASE_CONFIG.ENABLE_PDF_TOOLS;
  if (tool.category === "image") return RELEASE_CONFIG.ENABLE_IMAGE_TOOLS;
  if (tool.category === "application") {
    return RELEASE_CONFIG.ENABLE_APPLICATION_TOOLS;
  }
  return false;
}

export function getEnabledTools(): readonly ToolDefinition[] {
  return TOOL_REGISTRY.filter(isToolEnabledForRelease);
}

export function getToolById(id: string): ToolDefinition | undefined {
  return TOOL_REGISTRY.find((tool) => tool.id === id);
}

export function getEnabledToolById(id: string): ToolDefinition | undefined {
  const tool = getToolById(id);
  return tool && isToolEnabledForRelease(tool) ? tool : undefined;
}

export function getToolsByCategory(
  category: ToolCategory | "all"
): readonly ToolDefinition[] {
  const enabled = getEnabledTools();
  if (category === "all") {
    return enabled;
  }
  return enabled.filter((tool) => tool.category === category);
}

export function getPopularTools(): readonly ToolDefinition[] {
  return getEnabledTools().filter((tool) => tool.popular);
}

export function searchTools(
  query: string,
  category: ToolCategory | "all" = "all"
): readonly ToolDefinition[] {
  const pool = getToolsByCategory(category);
  const normalized = query.trim().toLowerCase();
  if (!normalized) {
    return pool;
  }

  return pool.filter((tool) => {
    const haystack = [
      tool.name,
      tool.description,
      tool.category,
      tool.accentCategory,
      ...tool.keywords,
      ...tool.inputFormats,
      ...tool.outputFormats,
    ]
      .join(" ")
      .toLowerCase();
    return haystack.includes(normalized);
  });
}

export function getCompressionPresetsByType(
  targetType: CompressionPresetTargetType
): readonly CompressionPresetDefinition[] {
  if (targetType === "image" && !RELEASE_CONFIG.ENABLE_IMAGE_TOOLS) {
    return [];
  }
  return COMPRESSION_PRESETS.filter(
    (preset) => preset.targetType === targetType
  );
}
