// Local-only helper to generate the product images with Flux on Workers AI.
// Run: npx wrangler dev -c scripts/imagenes/wrangler.jsonc --port 8799, then npm run imagenes.
// Not deployed: the store never generates images at request time.

interface Env {
  AI: { run(model: string, input: unknown): Promise<unknown> };
}

export default {
  async fetch(req: Request, env: Env): Promise<Response> {
    if (req.method !== "POST") return new Response("usa POST", { status: 405 });
    const { prompt } = (await req.json()) as { prompt: string };
    const r = (await env.AI.run("@cf/black-forest-labs/flux-1-schnell", {
      prompt,
      steps: 6,
    })) as { image?: string };
    if (!r.image) return new Response("sin imagen", { status: 502 });
    const bytes = Uint8Array.from(atob(r.image), (c) => c.charCodeAt(0));
    return new Response(bytes, { headers: { "content-type": "image/jpeg" } });
  },
};
