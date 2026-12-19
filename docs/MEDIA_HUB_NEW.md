# Media Hub New — preview 1

Same domain: / (Classic + login selector), /new/ (SSO-only New), /api/ (unchanged).
New reuses Classic's existing transaction handlers and API, not a second backend.
No database changes, migrations, storage copying or permission changes.
Classic links and public approvals remain unchanged.

## Deployment
This branch is a preview, not production. Run npm ci and npm run verify on Node 24.
Test against an isolated copy of production data and media first. Do not run a second backend against the live SQLite volume.
For initial release, the server adds a guarded /new/ route and login selector; use existing controlled deployment and backup. This requires a short backend restart with existing deployment, not zero downtime.
Later, New CSS/JS can be served separately behind Nginx with same-origin paths; keep auth guard for HTML and preserve existing /api and login callbacks.
The Classic JS is the compatibility layer at v0.19.0. Revalidate New after upgrades.

## Manual acceptance
- SSO Classic / New selection, local account forced to Classic, direct /new/ access before login.
- Coordinator assigns vendor and assistant, assistant uploads result, review/revision and selected final files, director link/PIN approval.
- Publish per channel without proof, compare Classic/New data and status in both directions.
- Verify role scope, delegated review, approval links, large media upload, logout, media preview, existing records.
- Mobile: 360/390/768 widths; touch targets, safe area, modal scroll, native file/date selection, rotation, dark mode.
- Work queue is an initial client-side classification of authorized records, bounded by existing API limit 250; validate assigned director/schedule semantics against representative data.
- Detailed transaction forms and media/calendar/admin screens reuse Classic renderer with New CSS; further redesign may be needed after UAT.

## Rollout 0.20.0
Run `bash deploy-new.sh` from the updated main checkout. It prebuilds while the old container runs, creates a database backup, replaces only the Media Hub container, checks health and rolls the image back if startup fails. Review live data/mobile operation after deployment. No second backend or database volume is created.

## Icon system — 0.20.6
- New-only assets and original source: `public/new/icons/` (`icons.json`, `icon-style.json`, `svg/`, `svg-dark/`, sprite and review catalog).
- The existing authentication, permissions and workflows are unchanged. Classic does not load the icon stylesheet or renderer.
- Use `MediaHubIcons.html('work')` in New templates next to visible text (decorative icon); icon-only controls retain their aria-label.
- To modify a drawing, edit the source and run `python3 public/new/icons/build-themes.py /path/to/generate-icons`. Commit the source, generated assets, and CSS together.
- Review the icon catalog at `/new/icons/catalog.html`, and verify mobile navigation, dark mode, forms and media preview after rollout.
