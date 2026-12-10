export interface PdfEngineCapabilities {
  readonly engineName: string;
  readonly engineVersion: string;
  readonly license: string;
  readonly supportsAes256Encryption: boolean;
  readonly supportsEncryptionRevisions: readonly number[];
  readonly supportsStructuralOptimization: boolean;
  readonly supportsStreamRecompression: boolean;
  readonly supportsObjectStreams: boolean;
  readonly supportsMetadataRemoval: boolean;
  readonly supportsAttachmentRemoval: boolean;
  readonly supportsIntegrityCheck: boolean;
  readonly supportsJsonInspection: boolean;
  readonly supportsBrowserWorker: boolean;
}

export const QPDF_WASM_CAPABILITIES: PdfEngineCapabilities = {
  engineName: "QPDF WebAssembly (@neslinesli93/qpdf-wasm)",
  engineVersion: "12.2.0",
  license: "Apache-2.0 (QPDF) / ISC (WASM wrapper)",
  supportsAes256Encryption: true,
  supportsEncryptionRevisions: [2, 3, 4, 5, 6],
  supportsStructuralOptimization: true,
  supportsStreamRecompression: true,
  supportsObjectStreams: true,
  supportsMetadataRemoval: true,
  supportsAttachmentRemoval: true,
  supportsIntegrityCheck: true,
  supportsJsonInspection: true,
  supportsBrowserWorker: true,
};
