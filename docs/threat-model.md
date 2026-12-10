# PDFToolkit — Threat Model

## Assets & Trust Boundaries
- **Public Origin (`https://pdftoolkit.in`)**: SEO pages, navigation, eligible display ads. Untrusted third-party ad scripts run here in future phases, isolated from document data.
- **Secure Workspace (`https://tools.pdftoolkit.in`)**: File selection, validation, password entry, processing, and downloads. Zero third-party ad scripts.
- **Future API (`https://api.pdftoolkit.in`)**: Anonymous sessions, Turnstile, private upload/download tokens.

## Key Threats & Mitigations
1. **Polyglot / Spoofed Uploads (EXE/SVG/HTML disguised as PDF/PNG)**: Mitigated by binary signature validation (`SignatureValidator`) and explicit rejection of dangerous text/binary headers.
2. **PDF Resource Exhaustion / Decompression Bombs**: Mitigated by bounded object count (`50,000`), nesting depth (`50`), stream `/Length` (`32 MB` / `128 MB`), and worker timeouts (`WorkerManager`).
3. **Active Content / Embedded Scripts in PDF**: Mitigated by `PDFActiveContentInspector` blocking `/JavaScript`, `/JS`, `/OpenAction`, `/AA`, `/Launch`, `/EmbeddedFile`, `/SubmitForm`, `/ImportData`.
4. **Image Allocation Bombs**: Mitigated by `ImageValidationEngine` parsing header dimensions (`<= 8000px`, `<= 20 MP`) prior to canvas allocation.
5. **Ad Script Data Leakage**: Mitigated by origin separation, zero file/password/filename props passed to ad controllers, and strict `postMessage` origin/transaction validation contracts.
