import {
  CategoryPageView,
  getCategoryMetadata,
} from "@/components/tools/category-page-view";

export const metadata = getCategoryMetadata("tools");

export default function AllToolsPage() {
  return <CategoryPageView slug="tools" />;
}
