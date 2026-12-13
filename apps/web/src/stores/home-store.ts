"use client";

import { create } from "zustand";
import type { ToolDefinition } from "@pdftoolkit/types";

export type PdfNavFilter =
  | "all"
  | "organize"
  | "compress"
  | "convert"
  | "security"
  | "image";

interface HomeStoreState {
  searchQuery: string;
  selectedCategory: PdfNavFilter;
  inspectedTool: ToolDefinition | null;
  setSearchQuery: (query: string) => void;
  setSelectedCategory: (category: PdfNavFilter) => void;
  setInspectedTool: (tool: ToolDefinition | null) => void;
  resetFilters: () => void;
}

export const useHomeStore = create<HomeStoreState>((set) => ({
  searchQuery: "",
  selectedCategory: "all",
  inspectedTool: null,
  setSearchQuery: (searchQuery) => set({ searchQuery }),
  setSelectedCategory: (selectedCategory) => set({ selectedCategory }),
  setInspectedTool: (inspectedTool) => set({ inspectedTool }),
  resetFilters: () => set({ searchQuery: "", selectedCategory: "all" }),
}));
