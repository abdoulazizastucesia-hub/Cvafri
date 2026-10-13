import "server-only";
import type { z } from "zod";
import { getCurrentUser, type CurrentUser } from "./auth";
import { jsonError, readJson, safe } from "./api";
import { firstError } from "./validation";

/** Enveloppe d'une route authentifiée : erreurs masquées, 401 si pas de session. */
/** Contexte de route Next 15 : `params` est une promesse ; on la résout avant d'appeler le handler. */
type RawCtx<C> = C extends { params: infer P } ? Omit<C, "params"> & { params: Promise<P> } : C;

export function authed<C = unknown>(fn: (user: CurrentUser, req: Request, ctx: C) => Promise<Response>) {
  return (req: Request, ctx: RawCtx<C>) =>
    safe(async () => {
      const user = await getCurrentUser();
      if (!user) return jsonError("Non authentifié.", 401);
      const raw = ctx as unknown as { params?: unknown } | undefined;
      const resolved = (raw && raw.params ? { ...raw, params: await raw.params } : raw) as C;
      return fn(user, req, resolved);
    });
}

/** Lit et valide le corps JSON ; renvoie soit les données, soit une réponse d'erreur. */
export async function body<S extends z.ZodTypeAny>(req: Request, schema: S): Promise<{ data: z.infer<S> } | { error: Response }> {
  const parsed = schema.safeParse(await readJson(req));
  if (!parsed.success) return { error: jsonError(firstError(parsed.error)) };
  return { data: parsed.data };
}

export type IdCtx = { params: { id: string } };
