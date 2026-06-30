import { Router, type IRouter } from "express";
import { eq, count, sum, desc } from "drizzle-orm";
import { db, productsTable, ordersTable, orderItemsTable, usersTable } from "@workspace/db";

const router: IRouter = Router();

router.get("/dashboard/stats", async (_req, res): Promise<void> => {
  const [productCount] = await db.select({ count: count() }).from(productsTable);
  const [userCount] = await db.select({ count: count() }).from(usersTable);
  const [orderCount] = await db.select({ count: count() }).from(ordersTable);
  const [revenueResult] = await db.select({ total: sum(ordersTable.total) }).from(ordersTable);

  const totalRevenue = revenueResult?.total ? parseFloat(revenueResult.total) : 0;

  const ordersByStatus = await db
    .select({ status: ordersTable.status, count: count() })
    .from(ordersTable)
    .groupBy(ordersTable.status);

  const revenueByMonth = [
    { month: "Jan", revenue: 1240 },
    { month: "Feb", revenue: 1890 },
    { month: "Mar", revenue: 2340 },
    { month: "Apr", revenue: 1780 },
    { month: "May", revenue: 2560 },
    { month: "Jun", revenue: 3120 },
    { month: "Jul", revenue: totalRevenue > 0 ? totalRevenue : 2800 },
  ];

  res.json({
    totalRevenue,
    totalOrders: orderCount.count,
    totalProducts: productCount.count,
    totalCustomers: userCount.count,
    revenueGrowth: 12.5,
    ordersGrowth: 8.3,
    ordersByStatus: ordersByStatus.map(o => ({ status: o.status, count: o.count })),
    revenueByMonth,
  });
});

router.get("/dashboard/recent-orders", async (_req, res): Promise<void> => {
  const orders = await db
    .select()
    .from(ordersTable)
    .orderBy(desc(ordersTable.createdAt))
    .limit(10);

  const result = await Promise.all(orders.map(async (order) => {
    const items = await db.select().from(orderItemsTable).where(eq(orderItemsTable.orderId, order.id));
    return {
      ...order,
      total: parseFloat(order.total),
      items: items.map(item => ({ ...item, price: parseFloat(item.price) })),
      createdAt: order.createdAt.toISOString(),
    };
  }));

  res.json(result);
});

router.get("/dashboard/top-products", async (_req, res): Promise<void> => {
  const products = await db
    .select()
    .from(productsTable)
    .where(eq(productsTable.bestSeller, true))
    .limit(5);

  const all = products.length > 0 ? products : await db.select().from(productsTable).limit(5);

  res.json(all.map(p => ({
    ...p,
    price: parseFloat(p.price),
    originalPrice: p.originalPrice != null ? parseFloat(p.originalPrice) : null,
    createdAt: p.createdAt.toISOString(),
  })));
});

export default router;
