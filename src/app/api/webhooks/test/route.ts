import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getSession } from "@/lib/auth";
import { signWebhookPayload } from "@/lib/webhooks";

export async function POST(req: Request) {
  const session = await getSession();
  if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const { endpointId } = (await req.json()) as { endpointId?: string };
  if (!endpointId) return NextResponse.json({ error: "endpointId required" }, { status: 400 });

  const endpoint = await prisma.webhookEndpoint.findUnique({ where: { id: endpointId } });
  if (!endpoint || endpoint.userId !== session.userId) {
    return NextResponse.json({ error: "Webhook endpoint not found" }, { status: 404 });
  }

  const body = JSON.stringify({
    event: "webhook.test",
    timestamp: new Date().toISOString(),
    data: { message: "DevGig webhook signature test", user: session.username },
  });
  const sig = signWebhookPayload(endpoint.secret, body);

  let statusCode: number | null = null;
  let success = false;
  let responseBody = "";

  try {
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), 3500);
    const res = await fetch(endpoint.url, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "X-DevGig-Event": "webhook.test",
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
    responseBody = err instanceof Error ? err.message : "Connection failed";
  }

  const delivery = await prisma.webhookDelivery.create({
    data: {
      endpointId: endpoint.id,
      event: "webhook.test",
      statusCode,
      success,
      responseBody,
    },
  });

  return NextResponse.json({ delivery });
}