import * as React from "react";
import {
  buildFaqJsonLd,
  buildOrganizationJsonLd,
  buildWebsiteJsonLd,
} from "@pdftoolkit/seo";
import { HeroSearch } from "@/components/home/hero-search";
import {
  ApplicationToolsSection,
  ImageToolsSection,
  PdfToolsSection,
  PopularToolsSection,
} from "@/components/home/tool-sections";
import { CompressionPresetsSection } from "@/components/home/compression-presets-section";
import { SecurityPrivacySection } from "@/components/home/security-privacy-section";
import { FAQ_ITEMS, FaqSection } from "@/components/home/faq-section";
import { AdvertisementSlot } from "@/components/ads/advertisement-slot";
import { ToolStatusDialog } from "@/components/tools/tool-status-dialog";

export default function HomePage() {
  const jsonLd = [
    buildWebsiteJsonLd(),
    buildOrganizationJsonLd(),
    buildFaqJsonLd(FAQ_ITEMS),
  ];

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
      />

      <HeroSearch />

      <PopularToolsSection />

      {/* Display Slot 1 of max 2 per public page */}
      <div className="container-pdftoolkit py-4">
        <AdvertisementSlot placement="HOME_CONTENT" />
      </div>

      <PdfToolsSection />

      <ImageToolsSection />

      <CompressionPresetsSection />

      <ApplicationToolsSection />

      <SecurityPrivacySection />

      {/* Display Slot 2 of max 2 per public page */}
      <div className="container-pdftoolkit py-4">
        <AdvertisementSlot placement="HOME_BOTTOM" />
      </div>

      <FaqSection />

      <ToolStatusDialog />
    </>
  );
}
