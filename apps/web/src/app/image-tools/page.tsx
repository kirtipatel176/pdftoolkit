import {
  CategoryPageView,
  getCategoryMetadata,
} from "@/components/tools/category-page-view";

export const metadata = getCategoryMetadata("image-tools");

export default function ImageToolsPage() {
  return <CategoryPageView slug="image-tools" />;
}
