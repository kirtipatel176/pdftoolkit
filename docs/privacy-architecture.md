# PDFToolkit — Privacy & Data Lifecycle Architecture

## Core Privacy Commitments
- **No User Accounts / No Traditional Database**: PDFToolkit operates without registration, user profiles, or persistent document databases.
- **Browser-First Processing**: Files selected in the workspace are held in browser memory (`File` / `ArrayBuffer` / `Uint8Array`) only.
- **No Sensitive Browser Persistence**: Document contents, filenames, and PDF passwords are never written to `localStorage` or `sessionStorage`.
- **Automatic Cleanup**: `TemporaryResourceManager` revokes `blob:` object URLs and clears `ArrayBuffer` references on job completion, cancellation, or workspace unmount.
- **Advertisement Isolation**: Third-party ad scripts are never loaded inside the secure workspace and never receive filenames, passwords, file bytes, or private download tokens.
