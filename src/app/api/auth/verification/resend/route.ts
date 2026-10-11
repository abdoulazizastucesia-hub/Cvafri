import { verificationRoute } from "@/lib/verification-route";
import { sendWithQuota } from "@/lib/verification-send";

export const POST = verificationRoute(async (user) => sendWithQuota(user));
