import {
  CategoryPageView,
  getCategoryMetadata,
} from "@/components/tools/category-page-view";

export const metadata = getCategoryMetadata("pdf-security");

export default function PdfSecurityPage() {
  return <CategoryPageView slug="pdf-security" />;
}
