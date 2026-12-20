# Media Hub New — UI polish (0.20.8)

## Design direction
- Product: ruang kerja tim Brand & Creative AXINDO untuk produksi, review, persetujuan, penyimpanan dan publikasi konten AINET / IMAS.
- Character: tenang, terorganisir, tegas.
- World: meja kerja studio produksi digital, dengan panel netral seperti perangkat editing.
- Moments: preview media asli dan kalender status pekerjaan berwarna.
- Signature: label AINET/IMAS yang konsisten dan mudah dikenali pada daftar pekerjaan dan konten.

## Implementation
Polish mode, preserving the current navigation, workflow, content order, role permissions, user settings, shared runtime and APIs. The external `public/new/polish.css` is loaded only in New, after the existing icon and layout styles. Classic does not load it.

1. Spacing: standard 4px multiples for workspace, navigation, forms and related content.
2. Color: solid ink-toned sidebar, neutral surfaces, readable muted labels and semantic states in both themes. AINET/IMAS colors and configurable calendar event colors remain meaningful.
3. Icons: keep the full original Soft 3D icon set (58 designs, 116 theme assets). Normalize sizes by UI role and remove the redundant status dot when a status already has an icon. No generated visual assets are replaced.
4. Copy: remove the duplicate greeting, use short contextual page headings.
5. Type: stable weights, more readable metadata and table headings, tabular numbers.
6. Layout: keep the desktop content table and mobile rows. The bottom dock adapts to the actual number of permitted navigation items and respects safe-area insets.
7. Details: consistent radii, keyboard focus and input borders. No changes to handlers or markup identity except the New-only logout icon with its accessible label.
8. Visuals: actual uploads and calendar events remain the colorful content; remove ornamental gradients on chrome and decorative blobs.
9. Motion: no hover translation, short transitions, reduced-motion support while retaining the genuine loading state.

## Attribution
This design pass adapts the process described in [Unslop](https://github.com/heydamir/unslop) by Damir Sokolovsky ([@heydamir](https://x.com/heydamir)), licensed [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/). Changes and design implementation are specific to AXINDO Media Hub New. Unslop is a design guideline, not a runtime dependency or a service installed on the production server.

## Verification
Run `npm run verify`, including authenticated AXINDO ID route, stylesheet response and scope, contrast-token checks, and existing icon and workflow regression tests. Visual acceptance: after deployment, compare New in light and dark theme, desktop and phone, and check navigation/icon sizes, modal actions, calendar events, media thumbnails and Raw Footage queue. Classic should be unchanged. The production page requires an authenticated session; local browser rendering was unavailable in the development environment, so visual acceptance remains a separate check.
