# cms-auth

"Sign in with GitHub" for the blog editor at `/admin/`. It runs [Sveltia CMS Authenticator](https://github.com/sveltia/sveltia-cms-auth) on our own server instead of on Cloudflare Workers, as Sveltia's guide assumes. Background: [ADR 0002](../docs/adr/0002-blog-mdx-and-sveltia-cms.md).

```
browser (/admin/)  ──popup──▶  /cms-auth/auth      ──302──▶  github.com (approve)
                                /cms-auth/callback  ◀──────  github.com
                   ◀─token──    (page posts the token to carte.utoronto.ca only)
                   ──fetch──▶  POST /cms-auth/auth  (refresh, every 8 hours)
```

- `vendor/sveltia-cms-auth/index.js`: the upstream script, **unchanged**. MIT licence beside it.
- `server.mjs`: a small adapter that runs the script under Node's `http` module.
- Caddy routes `/cms-auth/*` here with the prefix stripped (`Caddyfile`).
- No dependencies and no data stored. The only state is a 10-minute CSRF cookie during sign-in.

## Configuration

The deploy workflow writes `cms-auth.env` on the server from two GitHub Actions secrets and starts the container only when both exist:

| Actions secret | Becomes | Value |
|---|---|---|
| `CMS_AUTH_CLIENT_ID` | `GITHUB_CLIENT_ID` | The GitHub App's Client ID |
| `CMS_AUTH_CLIENT_SECRET` | `GITHUB_CLIENT_SECRET` | A client secret generated for the app |

`ALLOWED_DOMAINS` is fixed to `carte.utoronto.ca`: the service refuses sign-ins and token refreshes from any other site. (Actions secrets can't start with `GITHUB_`, hence the different names.)

## One-time setup (an owner of `carte-uoft`)

1. **Register the GitHub App** under the organization: <https://github.com/organizations/carte-uoft/settings/apps/new?name=Carte+blog+editor&url=https://carte.utoronto.ca/blog&callback_urls[]=https://carte.utoronto.ca/cms-auth/callback&webhook_active=false&contents=write&pull_requests=write>. Check that:
   - **Callback URL** is `https://carte.utoronto.ca/cms-auth/callback`
   - **Expire user authorization tokens** is checked; **Request user authorization (OAuth) during installation** and **Enable Device Flow** are unchecked
   - **Webhook → Active** is unchecked
   - **Repository permissions:** Contents and Pull requests **Read and write**; Metadata read-only; everything else **No access**
   - **Where can this GitHub App be installed:** Only on this account
2. **Create GitHub App**, copy the **Client ID**, then **Generate a new client secret** and copy it (it's shown once).
3. **Install App** → `carte-uoft` → **Only select repositories** → `carte-website`.
4. **Add the two Actions secrets** to `carte-website` (Settings → Secrets and variables → Actions).
5. Re-run the **Deploy** workflow (or merge anything to `main`). Its health check confirms the service redirects to GitHub with the app's Client ID.
6. Switch the editor over: in `public/admin/config.yml`, add `base_url: https://carte.utoronto.ca/cms-auth` under `backend` and set `auth_methods: [oauth, token]`. (Done 2026-12-08.)

Editors then need only write access to `carte-website`. On first sign-in GitHub asks them to authorize the app once. Access tokens last 8 hours and refresh automatically; people sign in again only after six months without using the editor. Each person can review or revoke the app under GitHub → Settings → Applications → Authorized GitHub Apps.

**Rollback:** remove `base_url` and set `auth_methods: [token]` again. Token sign-in keeps working throughout.

## Testing and updating

`npm test` runs `server.test.mjs` with GitHub mocked: redirect and CSRF cookie, other sites refused, bad CSRF state refused, code exchange, token refresh with CORS, 404s, oversized bodies.

The upstream script is pinned to commit `e62e76ae5ca4dd28e751607b331bb47bb1feddfe` (2026-11-23). To update, fetch it at a newer commit, read the diff, update the commit here, and run `npm test`:

```sh
SHA=<commit>
gh api "repos/sveltia/sveltia-cms-auth/contents/src/index.js?ref=$SHA" -H 'Accept: application/vnd.github.raw' > cms-auth/vendor/sveltia-cms-auth/index.js
```
