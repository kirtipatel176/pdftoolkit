"use client";

import { create } from "zustand";
import type { ToolCategory, ToolDefinition } from "@pdftoolkit/types";

interface HomeStoreState {
  searchQuery: string;
  selectedCategory: ToolCategory | "all";
  activePresetTab: "pdf" | "image";
  inspectedTool: ToolDefinition | null;
  setSearchQuery: (query: string) => void;
  setSelectedCategory: (category: ToolCategory | "all") => void;
  setActivePresetTab: (tab: "pdf" | "image") => void;
  setInspectedTool: (tool: ToolDefinition | null) => void;
  resetFilters: () => void;
}

export const useHomeStore = create<HomeStoreState>((set) => ({
  searchQuery: "",
  selectedCategory: "all",
  activePresetTab: "pdf",
  inspectedTool: null,
  setSearchQuery: (searchQuery) => set({ searchQuery }),
  setSelectedCategory: (selectedCategory) => set({ selectedCategory }),
  setActivePresetTab: (activePresetTab) => set({ activePresetTab }),
  setInspectedTool: (inspectedTool) => set({ inspectedTool }),
  resetFilters: () => set({ searchQuery: "", selectedCategory: "all" }),
}));
