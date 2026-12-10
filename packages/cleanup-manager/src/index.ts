export class TemporaryResourceManager {
  private objectUrls = new Set<string>();
  private buffers = new Set<ArrayBuffer>();

  registerObjectUrl(url: string): void {
    if (url.startsWith("blob:")) {
      this.objectUrls.add(url);
    }
  }

  registerBuffer(buf: ArrayBuffer): void {
    this.buffers.add(buf);
  }

  revokeObjectUrl(url: string): void {
    if (this.objectUrls.has(url)) {
      if (
        typeof URL !== "undefined" &&
        typeof URL.revokeObjectURL === "function"
      ) {
        URL.revokeObjectURL(url);
      }
      this.objectUrls.delete(url);
    }
  }

  cleanupAll(): { revokedUrls: number; releasedBuffers: number } {
    const revokedUrls = this.objectUrls.size;
    const releasedBuffers = this.buffers.size;

    for (const url of this.objectUrls) {
      if (
        typeof URL !== "undefined" &&
        typeof URL.revokeObjectURL === "function"
      ) {
        URL.revokeObjectURL(url);
      }
    }
    this.objectUrls.clear();
    this.buffers.clear();

    return { revokedUrls, releasedBuffers };
  }
}
