import {
  CategoryPageView,
  getCategoryMetadata,
} from "@/components/tools/category-page-view";

export const metadata = getCategoryMetadata("compression-tools");

export default function CompressionToolsPage() {
  return <CategoryPageView slug="compression-tools" />;
}
