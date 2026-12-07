# Polyhedron domain move and rollback

**Giveaway expires December 6, 2027.** Namify showed auto-renew **off** on December 6, 2026. If you plan to let the domain go, finish the rollback while you still control it. Review the registrar setting and expiry date again in November 2027.

**Live as of December 6, 2026.** The custom domain serves the app over HTTPS. Normal visits to the original Netlify address redirect to the corresponding custom-domain page. To switch back, start at [Roll back before the domain expires](#roll-back-before-the-domain-expires).

## What changed on December 6, 2026

| Component | Before the move | New configuration |
| --- | --- | --- |
| Public address | `https://project-polyhedron.netlify.app` | `https://polyhedronhq.tech` on the same Netlify project |
| Netlify | Project `project-polyhedron`, site ID `7e8ef768-3dd5-49c2-a119-20269149077d`. No custom domain or domain aliases. | Primary custom domain `polyhedronhq.tech`. Netlify also serves `www.polyhedronhq.tech` and redirects it to the apex. |
| Namify apex | No A or AAAA answer | A record, blank host (apex), `75.2.60.5`, TTL Auto |
| Namify `www` | No CNAME answer | CNAME, host `www`, value `project-polyhedron.netlify.app.` (absolute name), TTL Auto |
| Nameservers | `ns1.dns.host` through `ns4.dns.host` | Same delegation. The change added two web records. |
| TLS | Netlify HTTPS on the original hostname | Netlify issued a certificate covering the apex and `www`. Certificate renewal and the registrar's domain renewal are separate. |
| Shared links | Open Graph URL and Open Graph/Twitter image in `index.html` used the Netlify hostname. | All three use the new HTTPS hostname. README links to both addresses. |
| Homepage proposal | Existing Guest/Admin entry panel | A separate motion mockup uses the existing gate and its stylesheet over scrolling library shelves. It is a design preview. Domain rollback is independent of that design. |

The production deploy immediately before the domain work was `6b0a0a045aa060ae1ee2b323`. The [domain-only release](https://app.netlify.com/projects/project-polyhedron/deploys/6b15aae268909b4290ef21e0) was `6b15aae268909b4290ef21e0`. It reused the published JavaScript, CSS and other existing assets and changed only `/_redirects` and `/index.html`. Use the **then-current** application for a future rollback. Restoring a 2026 JavaScript bundle after another year of database and application changes could introduce incompatibilities.

## Redirect and guest data

The live routing is defined in [public/_redirects](public/_redirects). Old homepage and application links return a temporary **302** to the corresponding path on the new hostname, carrying the query string. A temporary redirect makes it practical to use the original address again. Existing static assets stay available on the old origin so the backup page can load its scripts there. The final `/* /index.html 200` rule serves React Router deep links on the active site.

Browser storage is per origin. A user who signs in again on the new domain reaches the same Supabase account and library. Guest libraries, import queues, theme, and locally linked provider preferences stay in the browser profile for the original hostname.

To move a customized Guest library, open the [original-host backup route](https://project-polyhedron.netlify.app/import?guest-backup=1) in the browser profile that held it and enter **Guest**. Use **Backup Library** and export the queue separately if it contains entries. After the admin-only Import Terminal change is published, the same backup route opens **Settings → Guest library backup**. The December 6 domain release shows those controls in **Import Terminal**. On the destination, enter **Guest** before choosing **Restore Library**. Restore replaces the destination library and diary, so export any destination edits first. A queue export and local provider settings are separate from a library backup. Keep both files until the destination counts and recognizable entries match.

## Supabase and integrations

The frontend reads the API endpoint and browser key from `VITE_SUPABASE_URL` and `VITE_SUPABASE_ANON_KEY`. The production backend is `jckzshgnhxnhsnqqbaor.supabase.co`. Both frontend hostnames use the same project, keys, database, Storage, Realtime, and Edge Functions.

**Verified December 6, 2026.** The signed-in production dashboard showed **Site URL** = `http://localhost:3000` and **Redirect URLs** = empty. These were also the values after the move. No Auth setting or account data was edited. [Production Auth URL Configuration](https://supabase.com/dashboard/project/jckzshgnhxnhsnqqbaor/auth/url-configuration)

**Where email is used.** Guest entry needs no account. Admin Login uses an email address as the username and submits it with a password. The app has no signup, password-reset, or magic-link email flow. The Site URL does not take part in that password login. A dashboard invitation or recovery email that uses the default return address would send the recipient back to their own computer. If email-based access is introduced later, configure a working return page and test that flow on staging before enabling it in production. [Gate implementation](src/pages/Gate.jsx) · [Supabase redirect URL documentation](https://supabase.com/docs/guides/auth/redirect-urls)

**Telegram.** Telegram sends updates directly to `https://jckzshgnhxnhsnqqbaor.supabase.co/functions/v1/telegram-logger`. A read-only status check on December 7, 2026 confirmed that exact destination, zero pending updates, and no reported delivery error. No command was sent to the bot. Leave the webhook registered to the same Supabase function for a frontend-only rollback. [Telegram webhook status API](https://core.telegram.org/bots/api#getwebhookinfo)

**AniList, Letterboxd and VNDB.** AniList and VNDB read their public APIs directly. Letterboxd reads the public RSS feed through the Supabase `letterboxd` function. None uses a callback to either frontend hostname. The app bundle served on December 7 contained all three integrations and the same Supabase host. That check did not run a signed-in sync.

All three integrations store the linked username and sync history in browser local storage for the hostname, browser profile and signed-in account. The **Backup Library** and **Backup Queue** exports exclude these settings. Previously synced items and diary entries are part of the signed-in library. At either move, sign in and open **Settings** on the destination. If a link is missing, re-link there to start tracking future changes. Linking marks the provider’s current entries as already seen, so reconcile anything missed during the move before relying on a fresh link. A link already saved on the destination can have an older checkpoint. Review it before resuming sync there. [AniList](src/services/anilistSync.js) · [Letterboxd](src/services/letterboxdSync.js) · [VNDB](src/services/vndbSync.js) · [Browser local storage](https://developer.mozilla.org/en-US/docs/Web/API/Window/localStorage)

## Roll back before the domain expires

1. **Record the current deployment.** In [Netlify domain management](https://app.netlify.com/projects/project-polyhedron/domain-management), confirm the project name and record its published deploy ID, active custom domains, and certificate coverage. From the then-current source, keep an exact copy of the redirect rules and share metadata. In Namify, record the current DNS entries, including any services added since 2026.
2. **Preserve browser-local data while both addresses work.** Back up customized Guest libraries and queues from the custom domain in each browser profile that uses them. Notify users through your normal release channel ahead of expiry. Domain redirects cannot copy IndexedDB or sign-in sessions. Keep the custom domain registered and attached until the return path has been tested.
3. **Restore the original web address first.** Remove the old-host redirect block, including its backup exception, from `public/_redirects`. Keep the SPA fallback and any unrelated rules added later. Set `og:url` in `index.html` to `https://project-polyhedron.netlify.app/`. Move `og:image` and `twitter:image` to the same host and preserve the image path from the current release. Update the live link in `README.md`. Run `npm test`, `npm run lint`, and `npm run build`. Deploy that domain-only change through the current frontend release process.
4. **Verify the original host on its own.** The old homepage and a pasted `/diary` link must return HTTPS 200 on `project-polyhedron.netlify.app`. Verify the image, JS and CSS load there. Stop if any old-host request still redirects to the expiring domain. This check prevents a two-host redirect loop.
5. **Recheck Auth and integrations while you still control both hosts.** With the December 2026 Auth settings there is nothing to reverse in Supabase. If email sign-in or recovery has since been added, inspect the current Site URL, redirect entries and email templates. During an authorized change, replace references to the retiring hostname with the corresponding tested routes on the continuing hostname. Preserve unrelated callbacks. Review provider referrer restrictions, public profile links and any integrations added since the move. Keep account and write tests on staging.
6. **Give visitors time to move.** While the custom domain is still active, you can redirect its app routes to the corresponding Netlify routes after step 4. Allow a Guest export window on the custom origin first. After the switch, users can sign in again and review their provider links in Settings or restore their backup in Guest mode on the original hostname.
7. **Retire the expiring hostname.** Before losing ownership, remove `polyhedronhq.tech` and `www.polyhedronhq.tech` from Supabase Auth's redirect allowlist and any trusted-origin lists. In [Namify](https://namify.get.tech/dashboard/manage-domain), remove only the two Netlify web records above if they still point at this site. Then detach the custom domain and its `www` alias from Netlify. Preserve unrelated mail, TXT and other records. After expiry, links to the expired hostname depend on its new owner. The continuing public address is the Netlify URL.

### If the giveaway has already expired

Start at step 3 using the existing Netlify project. You can restore the Netlify address even if you can no longer edit DNS at Namify. Complete steps 4 and 5, remove the old custom domains from Netlify and any trusted-origin settings you control, and update links you publish. Once you lose control of the custom hostname, you cannot promise forwarding from it. A previously exported Guest backup can still be restored on Netlify. Keep any browser profile with an unexported Guest library intact. The Netlify site cannot read the custom hostname’s IndexedDB.

## Read-only checks

Run these in PowerShell. The first two HTTP commands show the first response and its `Location` header. The form with `-L` follows redirects to the destination.

```powershell
Resolve-DnsName polyhedronhq.tech -Type A
Resolve-DnsName www.polyhedronhq.tech -Type CNAME
curl.exe -sSI https://project-polyhedron.netlify.app/
curl.exe -sSI "https://project-polyhedron.netlify.app/diary?from=bookmark"
curl.exe -sSI "https://project-polyhedron.netlify.app/import?guest-backup=1"
curl.exe -sSIL "https://www.polyhedronhq.tech/diary?from=bookmark"
curl.exe -sSI https://polyhedronhq.tech/og-image.jpg
```

The example checks `/og-image.jpg`, the image used at the December 6 cutover. For later releases, read the current `og:image` URL from the page source and check that path. After rollback, repeat the deep-link and share-image checks directly against the Netlify hostname. Verify that the page source uses an absolute HTTPS image URL on the continuing host.

## Verification log

- December 6, 2026 — Public DNS returned both configured records. Netlify reported an issued certificate covering both names. The new domain served `/diary` over HTTPS and `www` reached the apex. At that check the old address still served `/diary` directly.
- December 6, 2026 — After publishing the domain-only release, the old homepage, `/diary?from=bookmark`, and `/media/movies/157336` each returned **302** with the expected destination. The old backup route, app script, and theme script returned **200** on the original host. The new diary and share image returned **200**; `www` reached the apex with the path and query intact. The live HTML used the new share-image URL.
- December 6, 2026 — Follow-up checks returned **200** for the new homepage and diary, **302** from an old diary bookmark to its matching new URL, and **200** for the original-host Guest backup route. The signed-in Supabase dashboard confirmed the Auth values recorded above. The animated homepage is a separate mockup and was not in the domain release.
- Local checks: 275 mocked tests passed on rerun. ESLint reported 26 warnings and zero errors. The production build succeeded. Hosted checks covered DNS, TLS, static assets and routing. They did not exercise authenticated production changes or send recovery emails.

Operational references: [Netlify external DNS](https://docs.netlify.com/manage/domains/configure-domains/configure-external-dns/), [Netlify redirect behavior](https://docs.netlify.com/manage/routing/redirects/redirect-options/), [browser storage and origins](https://developer.mozilla.org/en-US/docs/Web/Security/Defenses/Same-origin_policy).
