import { Router, type IRouter } from "express";
import { eq, and } from "drizzle-orm";
import { db, cartItemsTable, productsTable } from "@workspace/db";
import {
  GetCartQueryParams,
  AddToCartBody,
  UpdateCartItemParams,
  UpdateCartItemBody,
  RemoveCartItemParams,
} from "@workspace/api-zod";

const router: IRouter = Router();

function formatProduct(p: typeof productsTable.$inferSelect) {
  return {
    ...p,
    price: parseFloat(p.price),
    originalPrice: p.originalPrice != null ? parseFloat(p.originalPrice) : null,
    createdAt: p.createdAt.toISOString(),
  };
}

async function buildCart(sessionId: string) {
  const items = await db.select().from(cartItemsTable).where(eq(cartItemsTable.sessionId, sessionId));

  const itemsWithProducts = await Promise.all(items.map(async (item) => {
    const [product] = await db.select().from(productsTable).where(eq(productsTable.id, item.productId));
    return { ...item, product: product ? formatProduct(product) : null };
  }));

  const validItems = itemsWithProducts.filter(i => i.product !== null) as Array<typeof itemsWithProducts[0] & { product: NonNullable<typeof itemsWithProducts[0]["product"]> }>;

  const total = validItems.reduce((sum, item) => sum + (item.product.price * item.quantity), 0);
  const itemCount = validItems.reduce((sum, item) => sum + item.quantity, 0);

  return { items: validItems, total, itemCount };
}

router.get("/cart", async (req, res): Promise<void> => {
  const query = GetCartQueryParams.safeParse(req.query);
  if (!query.success) {
    res.status(400).json({ error: query.error.message });
    return;
  }

  const cart = await buildCart(query.data.sessionId);
  res.json(cart);
});

router.post("/cart", async (req, res): Promise<void> => {
  const parsed = AddToCartBody.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: parsed.error.message });
    return;
  }

  const { sessionId, productId, quantity, size, color } = parsed.data;

  const [existing] = await db.select().from(cartItemsTable).where(
    and(
      eq(cartItemsTable.sessionId, sessionId),
      eq(cartItemsTable.productId, productId),
      eq(cartItemsTable.size, size),
      eq(cartItemsTable.color, color)
    )
  );

  if (existing) {
    await db.update(cartItemsTable)
      .set({ quantity: existing.quantity + quantity })
      .where(eq(cartItemsTable.id, existing.id));
  } else {
    await db.insert(cartItemsTable).values({ sessionId, productId, quantity, size, color });
  }

  const cart = await buildCart(sessionId);
  res.status(201).json(cart);
});

router.patch("/cart/:itemId", async (req, res): Promise<void> => {
  const params = UpdateCartItemParams.safeParse(req.params);
  if (!params.success) {
    res.status(400).json({ error: params.error.message });
    return;
  }

  const parsed = UpdateCartItemBody.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: parsed.error.message });
    return;
  }

  const [item] = await db.select().from(cartItemsTable).where(eq(cartItemsTable.id, params.data.itemId));
  if (!item) {
    res.status(404).json({ error: "Cart item not found" });
    return;
  }

  await db.update(cartItemsTable).set({ quantity: parsed.data.quantity }).where(eq(cartItemsTable.id, params.data.itemId));

  const sessionId = parsed.data.sessionId ?? item.sessionId;
  const cart = await buildCart(sessionId);
  res.json(cart);
});

router.delete("/cart/:itemId", async (req, res): Promise<void> => {
  const params = RemoveCartItemParams.safeParse(req.params);
  if (!params.success) {
    res.status(400).json({ error: params.error.message });
    return;
  }

  const [item] = await db.select().from(cartItemsTable).where(eq(cartItemsTable.id, params.data.itemId));
  if (!item) {
    res.status(404).json({ error: "Cart item not found" });
    return;
  }

  const sessionId = item.sessionId;
  await db.delete(cartItemsTable).where(eq(cartItemsTable.id, params.data.itemId));

  const cart = await buildCart(sessionId);
  res.json(cart);
});

export default router;
