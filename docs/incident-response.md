# PDFToolkit — Incident Response Plan

## Scope
Covers `pdftoolkit.in`, `tools.pdftoolkit.in`, and future `api.pdftoolkit.in` / `compute.pdftoolkit.in` services.

## Response Phases
1. **Detection & Triage**: Monitor error spikes, worker crash reports, or abuse reports sent to `security@pdftoolkit.in`.
2. **Containment**:
   - Trigger emergency advertisement disable switch (`DOWNLOAD_AD_CONFIG.emergencyDisable = true`) if an ad provider serves malicious creatives.
   - Disable affected tool route or worker via configuration if a parser vulnerability is discovered.
3. **Eradication & Recovery**: Patch vulnerable parser/dependency, regenerate lockfile, re-run `pnpm test`, `pnpm audit`, and `gitleaks`.
4. **Post-Incident Review**: Update `docs/risk-register.md` and add regression fixtures to `tests/security/`.
