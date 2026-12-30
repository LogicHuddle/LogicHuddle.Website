// The Cloudflare Worker behind logichuddle.com: the built pages, plus the Contact form.
import { sendEnquiry, type Env as ContactEnv } from './contact';

interface Env extends ContactEnv {
  ASSETS: { fetch(request: Request): Promise<Response> };
}

export default {
  async fetch(request: Request, env: Env): Promise<Response> {
    if (new URL(request.url).pathname !== '/api/contact') return env.ASSETS.fetch(request);
    if (request.method !== 'POST')
      return new Response('Method not allowed', { status: 405, headers: { allow: 'POST' } });
    return sendEnquiry(request, env);
  },
};
