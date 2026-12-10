import { describe, it, expect } from "vitest";
import {
  inferStageIdFromMessage,
  validateAndFilterProcessingEvent,
} from "../../apps/web/src/lib/processing/processing-events";
import { buildProcessingStages } from "../../apps/web/src/lib/processing/processing-state-machine";

describe("Processing event validation and stale job filtering", () => {
  it("accepts valid events for the active jobId", () => {
    const event = validateAndFilterProcessingEvent(
      {
        jobId: "job-123",
        type: "JOB_PROGRESS",
        timestamp: Date.now(),
        percent: 45,
        message: "Combining selected documents...",
      },
      "job-123"
    );
    expect(event).not.toBeNull();
    expect(event?.percent).toBe(45);
  });

  it("ignores stale events from previous jobs", () => {
    const stale = validateAndFilterProcessingEvent(
      {
        jobId: "job-old",
        type: "JOB_PROGRESS",
        timestamp: Date.now(),
        percent: 90,
      },
      "job-current"
    );
    expect(stale).toBeNull();
  });

  it("rejects malformed events", () => {
    const invalid = validateAndFilterProcessingEvent(
      {
        jobId: "job-123",
        type: "UNKNOWN_EVENT",
        timestamp: "bad",
      },
      "job-123"
    );
    expect(invalid).toBeNull();
  });

  it("infers stages and builds accurate stage progression", () => {
    expect(inferStageIdFromMessage("Verifying generated PDF...", 95)).toBe(
      "verification"
    );
    const stages = buildProcessingStages({
      activeStage: "processing",
      outcome: "running",
    });
    expect(stages.find((s) => s.id === "validation")?.status).toBe("completed");
    expect(stages.find((s) => s.id === "processing")?.status).toBe("active");
    expect(stages.find((s) => s.id === "verification")?.status).toBe("pending");
  });
});
