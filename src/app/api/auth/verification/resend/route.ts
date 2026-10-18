import { verificationRoute } from "@/lib/verification-route";
import { pendingResend, sendWithQuota } from "@/lib/verification-send";

export const POST = verificationRoute(async (user) => sendWithQuota(user), async (p) => pendingResend(p.email));
