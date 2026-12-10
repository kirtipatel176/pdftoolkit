export type AnalyticsEventName =
  | "tool_selected"
  | "tool_search"
  | "category_selected"
  | "processing_started"
  | "processing_completed"
  | "processing_failed"
  | "processing_cancelled"
  | "output_verified"
  | "download_requested"
  | "ad_slot_requested"
  | "ad_script_loaded"
  | "ad_error"
  | "ad_eligibility_checked"
  | "ad_slot_loaded"
  | "ad_slot_failed"
  | "video_ad_started"
  | "video_ad_completed"
  | "video_ad_dismissed"
  | "video_ad_failed"
  | "ad_unavailable"
  | "download_unlocked"
  | "manual_download_clicked"
  | "download_initiated"
  | "download_completed"
  | "download_failed"
  | "download_fallback";

export interface AnalyticsEventPayload {
  event: AnalyticsEventName;
  toolId?: string;
  category?: string;
  placement?: string;
  searchQueryLength?: number;
  resultCount?: number;
  durationMs?: number;
  errorCode?: string;
}
