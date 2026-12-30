# Deploy LogicHuddle

The site runs on Cloudflare as the Worker `logichuddle-website`. Cloudflare is connected to the GitHub repo and builds it by itself.

- **Merging to `main` publishes the site.** `main` is protected, so changes go in through a pull request.
- Pushing any other branch runs a test build. It shows as a check on the pull request and does not change the live site.

`wrangler.jsonc` says what is published: the pages in `dist/`, and `worker/`, which sends the Contact form. In the Cloudflare dashboard the Worker's build command must be `npm run build`. The deploy command is `npx wrangler deploy`, and the command for other branches is `npx wrangler preview`, which reads the `previews` part of `wrangler.jsonc`.

## The Contact form

The form posts to `/api/contact`. `worker/contact.ts` emails the enquiry to hello@logichuddle.com through [Resend](https://resend.com). A reply goes straight to the visitor.

1. Make a Resend account with hello@logichuddle.com and verify `logichuddle.com` there. Resend lists the DNS records to add. They sit beside the Google Workspace records and do not replace them.
2. Create an API key in Resend that can only send.
3. In Cloudflare open **Workers & Pages**, then `logichuddle-website`, then **Settings**, then **Variables and Secrets**. Add `RESEND_API_KEY` as a **Secret**. Never put it in the code.
4. Optional: `CONTACT_FROM` changes the sender (default `website@logichuddle.com`) and `CONTACT_TO` changes who gets it.
5. Send yourself a test from the live Contact page.

Until the key is set, visitors are told it did not go through and get a link that opens the same message in their own email.

### What keeps junk out

- People can only send the answers we offer, never their own text or links.
- Only our own pages can post to it, and a hidden box catches simple bots.
- One visitor or one email address can send about 3 times a minute, and everyone together about 10. The numbers are in `wrangler.jsonc`. Cloudflare counts them separately in each of its locations.

If bots still get through, add Cloudflare Turnstile, a free check that most people never notice.

## Undo a release

In Cloudflare open the Worker, then **Deployments**, and roll back to the earlier version. Then revert the change on GitHub, or the next merge will publish it again.
