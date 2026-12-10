import {
  CategoryPageView,
  getCategoryMetadata,
} from "@/components/tools/category-page-view";

export const metadata = getCategoryMetadata("organize-pdf-tools");

export default function OrganizePdfToolsPage() {
  return <CategoryPageView slug="organize-pdf-tools" />;
}
