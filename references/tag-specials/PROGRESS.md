# Level 2 tag specials — development checkpoint

Updated December 3, 2026 (America/New_York). Branch: dev/level2-tag-specials.
Base main: 645967ee218a576d0cff266cf53c3734e35a04ed.
Chris explicitly approved publication with 'Ok let’s publish' after disclosure of the remaining QA gaps. Publication is authorized; the quality and device-testing gaps below remain open.

## Saved implementation

- 49 fighters, 25 bidirectional partnerships; Diddy alone has two eligible partners.
- Original full connected L1 damage audit is in catalog.json. TAG damage uses 1.5 times the initiator's audited total, including fractional totals.
- 200-point meter; L1 consumes 100; TAG consumes 200. TAG locks, cleanup, CPU decisions, keyboard, touch and controller input, discreet in-match partner choice, and online snapshot/input support are implemented.
- All 25 generated transparent sprite sheets and 400 extracted poses are in dist/assets/tags. Provenance is in art-provenance.json. None has user approval. Preserve these files; do not regenerate indiscriminately.
- tag-renderer.js uses those sheets and existing props/helpers. All 25 cases exist, but cooperative choreography and identity fidelity still require visual review and likely refinement. Do not describe them as professionally finished.
- Opt-in playable preview: append ?tagPreview=1 to the development build's root. It offers all partnerships, either initiator, mirroring, unlimited charge, single recording and batch recording. Normal selection does not expose this panel.
- Recording captures tag tone/noise effects when game audio is enabled, reports actual elapsed versus simulation duration, and releases media tracks after errors. It does not capture every legacy voice/music source.
- Decoded tag sheets are limited to six recently used images; failed loads can retry.

## Verification

- Latest full Node test results: tests.txt (638 passing, including cache lifecycle regression).
- Coverage includes all 49 L1 damage baselines, both initiators of all 25 pairs, exact damage at multiple simulation frame rates, meter requirements, locks, cleanup, network serialization, controller input, and existing gameplay tests.
- Renderer tests check frame/prop existence and balanced draw state. They are not visual approval or pixel-quality tests.
- Host/guest serialization tests are not a real two-device online playtest.
- No physical-controller or real mobile performance certification has been completed.

## Recording and visual-review recovery

The executor and browser session reset between work sessions. The prior saved GitHub checkpoint was restored without regenerating art. Earlier temporary video captures and comparison sheets were not persisted to the branch and are unavailable in this checkout. Do not claim all 25 videos were delivered.

The old local browser preview could not be acquired in the current session: the browser security policy denied access. Do not work around that denial with alternate browser-control APIs. A future permitted preview session is needed for rendered verification. No publication was attempted.

Previous partial capture observations (not a current reproducible benchmark): the 4.4-second simulation took roughly 6–10 seconds during browser recording. Investigate recording overhead and gameplay frame timing separately. Do not retime exports to conceal slow gameplay.

## Remaining work

1. Visually compare all 49 original identities with every new pose; check faces, clothing, accessories, transparency, scale, ground alignment and facing.
2. Refine distinct actor choreography and target reactions for each pair. Current renderer shares pose timing; several actions need stronger physical interaction (especially grab/toss and coupe exit).
3. Render and persist all 25 individual animations; inspect complete sequences and both initiators/mirror directions. Deliver a playable review and downloadable animations.
4. Perform actual online host/join, local two-controller and mobile performance checks. Check asset loading on the guest before the first TAG.
5. Present previews and accurate testing limits to Chris; wait for explicit approval before any live change.

One-off tools/integrate-tag-combat.py and integrate-tag-ui.py are recovery patch scripts, not idempotent build steps. Do not rerun against this integrated checkout.

## Startup hotfix

User reported a freeze after publication. Reproduced a persistent 'Get ready' with the clock at 90 on the live root page. The countdown was gated by tagLoading, with no deadline and no release on failure. The countdown now proceeds independently; the authoritative combat gate prevents TAG activation/spending until its artwork is ready (including CPU/controller paths). Tag fetch/decode now has a 15-second deadline and cleans up failed pending loads for retry. Versioned entry/import URLs invalidate stale modules. Added stalled-load countdown, decode timeout/retry, and no-art/no-meter-spend regressions. Full suite: 641 passing. Live verification follows deployment.

## Artwork recovery and single Special control (December 4)

Recovered three truncated WebP uploads (Royal Swarm, Chaos Cloud, Golden Cloud) from original PNGs with matching source hashes. All 25 WebPs now fully decode. Added SHA-256/RIFF-size regression checks and byte-verified upload procedure. No art regeneration. Versioned image URLs invalidate cached broken files. Browser diagnostic: tag-art-check.html checks every pair in both directions.

At Chris's request, removed the extra TAG button and RT+Y gesture. Special (touch, L, or Y/triangle) uses Level 1 at 100–199 and Level 2 at 200. Authoritative combat selects the level for local, CPU and online inputs. At 200, unavailable tag art preserves both bars rather than silently firing L1. Diddy's discreet partner selector remains. Added input routing coverage for all 50 initiator/partnership combinations.
