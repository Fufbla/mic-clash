# Level 2 tag specials — development checkpoint

Base: 645967ee218a576d0cff266cf53c3734e35a04ed. Branch: dev/level2-tag-specials.
Do not merge or deploy without Chris’s approval. No completed tag previews yet.

## Verified
- Current roster has 49 fighters; catalog maps all 25 official bidirectional partnerships. Diddy alone has two.
- Inspected original atlas entries, transformations, helpers, vehicles, props, and Diddy’s separately loaded sprites.
- Full L1 damage audited by running every existing special against a stationary target and recording its hit calls; totals are in catalog.json. This measures full connected damage, not guaranteed damage in normal play.
- Existing combat has 100 meter cap, L1 wipes all meter, and host-authoritative online snapshots.

## Required work remaining
- Implement and test 200 meter, 100-cost L1, 200-cost TAG, partner selection, CPU, mobile, controller and online input.
- Author and inspect new partner-specific poses using current original sprites as direct references. No approved tag assets exist in this branch yet.
- Implement 25 distinct cooperative timelines with original props and helpers.
- Create playable preview and 25 rendered animations; test both initiators, gameplay regression, network serialization and mobile performance.
- Present completed previews and honest test results for approval.
