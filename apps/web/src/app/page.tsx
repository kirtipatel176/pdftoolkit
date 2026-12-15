import * as React from "react";
import {
  HOMEPAGE_SEO,
  buildFaqJsonLd,
  buildOrganizationJsonLd,
  buildWebPageJsonLd,
  buildWebsiteJsonLd,
} from "@pdftoolkit/seo";
import { HeroSearch } from "@/components/home/hero-search";
import {
  AboutPlatformSection,
  AllPdfToolsSection,
  HowItWorksSection,
  ImageToolsHomeSection,
  PlatformBenefitsSection,
} from "@/components/home/tool-sections";
import { CompressionPresetsSection } from "@/components/home/compression-presets-section";
import { SecurityPrivacySection } from "@/components/home/security-privacy-section";
import { FAQ_ITEMS, FaqSection } from "@/components/home/faq-section";
import { AdvertisementSlot } from "@/components/ads/advertisement-slot";

export default function HomePage() {
  const jsonLd = [
    buildWebsiteJsonLd(),
    buildOrganizationJsonLd(),
    buildWebPageJsonLd({
      title: HOMEPAGE_SEO.title,
      description: HOMEPAGE_SEO.description,
      path: "/",
    }),
    buildFaqJsonLd(FAQ_ITEMS),
  ];

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
      />

      <HeroSearch heading={HOMEPAGE_SEO.h1} />

      {/* Display Slot 1 of max 2 per public page: Responsive Leaderboard */}
      <div className="container-pdftoolkit py-3">
        <AdvertisementSlot placement="HOME_TOP" />
      </div>

      <AllPdfToolsSection />

      {/* Display Slot 2 of max 2 per public page: Native Banner / 300x250 */}
      <div className="container-pdftoolkit py-3">
        <AdvertisementSlot placement="HOME_CONTENT" />
      </div>

      <ImageToolsHomeSection />

      <CompressionPresetsSection />

      <HowItWorksSection />

      <PlatformBenefitsSection />

      <AboutPlatformSection />

      <SecurityPrivacySection />

      <FaqSection />
    </>
  );
}
