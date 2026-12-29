import crypto from "crypto";
import { prisma } from "@/lib/prisma";

export const WEBHOOK_EVENTS = [
  "gig.proposal.created",
  "milestone.updated",
  "coder.availability.changed",
  "webhook.test",
] as const;

export function generateWebhookSecret(): string {
  return `whsec_${crypto.randomBytes(20).toString("hex")}`;
}

export function signWebhookPayload(secret: string, payloadJson: string): string {
  return crypto.createHmac("sha256", secret).update(payloadJson).digest("hex");
}

export function verifyWebhookSignature(
  secret: string,
  payloadJson: string,
  signatureHex: string
): boolean {
  const expected = signWebhookPayload(secret, payloadJson);
  const a = Buffer.from(expected, "utf8");
  const b = Buffer.from(signatureHex, "utf8");
  return a.length === b.length && crypto.timingSafeEqual(a, b);
}

export async function dispatchUserWebhooks(
  userId: string,
  event: string,
  payload: Record<string, unknown>
) {
  const endpoints = await prisma.webhookEndpoint.findMany({
    where: { userId, active: true },
  });

  const matching = endpoints.filter((ep) =>
    ep.events
      .split(",")
      .map((s) => s.trim())
      .includes(event)
  );

  for (const ep of matching) {
    const body = JSON.stringify({ event, timestamp: new Date().toISOString(), data: payload });
    const sig = signWebhookPayload(ep.secret, body);

    let statusCode: number | null = null;
    let success = false;
    let responseBody = "";

    try {
      const controller = new AbortController();
      const timer = setTimeout(() => controller.abort(), 3500);
      const res = await fetch(ep.url, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "X-DevGig-Event": event,
          "X-DevGig-Signature": sig,
        },
        body,
        signal: controller.signal,
      });
      clearTimeout(timer);
      statusCode = res.status;
      success = res.ok;
      responseBody = (await res.text()).slice(0, 200);
    } catch (err) {
      responseBody = err instanceof Error ? err.message : "Delivery failed";
    }

    await prisma.webhookDelivery.create({
      data: {
        endpointId: ep.id,
        event,
        statusCode,
        success,
        responseBody,
      },
    });
  }
}