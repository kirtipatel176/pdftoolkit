import type {
  CompressionPresetDefinition,
  CompressionPresetTargetType,
  ToolCategory,
  ToolDefinition,
} from "@pdftoolkit/types";
import { COMPRESSION_PRESETS } from "./presets";
import { TOOL_REGISTRY } from "./tools";

export function getToolById(id: string): ToolDefinition | undefined {
  return TOOL_REGISTRY.find((tool) => tool.id === id);
}

export function getToolsByCategory(
  category: ToolCategory | "all"
): readonly ToolDefinition[] {
  if (category === "all") {
    return TOOL_REGISTRY;
  }
  return TOOL_REGISTRY.filter((tool) => tool.category === category);
}

export function getPopularTools(): readonly ToolDefinition[] {
  return TOOL_REGISTRY.filter((tool) => tool.popular);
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
  return COMPRESSION_PRESETS.filter(
    (preset) => preset.targetType === targetType
  );
}
