# TODO

## Phase 1: Fix exercise images mapping
- [ ] Inspect current exercise seed data (lumafit-backend/seed/exercises.js) to identify mismatched/duplicated images.
- [x] Identify the exercises with wrong/overlapped images (e.g., Box Jump Overs).
- [x] Update the `image` fields for affected exercises with more suitable, unique image URLs (at least Box Jumps + Box Jump Overs fix).
- [x] Ensure no broken URLs (fix malformed image URLs) and keep consistent query params (Box Jumps/Box Jump Overs images updated).



## Phase 2: Validate build/runtime
- [ ] Run backend seed and verify resulting DB records include the updated image URLs.
- [ ] Run frontend dev server and navigate to Workout pages to confirm images render without errors.


