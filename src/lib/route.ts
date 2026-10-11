import "server-only";
import type { z } from "zod";
import { getCurrentUser, type CurrentUser } from "./auth";
import { jsonError, readJson, safe } from "./api";
import { firstError } from "./validation";

/** Enveloppe d'une route authentifiée : erreurs masquées, 401 si pas de session. */
export function authed<C = unknown>(fn: (user: CurrentUser, req: Request, ctx: C) => Promise<Response>) {
  return (req: Request, ctx: C) =>
    safe(async () => {
      const user = await getCurrentUser();
      if (!user) return jsonError("Non authentifié.", 401);
      return fn(user, req, ctx);
    });
}

/** Lit et valide le corps JSON ; renvoie soit les données, soit une réponse d'erreur. */
export async function body<S extends z.ZodTypeAny>(req: Request, schema: S): Promise<{ data: z.infer<S> } | { error: Response }> {
  const parsed = schema.safeParse(await readJson(req));
  if (!parsed.success) return { error: jsonError(firstError(parsed.error)) };
  return { data: parsed.data };
}

export type IdCtx = { params: { id: string } };
