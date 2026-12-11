# IAS-20 / IAS-2027 conference website

English website for the **The 20th International Conference on Intelligent Autonomous Systems**, November 27–30, 2027, at **Keio University, Hiyoshi Campus, Yokohama, Japan**.

Organizing Committee Chair: **Masaki Takahashi**.

**[日本語の公開・更新手順](README_JA.md)**

## Release package status

This package is prepared for a proposed repository, `Takahashi-Lab-Keio/ias2027`. It does not establish that the repository exists or that a GitHub Pages deployment has completed. Use the successful deployment URL shown by GitHub after setup.

## Build and check

Node.js 24 is configured for GitHub Actions. No npm dependencies are required.

```bash
node build-site.mjs
node scripts/check-site.mjs
```

The build generates nine HTML pages and the conference calendar in `dist/`. CSS, JavaScript and image assets are maintained in `dist/assets/`.

## Editing

| Content | Source |
| --- | --- |
| Conference dates, planning dates, chair and shared contact | `content/site-data.json` |
| Page-specific text and HTML templates | `build-site.mjs` |
| Styling and mobile menu | `dist/assets/styles.css`, `dist/assets/site.js` |
| Photo credits | `LICENSES.md` and the shared credit in `build-site.mjs` |

Keep unconfirmed details as **TBD** or **Coming Soon**. Planning deadlines are **Tentative**; the conference dates are confirmed.

## GitHub Pages setup

1. Create or choose the authorized repository in the intended organization.
2. Put the **contents of this package** at the repository root, including `.github/`, `content/`, `scripts/`, `dist/` and `build-site.mjs`.
3. With the required repository administration/maintenance permission, select **Settings → Pages → Build and deployment → Source → GitHub Actions**. Organization policy must permit Pages and the official GitHub Actions used here.
4. Push to `main`, or run **Build and publish IAS-20** manually on `main` from the Actions tab.
5. Check the successful `Publish to GitHub Pages` job and open its reported URL.

Pull requests run the build and local-link/calendar checks. Only `main` can publish. The workflow uploads only `dist/`; repository documentation and editable source data are not deployed as website files.

For a simple static-site deployment the workflow can upload and deploy `dist/` directly after the repository's Pages source has been configured; no site-generator configuration action is needed.

## Routine updates

Describe the desired change in ChatGPT/Codex, edit the shared source, regenerate and check the pages, then review the change. Normally use a pull request into `main`; an authorized update to `main` starts publication automatically. Follow explicit organizer instructions about publication.

## Assets and license

Masaki Takahashi supplied the Hiyoshi Campus photograph for the IAS-20 website. The approved version, with people removed using AI-assisted editing, is stored as `dist/assets/hiyoshi-ginkgo-edited.webp`. Preserve the photographer credit. See [LICENSES.md](LICENSES.md) for the scope of use and display adjustments.

## Official deployment references

- [GitHub Pages publishing sources](https://docs.github.com/en/pages/getting-started-with-github-pages/configuring-a-publishing-source-for-your-github-pages-site)
- [Custom workflows for GitHub Pages](https://docs.github.com/en/pages/getting-started-with-github-pages/using-custom-workflows-with-github-pages)
- [actions/checkout release](https://github.com/actions/checkout/releases/tag/v7.0.1)
- [actions/setup-node release](https://github.com/actions/setup-node/releases/tag/v7.2.0)
- [actions/upload-pages-artifact release](https://github.com/actions/upload-pages-artifact/releases/tag/v5.0.0)
- [actions/deploy-pages release](https://github.com/actions/deploy-pages/releases/tag/v5.0.1)
