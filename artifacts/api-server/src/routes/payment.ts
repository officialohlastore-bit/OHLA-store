import { Router, type IRouter } from "express";
import { eq } from "drizzle-orm";
import { db, ordersTable, orderItemsTable } from "@workspace/db";
import { getStripeClient, getPublishableKey, getWebhookSecret } from "../stripeClient";
import { logger } from "../lib/logger";

const router: IRouter = Router();

/**
 * GET /payment/config
 * Returns the Stripe publishable key to the frontend.
 */
router.get("/payment/config", (_req, res): void => {
  try {
    const publishableKey = getPublishableKey();
    res.json({ publishableKey });
  } catch {
    res.status(503).json({ error: "Payment system not configured. Add STRIPE_PUBLISHABLE_KEY to Secrets." });
  }
});

/**
 * POST /payment/create-intent
 * Creates a Stripe PaymentIntent and stores the order as "pending".
 * Body: { shippingName, shippingEmail, shippingAddress, shippingCity, shippingCountry, userId?, sessionId?, items[] }
 */
router.post("/payment/create-intent", async (req, res): Promise<void> => {
  try {
    const {
      shippingName, shippingEmail, shippingAddress, shippingCity, shippingCountry,
      userId, items,
    } = req.body as {
      shippingName: string;
      shippingEmail: string;
      shippingAddress: string;
      shippingCity: string;
      shippingCountry: string;
      userId?: number;
      sessionId?: string;
      items: { productId: number; quantity: number; size: string; color: string; price: number; productName: string }[];
    };

    if (!items || items.length === 0) {
      res.status(400).json({ error: "Cart is empty" });
      return;
    }

    const total = items.reduce((sum, item) => sum + item.price * item.quantity, 0);
    // Stripe uses smallest currency unit — OMR has 3 decimal places (fils)
    const amountInFils = Math.round(total * 1000);

    const stripe = getStripeClient();

    // Create the order first (pending + unpaid)
    const [order] = await db.insert(ordersTable).values({
      userId: userId ?? null,
      total: String(total),
      status: "pending",
      paymentStatus: "unpaid",
      shippingName,
      shippingEmail,
      shippingAddress,
      shippingCity,
      shippingCountry,
    }).returning();

    await db.insert(orderItemsTable).values(
      items.map(item => ({
        orderId: order.id,
        productId: item.productId,
        quantity: item.quantity,
        size: item.size,
        color: item.color,
        price: String(item.price),
        productName: item.productName,
      }))
    );

    // Create Stripe PaymentIntent
    const paymentIntent = await stripe.paymentIntents.create({
      amount: amountInFils,
      currency: "omr",
      payment_method_types: ["card"],
      metadata: {
        orderId: String(order.id),
        customerEmail: shippingEmail,
      },
      receipt_email: shippingEmail,
    });

    // Store paymentIntentId on the order
    await db.update(ordersTable)
      .set({ paymentIntentId: paymentIntent.id })
      .where(eq(ordersTable.id, order.id));

    res.json({
      clientSecret: paymentIntent.client_secret,
      orderId: order.id,
      paymentIntentId: paymentIntent.id,
    });
  } catch (err: any) {
    logger.error({ err }, "Failed to create payment intent");
    if (err.message?.includes("STRIPE_")) {
      res.status(503).json({ error: err.message });
    } else {
      res.status(500).json({ error: "Failed to create payment. Please try again." });
    }
  }
});

/**
 * POST /payment/confirm
 * Called after successful Stripe payment to mark order as paid.
 */
router.post("/payment/confirm", async (req, res): Promise<void> => {
  try {
    const { paymentIntentId, orderId } = req.body as { paymentIntentId: string; orderId: number };

    const stripe = getStripeClient();
    const intent = await stripe.paymentIntents.retrieve(paymentIntentId);

    if (intent.status !== "succeeded") {
      res.status(400).json({ error: `Payment not completed. Status: ${intent.status}` });
      return;
    }

    await db.update(ordersTable)
      .set({ paymentStatus: "paid", status: "processing" })
      .where(eq(ordersTable.id, orderId));

    const [order] = await db.select().from(ordersTable).where(eq(ordersTable.id, orderId));
    const items = await db.select().from(orderItemsTable).where(eq(orderItemsTable.orderId, orderId));

    res.json({
      ...order,
      total: parseFloat(order.total),
      items: items.map(i => ({ ...i, price: parseFloat(i.price) })),
      createdAt: order.createdAt.toISOString(),
    });
  } catch (err: any) {
    logger.error({ err }, "Failed to confirm payment");
    res.status(500).json({ error: "Failed to confirm payment." });
  }
});

/**
 * POST /stripe/webhook
 * Stripe webhook — registered BEFORE express.json() in app.ts.
 * Handles: payment_intent.succeeded, payment_intent.payment_failed, payment_intent.canceled
 */
router.post("/stripe/webhook", async (req, res): Promise<void> => {
  const sig = req.headers["stripe-signature"];

  if (!sig) {
    res.status(400).json({ error: "Missing stripe-signature" });
    return;
  }

  let event;
  try {
    const stripe = getStripeClient();
    const webhookSecret = getWebhookSecret();
    event = stripe.webhooks.constructEvent(
      req.body as Buffer,
      Array.isArray(sig) ? sig[0] : sig,
      webhookSecret
    );
  } catch (err: any) {
    logger.error({ err }, "Webhook signature verification failed");
    res.status(400).json({ error: `Webhook error: ${err.message}` });
    return;
  }

  try {
    const intent = event.data.object as { id: string; metadata?: { orderId?: string } };
    const orderId = intent.metadata?.orderId ? parseInt(intent.metadata.orderId) : null;

    switch (event.type) {
      case "payment_intent.succeeded":
        if (orderId) {
          await db.update(ordersTable)
            .set({ paymentStatus: "paid", status: "processing" })
            .where(eq(ordersTable.id, orderId));
          logger.info({ orderId }, "Payment succeeded via webhook");
        }
        break;

      case "payment_intent.payment_failed":
        if (orderId) {
          await db.update(ordersTable)
            .set({ paymentStatus: "failed", status: "pending" })
            .where(eq(ordersTable.id, orderId));
          logger.info({ orderId }, "Payment failed via webhook");
        }
        break;

      case "payment_intent.canceled":
        if (orderId) {
          await db.update(ordersTable)
            .set({ paymentStatus: "cancelled", status: "cancelled" })
            .where(eq(ordersTable.id, orderId));
          logger.info({ orderId }, "Payment cancelled via webhook");
        }
        break;

      default:
        logger.info({ type: event.type }, "Unhandled webhook event type");
    }

    res.json({ received: true });
  } catch (err: any) {
    logger.error({ err }, "Webhook handler error");
    res.status(500).json({ error: "Webhook handler failed" });
  }
});

export default router;
