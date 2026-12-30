# Deploy LogicHuddle to Cloudflare Pages

The site is a static Astro build. GitHub Actions runs `npm run build` and uploads only the `dist/` folder to Cloudflare Pages. Cloudflare does not clone the repo or run the build.

Publishing happens when a commit lands on `main`. A pull request only builds, so you can see that the site compiles. A push to `v1`, or any other branch, does not publish.

You need:

- Admin access to the GitHub repo `LogicHuddle/LogicHuddle.Website`
- A Cloudflare account that can create a Pages project and an API token

Do these steps once. After that, merging to `main` is the deploy.

## 1. Create the Pages project

1. Sign in at [dash.cloudflare.com](https://dash.cloudflare.com).
2. In the left sidebar open **Workers & Pages**.
3. Choose **Create**, then **Pages**, then **Upload assets** (Direct Upload). Do not connect GitHub. The GitHub Action uploads the files.
4. Name the project `logichuddle-website`.
5. You can skip uploading a folder in the dashboard. The first real upload comes from GitHub in step 5.

If the dashboard asks you to upload something before it will create the project, upload any small zip of an `index.html` file. The next GitHub deploy replaces it.

Write down the **Account ID**. It is on the Workers & Pages overview, in the right-hand column. It looks like a long hex string.

## 2. Create an API token

1. In Cloudflare, open the account menu (the person icon) and choose **My Profile**.
2. Open **API Tokens**, then **Create Token**, then **Create Custom Token**.
3. Name it `logichuddle-pages-deploy`.
4. Permissions:
   - Account → **Cloudflare Pages** → **Edit**
5. Account Resources: include the account that owns the Pages project. Do not leave it on all accounts if you have more than one.
6. Create the token and copy it immediately. Cloudflare shows it once.

The token only needs to upload Pages. It does not need permission to edit DNS unless you later manage the domain from a script. Adding the custom domain in the dashboard uses your own login, not this token.

## 3. Store the secrets in GitHub

1. Open `https://github.com/LogicHuddle/LogicHuddle.Website/settings/secrets/actions`.
2. Under **Repository secrets**, choose **New repository secret**.
   - Name: `CLOUDFLARE_API_TOKEN`
   - Value: the token from step 2
3. Add a second secret.
   - Name: `CLOUDFLARE_ACCOUNT_ID`
   - Value: the Account ID from step 1
4. Open **Variables**, on the same Actions secrets page, and add a repository variable.
   - Name: `CLOUDFLARE_PROJECT_NAME`
   - Value: `logichuddle-website`

The workflow also asks for a GitHub Environment named `production`. The first deploy creates it, or you can create it first:

1. Open `https://github.com/LogicHuddle/LogicHuddle.Website/settings/environments`.
2. Choose **New environment**, name it `production`, and save it with no required reviewers.

If you add required reviewers, every production deploy waits until someone clicks Approve on that run.

## 4. Confirm the workflow file

`.github/workflows/deploy.yml` is already in the repo. You do not need to change it for the first production deploy. What it does:

- On a pull request, and on a push to `main`: install dependencies with `npm ci`, run `npm run build`, and save `dist/` as an artifact named `site` for 7 days.
- On a push to `main` only: download that artifact and run Wrangler `pages deploy dist` into the project named by `CLOUDFLARE_PROJECT_NAME`, on the `main` branch. That branch is the production deployment.

## 5. Publish

1. Merge `v1` into `main` and push `main`. Or, to publish whatever is already on `main`, open the repo **Actions** tab, select **Build and deploy**, and choose **Run workflow** on `main`.
2. Open the run. Two jobs should go green: **build**, then **deploy**.
3. On the deploy job, open the Wrangler step. The log prints a `*.pages.dev` URL. The production URL is `https://logichuddle-website.pages.dev` once the project name is `logichuddle-website`.
4. Open that URL. You should see the home page, and `/problems`, `/services`, `/how-we-work`, `/about`, and `/contact` should load.

If **deploy** fails with "Project not found", the Pages project name and `CLOUDFLARE_PROJECT_NAME` do not match. If it fails with an authentication error, the token is missing the Pages Edit permission or was copied into the wrong secret. If the job sits on "Waiting for review", the `production` environment has required reviewers.

## 6. Attach logichuddle.com

Do this after the `pages.dev` URL looks right.

1. In Cloudflare, open **Workers & Pages** → **logichuddle-website** → **Custom domains** → **Set up a custom domain**.
2. Enter `logichuddle.com`. Add `www.logichuddle.com` as well if you want it.
3. If the domain is already on this Cloudflare account, accept the DNS records Cloudflare offers. The apex is usually a CNAME to `logichuddle-website.pages.dev` (Cloudflare flattens it). `www` is a CNAME to the same target.
4. If the domain is registered somewhere else, create those records at the other DNS host, using the exact names and targets Cloudflare shows. Leave proxying on if you move the nameservers to Cloudflare.
5. Wait until the custom domain row says Active. Then open `https://logichuddle.com`.

The Astro config already sets the canonical site to `https://logichuddle.com`. You do not change that when the `pages.dev` URL starts working.

## 7. What to edit before you send people there

These are still placeholders from the design. Change them in `src/data/site.ts` and merge to `main` again:

- `address` is `Address line, Bengaluru 5600XX`.
- There is no phone number. The design had a Call chip and no number, so the site does not show Call.
- There is no LinkedIn URL. The footer leaves LinkedIn out until `linkedin` is a full `https://` URL.
- The contact form opens the visitor's email app to `hello@logichuddle.com`. It does not store submissions. That is intentional. A form backend would be a separate project.

## 8. Later deploys

1. Put the change on a branch and open a pull request. Wait until the **build** job is green.
2. Merge to `main`.
3. Watch **Build and deploy**. When **deploy** is green, refresh the production URL.

To roll back, open the Pages project → **Deployments**, find the previous production deployment, and choose **Rollback**.

## The Contact form

The form posts to `/api/contact`, which is `functions/api/contact.ts`. Cloudflare Pages runs it and emails the enquiry to hello@logichuddle.com through [Resend](https://resend.com). A reply goes straight to the visitor.

1. Make a Resend account and verify `logichuddle.com` there. Resend lists the DNS records to add. They sit beside the Google Workspace records and do not replace them.
2. Create an API key in Resend that can only send.
3. In Cloudflare open the Pages project, then **Settings**, then **Variables and Secrets**. Add `RESEND_API_KEY` as a **Secret**. Never put it in the code.
4. Optional: `CONTACT_FROM` changes the sender (default `website@logichuddle.com`) and `CONTACT_TO` changes who gets it.
5. Deploy again, then send yourself a test from the live Contact page.

The function is published only when `wrangler pages deploy dist` runs from the project folder, or when Cloudflare builds from Git. Dragging `dist/` into the dashboard leaves it out, and Send will not work. Until it is set up, visitors are told it did not go through and get a link that opens the same message in their own email.
