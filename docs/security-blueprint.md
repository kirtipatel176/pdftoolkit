# PDFToolkit — Security Blueprint (Phase 3)

## Implemented Controls (Phase 3)
- **Centralized Validation Pipeline** (`@pdftoolkit/validation-engine` + `@pdftoolkit/security-engine`):
  - Binary magic-byte signature validation (`%PDF-`, JPEG `FF D8 FF`, PNG `89 50 4E 47`, WebP `RIFF....WEBP`, HEIC `ftypheic`/`heix`/`mif1`/`msf1`).
  - Explicit rejection of empty files, PE/ELF/Mach-O executables, ZIP/RAR/7z/GZIP archives, and SVG/HTML/XML payloads.
  - Bounded PDF structural inspection (`%PDF-` header, `%%EOF`, `xref`/`/XRef`, `trailer`, `/Root` catalog, object count `<= 50,000`, nesting depth `<= 50`, stream `/Length` `<= 32 MB` single / `<= 128 MB` total).
  - Context-aware PDF active content inspection (`/JavaScript`, `/JS`, `/OpenAction`, `/AA`, `/Launch`, `/EmbeddedFile`, `/RichMedia`, `/SubmitForm`, `/ImportData` rejected; `/Sig` and `/XFA` flagged with warnings).
  - Image header dimension validation (`<= 8000x8000px`, `<= 20 MP`, animated PNG/WebP rejection) before canvas allocation.
  - Encryption detection (`/Encrypt` + `/Filter /Standard` vs unsupported DRM/certificate filters) and 5-attempt / 60s cooldown password attempt manager.
  - Filename sanitization (`FilenameSanitizer`, 150-char cap, path traversal & OS reserved name protection).
  - Worker timeout/concurrency manager (`WorkerManager`) and temporary resource cleanup (`TemporaryResourceManager`).
  - Deployment-ready HTTP security headers (`PUBLIC_SECURITY_HEADERS`, `WORKSPACE_SECURITY_HEADERS`).

## Planned Controls (Future Phases)
- Full `qpdf` / WASM PDF decryption and re-serialization on isolated compute.
- Server-side ClamAV / YARA scanning on `compute.pdftoolkit.in`.
- Cloudflare Workers Hono API, Turnstile verification, and distributed rate limiting.
- Note: PDFToolkit does **not** claim ISO 27001, SOC 2, or guaranteed malware detection.
