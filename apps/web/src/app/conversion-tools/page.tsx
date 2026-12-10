import {
  CategoryPageView,
  getCategoryMetadata,
} from "@/components/tools/category-page-view";

export const metadata = getCategoryMetadata("conversion-tools");

export default function ConversionToolsPage() {
  return <CategoryPageView slug="conversion-tools" />;
}
