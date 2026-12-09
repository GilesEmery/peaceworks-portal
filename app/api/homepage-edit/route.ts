import { cookies } from "next/headers";
import { accessCode, authorized, bucket, cookieName, newSession, storage } from "../../../lib/homepage-edit/server";
import { createDraft, validCopy, validDraft } from "../../../lib/homepage-edit/content";

function json(body: unknown, status = 200) { return Response.json(body, { status, headers: { "Cache-Control": "no-store", "X-Robots-Tag": "noindex, nofollow" } }); }
function sameOrigin(request: Request) {
  try { return new URL(request.headers.get("origin") || "").host === request.headers.get("host"); }
  catch { return false; }
}
export async function POST(request: Request) {
  if (!sameOrigin(request)) return json({ error: "Invalid origin." }, 403);
  try {
    const body = await request.json();
    if (body.code !== accessCode()) return json({ error: "That access code is incorrect." }, 401);
    (await cookies()).set(cookieName, newSession(), { httpOnly: true, secure: process.env.NODE_ENV === "production", sameSite: "strict", path: "/", maxAge: 28800 });
    return json({ ok: true });
  } catch { return json({ error: "Unable to open the preview. Please try again." }, 503); }
}
export async function DELETE(request: Request) {
  if (!sameOrigin(request)) return json({ error: "Invalid origin." }, 403);
  (await cookies()).delete(cookieName);
  return json({ ok: true });
}
export async function GET() {
  try {
    if (!(await authorized())) return json({ error: "Enter the access code to continue." }, 401);
    const { data, error } = await storage().from(bucket).download("draft.json");
    if (error) {
      if (String(error.statusCode) === "404" || error.message.toLowerCase().includes("not found")) return json(createDraft());
      throw error;
    }
    const draft = JSON.parse(await data.text());
    if (validCopy(draft)) return json(createDraft(draft));
    if (!validDraft(draft)) throw new Error("Invalid saved draft");
    return json(draft);
  } catch { return json({ error: "Could not load the shared draft. Please retry before editing." }, 503); }
}
export async function PUT(request: Request) {
  if (!sameOrigin(request)) return json({ error: "Invalid origin." }, 403);
  try {
    if (!(await authorized())) return json({ error: "Your session expired. Reopen the preview to save." }, 401);
    if (Number(request.headers.get("content-length")) > 100000) return json({ error: "Copy is too long." }, 413);
    const copy = await request.json();
    if (!validDraft(copy)) return json({ error: "Invalid draft. Copy fields allow 6,000 characters and general edits allow 12,000." }, 400);
    const store = storage();
    const { data: existing, error: lookupError } = await store.getBucket(bucket);
    if (!existing) {
      if (lookupError && !["400", "404"].includes(String(lookupError.statusCode))) throw lookupError;
      const { error } = await store.createBucket(bucket, { public: false, fileSizeLimit: 100000, allowedMimeTypes: ["application/json"] });
      if (error && !error.message.toLowerCase().includes("already exists")) throw error;
    }
    const { error } = await store.from(bucket).upload("draft.json", JSON.stringify(copy), { contentType: "application/json", upsert: true, cacheControl: "0" });
    if (error) throw error;
    return json({ ok: true });
  } catch { return json({ error: "Changes could not be saved. Your edits are still here; please retry." }, 503); }
}
