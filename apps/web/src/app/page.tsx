import * as React from "react";
import {
  buildFaqJsonLd,
  buildOrganizationJsonLd,
  buildWebsiteJsonLd,
} from "@pdftoolkit/seo";
import { HeroSearch } from "@/components/home/hero-search";
import {
  HowItWorksSection,
  PlatformBenefitsSection,
  PopularToolsSection,
  RemainingPdfToolsSection,
} from "@/components/home/tool-sections";
import { CompressionPresetsSection } from "@/components/home/compression-presets-section";
import { SecurityPrivacySection } from "@/components/home/security-privacy-section";
import { FAQ_ITEMS, FaqSection } from "@/components/home/faq-section";
import { AdvertisementSlot } from "@/components/ads/advertisement-slot";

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

      {/* Display Slot 1 of max 2 per public page */}
      <div className="container-pdftoolkit py-3">
        <AdvertisementSlot placement="HOME_TOP" />
      </div>

      <PopularToolsSection />

      <RemainingPdfToolsSection />

      <CompressionPresetsSection />

      {/* Display Slot 2 of max 2 per public page */}
      <div className="container-pdftoolkit py-3">
        <AdvertisementSlot placement="HOME_CONTENT" />
      </div>

      <HowItWorksSection />

      <PlatformBenefitsSection />

      <SecurityPrivacySection />

      <FaqSection />
    </>
  );
}
