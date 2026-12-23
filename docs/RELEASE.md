# Release, check and recovery

The prototype is a static site on GitHub Pages. Publishing is manual: a push or merge never publishes. The repository owner is responsible for the link, decides on each release and receives problem reports from the person assessing the prototype.

Expected address: https://martynaproduct.github.io/doroboty-ai/ (not published yet).

## One-time setup

1. This repository is a fork. Open the Actions tab and, if GitHub asks, enable workflows. When opening a pull request, set the base repository to `MartynaProduct/doroboty-ai`, not the original.
2. Merge the reviewed branch into `main`. GitHub shows the manual workflow only when it exists on the default branch.
3. In the repository open Settings → Pages. Under Build and deployment, set Source to **GitHub Actions**.

## Publish a version

1. Open the commit to publish on GitHub and copy its full SHA.
2. Open Actions → **Publish prototype** → Run workflow. Keep the `main` branch and paste the SHA as the version.
3. Wait for both jobs. The full `./scripts/verify` gate must pass before anything is published.
4. Record the SHA in the table below and run the check.

## Check right after publishing

Use a private browser window, so an earlier local save does not hide a problem.

- [ ] The address opens over HTTPS, and `version.txt` at that address shows the published SHA.
- [ ] Anna Kowalska can apply for a job, describe a project and send the application.
- [ ] Reloading the page keeps the sent application.
- [ ] Tomasz Zieliński sees **Porównaj projekty** with the prepared candidates and can invite one.
- [ ] A prepared CV opens.
- [ ] PostHog → Activity shows the visit with `app_env` = `production` (turn off ad blockers for this check).
- [ ] The home page and the comparison are usable on a phone.

Roll back if the address does not open, a page is blank, the error screen appears, or an application cannot be sent or compared. Fix smaller defects in a new version.

## Roll back

Run **Publish prototype** again with the last good SHA from the table, then repeat the check. Commits made before this workflow existed can also be published, because the workflow itself runs from `main`. A rollback changes the code only. Changes saved in a visitor's browser stay there; if an older version cannot read them, the app keeps the original and offers a download in settings.

For the first release there is no earlier version. Take the site down instead: Settings → Pages → Unpublish site.

## When the link does not work

1. Open the address in a private window and on another network or device.
2. Check https://www.githubstatus.com for a GitHub Pages incident. If there is one, wait; republishing will not help.
3. Open Actions and read the last **Publish prototype** run. A failed run leaves the previous version online.
4. If the last release caused the problem, roll back. If one visitor is affected, ask for a screenshot and suggest a private window.
5. Tell the person assessing the prototype what happened and when to try again. As a fallback, run `npm ci`, `npm run build` and `npm run preview` locally and show the prototype live.

There is no automatic monitoring. Open the link yourself after publishing, before submitting it and on the day of assessment.

## Limits and expected use

Expected use is a few to a dozen or so visitors. The build is about 15 MB. GitHub documents a 1 GB site limit and a soft limit of 100 GB of traffic per month (checked 2026-12-22), so even 1,000 full downloads would use about 15 GB. The site has no paid services.

## Releases

| Date | Version (SHA) | Check result |
| ---- | ------------- | ------------ |
