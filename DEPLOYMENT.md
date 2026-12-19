# Deployment Notes

Updated: 2026-12-19

## Public Portfolio

- Source/build project: `D:\PORTFOLIO WEBSITE`
- Main public GitHub Pages URL: `https://tomashusivarga.github.io/TH-Studio/`
- On a fresh checkout, run `npm ci` and `npx playwright install chromium --only-shell`.
- Build and verify before publishing.

```powershell
npm run build
npm test
```

Use `npm run build` for the release. The postbuild step captures the two social cards and excludes contact details from three project previews in `dist/`. A plain `vite build` skips those steps. The browser tests intercept all Formspree requests. They verify the form states without sending leads. Preview with `npm run preview -- --host 127.0.0.1` and open the printed URL including `/TH-Studio/`. A push to `main` triggers GitHub Pages deployment.

## Measuring enquiries

Compare equivalent 28-day periods before and after release. Record the release date and keep Slovak and English results separate.

1. In Search Console, compare non-brand clicks and impressions by landing page and query. Separate searches for a developer from searches for the businesses shown in case studies.
2. Use consented visits and the landing page, referring origin and campaign fields on received enquiries to identify sources. Leave missing sources unknown. Keep direct email and platform enquiries separate if their source is unknown.
3. Count a qualified enquiry once per genuine project with a service fit and a reachable prospect. Record a win only when the client agrees to proceed. Keep messages and client details out of Git.
4. Calculate attributable qualified enquiries per 100 visits using comparable traffic, and wins per qualified enquiry for the same cohort. Show counts alongside rates. A button click or successful form response alone does not establish a lead or a sale. Avoid attributing changes to the redesign without sufficient evidence.

## Jaspravim No-Direct-Contact Version

- Live URL: `https://jolly-nasturtium-8f54af.netlify.app/`
- Netlify project name: `jolly-nasturtium-8f54af`
- Netlify site ID: `ca090bd0-682b-468b-b77e-daf939a53ef2`
- Netlify team/account slug: `tomas1564230`
- This site was originally created via Netlify Drop.
- The Netlify CLI auth token is stored as the Windows user environment variable `NETLIFY_AUTH_TOKEN`.
- Do not commit or document the token value.

To update this version:

```powershell
cd "D:\PORTFOLIO WEBSITE"
npm run build
.\strip-contact.ps1
$env:NETLIFY_AUTH_TOKEN = [Environment]::GetEnvironmentVariable('NETLIFY_AUTH_TOKEN','User')
npx --yes netlify-cli deploy --dir "D:\PORTFOLIO WEBSITE\dist-jaspravim" --site ca090bd0-682b-468b-b77e-daf939a53ef2 --prod --message "Update Jaspravim portfolio"
```

After deploying, verify:

```powershell
$urls=@(
  'https://jolly-nasturtium-8f54af.netlify.app/',
  'https://jolly-nasturtium-8f54af.netlify.app/en/',
  'https://jolly-nasturtium-8f54af.netlify.app/projects/viamax.html'
)
foreach($u in $urls){
  $r=Invoke-WebRequest -UseBasicParsing $u -TimeoutSec 30
  $hasViamax=$r.Content -match 'Viamax'
  $hasDirectContact=$r.Content -match 'Husivarga1412@gmail|mailto:|formspree|contact-form'
  "STATUS=$($r.StatusCode) URL=$u VIAMAX=$hasViamax DIRECT_CONTACT=$hasDirectContact"
}
```

Expected result for the Jaspravim version:

- `Viamax` appears on SK, EN, and `/projects/viamax.html`.
- No direct email, `mailto:`, Formspree form, or contact form remains.
- `gdpr.html` is intentionally removed from `dist-jaspravim` because it contains direct controller contact details.

## Related Files

- `strip-contact.ps1` regenerates `dist-jaspravim` from `dist`.
- `_jaspravim-notice.html` replaces the contact section in the marketplace-safe version.
- `PORTFOLIO_GUIDELINES.md` documents rules for adding projects.
