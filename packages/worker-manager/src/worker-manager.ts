export interface ManagedWorkerHandle {
  jobId: string;
  cancel: () => void;
}

export class WorkerManager {
  private activeJobs = new Map<
    string,
    { worker: Worker | null; timer: ReturnType<typeof setTimeout> | null }
  >();
  private readonly maxConcurrentJobs: number;

  constructor(maxConcurrentJobs = 1) {
    this.maxConcurrentJobs = maxConcurrentJobs;
  }

  getActiveJobCount(): number {
    return this.activeJobs.size;
  }

  hasActiveJob(jobId: string): boolean {
    return this.activeJobs.has(jobId);
  }

  registerJob(
    jobId: string,
    worker: Worker | null,
    timeoutMs: number,
    onTimeout: () => void
  ): boolean {
    if (
      this.activeJobs.has(jobId) ||
      this.activeJobs.size >= this.maxConcurrentJobs
    ) {
      return false;
    }

    const timer = setTimeout(() => {
      this.terminateJob(jobId);
      onTimeout();
    }, timeoutMs);

    this.activeJobs.set(jobId, { worker, timer });
    return true;
  }

  terminateJob(jobId: string): void {
    const entry = this.activeJobs.get(jobId);
    if (!entry) return;
    if (entry.timer) clearTimeout(entry.timer);
    if (entry.worker) {
      entry.worker.terminate();
    }
    this.activeJobs.delete(jobId);
  }

  terminateAll(): void {
    for (const jobId of [...this.activeJobs.keys()]) {
      this.terminateJob(jobId);
    }
  }
}

export class PDFAdvancedWorkerManager {
  private readonly manager: WorkerManager;

  constructor(maxConcurrentJobs = 1) {
    this.manager = new WorkerManager(maxConcurrentJobs);
  }

  getActiveJobCount(): number {
    return this.manager.getActiveJobCount();
  }

  registerWorkerJob(
    jobId: string,
    worker: Worker | null,
    timeoutMs: number,
    onTimeout: () => void
  ): boolean {
    return this.manager.registerJob(jobId, worker, timeoutMs, onTimeout);
  }

  releaseJob(jobId: string): void {
    this.manager.terminateJob(jobId);
  }

  terminateAll(): void {
    this.manager.terminateAll();
  }
}
