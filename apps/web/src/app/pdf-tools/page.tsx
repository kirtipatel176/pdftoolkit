import {
  CategoryPageView,
  getCategoryMetadata,
} from "@/components/tools/category-page-view";

export const metadata = getCategoryMetadata("pdf-tools");

export default function PdfToolsPage() {
  return <CategoryPageView slug="pdf-tools" />;
}
