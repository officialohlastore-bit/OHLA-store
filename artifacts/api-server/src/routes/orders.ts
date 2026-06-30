import { Router, type IRouter } from "express";
import { eq, and, desc, SQL } from "drizzle-orm";
import { db, ordersTable, orderItemsTable, productsTable } from "@workspace/db";
import {
  ListOrdersQueryParams,
  CreateOrderBody,
  GetOrderParams,
  UpdateOrderParams,
  UpdateOrderBody,
} from "@workspace/api-zod";

const router: IRouter = Router();

function formatOrder(order: typeof ordersTable.$inferSelect, items: typeof orderItemsTable.$inferSelect[]) {
  return {
    ...order,
    total: parseFloat(order.total),
    items: items.map(item => ({
      ...item,
      price: parseFloat(item.price),
    })),
    createdAt: order.createdAt.toISOString(),
  };
}

router.get("/orders", async (req, res): Promise<void> => {
  const query = ListOrdersQueryParams.safeParse(req.query);
  if (!query.success) {
    res.status(400).json({ error: query.error.message });
    return;
  }

  const conditions: SQL[] = [];
  if (query.data.userId) conditions.push(eq(ordersTable.userId, query.data.userId));
  if (query.data.status) conditions.push(eq(ordersTable.status, query.data.status));

  let dbQuery = db.select().from(ordersTable).orderBy(desc(ordersTable.createdAt)).$dynamic();
  if (conditions.length > 0) dbQuery = dbQuery.where(and(...conditions));
  if (query.data.limit) dbQuery = dbQuery.limit(query.data.limit);

  const orders = await dbQuery;

  const result = await Promise.all(orders.map(async (order) => {
    const items = await db.select().from(orderItemsTable).where(eq(orderItemsTable.orderId, order.id));
    return formatOrder(order, items);
  }));

  res.json(result);
});

router.post("/orders", async (req, res): Promise<void> => {
  const parsed = CreateOrderBody.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: parsed.error.message });
    return;
  }

  const total = parsed.data.items.reduce((sum, item) => sum + (item.price * item.quantity), 0);

  const [order] = await db.insert(ordersTable).values({
    userId: parsed.data.userId ?? null,
    total: String(total),
    status: "pending",
    shippingName: parsed.data.shippingName,
    shippingEmail: parsed.data.shippingEmail,
    shippingAddress: parsed.data.shippingAddress,
    shippingCity: parsed.data.shippingCity,
    shippingCountry: parsed.data.shippingCountry,
  }).returning();

  const orderItems = await db.insert(orderItemsTable).values(
    parsed.data.items.map(item => ({
      orderId: order.id,
      productId: item.productId,
      quantity: item.quantity,
      size: item.size,
      color: item.color,
      price: String(item.price),
      productName: item.productName,
    }))
  ).returning();

  res.status(201).json(formatOrder(order, orderItems));
});

router.get("/orders/:id", async (req, res): Promise<void> => {
  const params = GetOrderParams.safeParse(req.params);
  if (!params.success) {
    res.status(400).json({ error: params.error.message });
    return;
  }

  const [order] = await db.select().from(ordersTable).where(eq(ordersTable.id, params.data.id));
  if (!order) {
    res.status(404).json({ error: "Order not found" });
    return;
  }

  const items = await db.select().from(orderItemsTable).where(eq(orderItemsTable.orderId, order.id));
  res.json(formatOrder(order, items));
});

router.patch("/orders/:id", async (req, res): Promise<void> => {
  const params = UpdateOrderParams.safeParse(req.params);
  if (!params.success) {
    res.status(400).json({ error: params.error.message });
    return;
  }

  const parsed = UpdateOrderBody.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: parsed.error.message });
    return;
  }

  const [order] = await db.update(ordersTable).set(parsed.data).where(eq(ordersTable.id, params.data.id)).returning();
  if (!order) {
    res.status(404).json({ error: "Order not found" });
    return;
  }

  const items = await db.select().from(orderItemsTable).where(eq(orderItemsTable.orderId, order.id));
  res.json(formatOrder(order, items));
});

export default router;
