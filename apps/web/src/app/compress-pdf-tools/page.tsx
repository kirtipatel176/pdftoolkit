import {
  CategoryPageView,
  getCategoryMetadata,
} from "@/components/tools/category-page-view";

export const metadata = getCategoryMetadata("compress-pdf-tools");

export default function CompressPdfToolsPage() {
  return <CategoryPageView slug="compress-pdf-tools" />;
}
