# ao

A small Vite site deployed as a Cloudflare Worker using Workers Static Assets.

## Local development

```sh
npm install
npm run dev
```

## Deploy to Cloudflare Workers

1. The Worker is named `ao` in `wrangler.toml`. Change `name` there if you want a different Worker name. Wrangler creates it on the first deploy.
2. Create a custom Cloudflare API token with **Account → Workers Scripts → Edit** permission, scoped to the account you are deploying to.
3. Keep `CLOUDFLARE_ACCOUNT_ID` and `CLOUDFLARE_API_TOKEN` in your local `.env` file.
4. Run:

   ```sh
   npm run deploy
   ```

The deployment builds the site into `dist/` and deploys the Worker and its static assets with Wrangler. Wrangler is fetched by `npx` when deploying. The Worker is available on its `workers.dev` subdomain; configure a custom domain in Cloudflare after deployment if needed. `.env` is ignored by Git; do not commit credentials or expose them through `VITE_` variables.