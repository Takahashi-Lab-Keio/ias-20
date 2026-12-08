# IAS-20 website maintenance

This repository contains the public-facing IAS-20 / IAS-2027 website for November 27–30, 2027, at Keio University, Hiyoshi Campus, Yokohama, Japan.

## Editing

- Edit shared dates and chair/contact data in `content/site-data.json`. Use `startDate` and `endDate` for the conference and the `dates` array for planning milestones.
- Edit page-specific wording in `build-site.mjs`; edit styles and menu behavior in `dist/assets/`.
- Run `node build-site.mjs` after content changes. Commit the editable sources and regenerated HTML/ICS together.
- Keep unknown details as `TBD` or `Coming Soon`. The conference dates are confirmed; other planning dates remain `Tentative` until the organizer confirms them.
- Keep internal planning and extension reserves outside this public website. When the organizer announces an extension, update the public dates and related text consistently.
- Preserve image attribution and license links. See `LICENSES.md`.
- Use relative local URLs so the site works under a GitHub Pages project path.

## Review and publication

- Run `node scripts/check-site.mjs` after generating the site. Inspect visible layout when changing styles or page structure.
- Normally prepare changes in a branch and a pull request so the committee can review them. Follow the user's explicit publication or update instructions; this file does not add a separate approval requirement.
- The workflow validates pull requests. It publishes only pushes to `main` or a manual workflow run on `main`.
- Keep the GitHub Pages source set to **GitHub Actions**. Only `dist/` is included in the website deployment.
