import {
  CategoryPageView,
  getCategoryMetadata,
} from "@/components/tools/category-page-view";

export const metadata = getCategoryMetadata("application-tools");

export default function ApplicationToolsPage() {
  return <CategoryPageView slug="application-tools" />;
}
