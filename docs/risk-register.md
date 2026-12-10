# PDFToolkit — Security Risk Register

| ID | Risk | Severity | Current Mitigation (Phase 3) | Residual Gap / Future Action |
|---|---|---|---|---|
| R-01 | Malicious PDF with active JS/Launch actions | High | `PDFActiveContentInspector` rejects `/JavaScript`, `/JS`, `/Launch`, `/OpenAction`, `/AA`, `/EmbeddedFile` | Full object-stream decompression inspection via WASM/qpdf in Phase 4+ |
| R-02 | Decompression / object-count DoS | High | `PDFStructureValidator` & `PDFResourceLimitManager` enforce bounds | Browser Web Workers are not a full OS sandbox; route heavy jobs to isolated compute |
| R-03 | Password brute-forcing or credential leakage | Medium | 5-attempt / 60s cooldown (`PasswordAttemptManager`); passwords never logged or stored | Connect to validated `qpdf` engine in Phase 4+ |
| R-04 | Digital signature invalidation | Medium | `DigitalSignatureWarning` alerts users before modifying signed PDFs | None (inherent to PDF modification) |
| R-05 | Zero-day malware inside valid document | High | Strict structural & active-content rejection | Future ClamAV/YARA scanning on `compute.pdftoolkit.in` (never claim 100% malware detection) |
