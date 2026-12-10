import {
  CategoryPageView,
  getCategoryMetadata,
} from "@/components/tools/category-page-view";

export const metadata = getCategoryMetadata("convert-pdf");

export default function ConvertPdfPage() {
  return <CategoryPageView slug="convert-pdf" />;
}
