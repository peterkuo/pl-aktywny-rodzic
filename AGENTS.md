# AGENTS — `pl-aktywny-rodzic`

- Before editing, read `docs/LAW-SPEC.md`, `docs/HANDOFF.md`, and `docs/KNOWLEDGE.md`.
- Single source of truth: `tools/calculator-kit/descriptor.json` (compiled to `calc-descriptor.js` & `calc-kit.js` via `upgrade-fleet.mjs`). Never hand-edit `calc-kit.js` or `calc-descriptor.js`.
- All monetary values use exact Polish grosze (`BigInt`, `moneyDigits: 2`).
- Maintain `privacy.share: "none"`, strict opt-in `localStorage` (`0` writes before opt-in), and `pl-PL` + `en` bilingual parity.
- Never apply `2027-01-01` enacted-future parameters (`4,950 PLN` min wage) to the 2026 rule set.
