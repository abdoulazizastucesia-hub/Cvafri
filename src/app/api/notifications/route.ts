import { NextResponse } from "next/server";
import { z } from "zod";
import { authed, body } from "@/lib/route";
import { listNotifications, markNotificationsRead } from "@/lib/notifications";

export const dynamic = "force-dynamic";

export const GET = authed(async (user) => NextResponse.json(await listNotifications(user.id), { headers: { "Cache-Control": "no-store" } }));

const readSchema = z.object({ all: z.boolean().optional(), keys: z.array(z.string().max(120)).max(50).optional() });

/** Marque comme lues : { all: true } ou { keys: [...] }. Renvoie la liste à jour. */
export const POST = authed(async (user, req) => {
  const b = await body(req, readSchema);
  if ("error" in b) return b.error;
  const keys = b.data.all ? (await listNotifications(user.id)).items.map((n) => n.key) : b.data.keys ?? [];
  if (keys.length) await markNotificationsRead(user.id, keys);
  return NextResponse.json(await listNotifications(user.id));
});
