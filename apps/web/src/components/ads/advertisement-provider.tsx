"use client";

import * as React from "react";
import { usePathname } from "next/navigation";
import type { AdPlacementId, AdRegionCode, ConsentDecisionStatus } from "@pdftoolkit/types";
import { useAdConsent } from "@/hooks/use-ad-consent";
import { AdPageSlotCoordinator } from "@/lib/ads/ad-lifecycle-manager";
import { isLiveAdsterraActive } from "@/lib/ads/adsterra-provider";
import { AdsterraSocialBar } from "./adsterra-social-bar";
import { AdsterraPopunder } from "./adsterra-popunder";
import { AdvertisementConsentBanner } from "./advertisement-consent";

interface AdvertisementContextValue {
  consentGranted: boolean;
  analyticsConsentGranted: boolean;
  consentAnswered: boolean;
  decisionStatus: ConsentDecisionStatus;
  region: AdRegionCode;
  consentPromptOpen: boolean;
  openConsentPrompt: () => void;
  closeConsentPrompt: () => void;
  acceptAll: () => void;
  rejectOptional: () => void;
  savePreferences: (prefs: { advertising: boolean; analytics: boolean }) => void;
  withdrawConsent: () => void;
  grantConsent: () => void;
  declineConsent: () => void;
  claimDisplaySlot: (placement: AdPlacementId) => boolean;
  releaseDisplaySlot: (placement: AdPlacementId) => void;
  claimContainerId: (containerId: string) => boolean;
  releaseContainerId: (containerId: string) => void;
}

const defaultCoordinator = new AdPageSlotCoordinator();

const AdvertisementContext = React.createContext<AdvertisementContextValue>({
  consentGranted: false,
  analyticsConsentGranted: false,
  consentAnswered: false,
  decisionStatus: "pending",
  region: "GLOBAL",
  consentPromptOpen: false,
  openConsentPrompt: () => {},
  closeConsentPrompt: () => {},
  acceptAll: () => {},
  rejectOptional: () => {},
  savePreferences: () => {},
  withdrawConsent: () => {},
  grantConsent: () => {},
  declineConsent: () => {},
  claimDisplaySlot: (p) => defaultCoordinator.claimSlot(p),
  releaseDisplaySlot: (p) => defaultCoordinator.releaseSlot(p),
  claimContainerId: (id) => defaultCoordinator.claimContainerId(id),
  releaseContainerId: (id) => defaultCoordinator.releaseContainerId(id),
});

export function useAdvertisementContext() {
  return React.useContext(AdvertisementContext);
}

export function AdvertisementProvider({
  children,
}: {
  children: React.ReactNode;
}) {
  const pathname = usePathname();
  const consent = useAdConsent();
  const [coordinator] = React.useState(() => new AdPageSlotCoordinator());
  const [consentPromptOpen, setConsentPromptOpen] = React.useState(false);

  const openConsentPrompt = React.useCallback(() => {
    setConsentPromptOpen(true);
  }, []);

  const closeConsentPrompt = React.useCallback(() => {
    setConsentPromptOpen(false);
  }, []);

  const claimDisplaySlot = React.useCallback(
    (placement: AdPlacementId) => coordinator.claimSlot(placement),
    [coordinator]
  );

  const releaseDisplaySlot = React.useCallback(
    (placement: AdPlacementId) => {
      coordinator.releaseSlot(placement);
    },
    [coordinator]
  );

  const claimContainerId = React.useCallback(
    (containerId: string) => coordinator.claimContainerId(containerId),
    [coordinator]
  );

  const releaseContainerId = React.useCallback(
    (containerId: string) => {
      coordinator.releaseContainerId(containerId);
    },
    [coordinator]
  );

  const value = React.useMemo<AdvertisementContextValue>(
    () => ({
      ...consent,
      consentPromptOpen,
      openConsentPrompt,
      closeConsentPrompt,
      claimDisplaySlot,
      releaseDisplaySlot,
      claimContainerId,
      releaseContainerId,
    }),
    [
      consent,
      consentPromptOpen,
      openConsentPrompt,
      closeConsentPrompt,
      claimDisplaySlot,
      releaseDisplaySlot,
      claimContainerId,
      releaseContainerId,
    ]
  );

  const liveActive = isLiveAdsterraActive({
    pathname,
    consentGranted: consent.consentGranted,
  });

  return (
    <AdvertisementContext.Provider value={value}>
      {children}
      <AdsterraSocialBar active={liveActive} />
      <AdsterraPopunder active={liveActive} />
      <AdvertisementConsentBanner />
    </AdvertisementContext.Provider>
  );
}
