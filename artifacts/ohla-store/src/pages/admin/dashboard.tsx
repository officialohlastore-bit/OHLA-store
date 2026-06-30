import { AdminLayout } from "@/components/admin-layout";
import { useGetDashboardStats, getGetDashboardStatsQueryKey } from "@workspace/api-client-react";
import { formatPrice } from "@/lib/format";
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from "recharts";
import { useLanguage } from "@/hooks/use-language";

export default function AdminDashboard() {
  const { T, lang } = useLanguage();
  const isRTL = lang === "ar";

  const { data: stats, isLoading } = useGetDashboardStats({
    query: { queryKey: getGetDashboardStatsQueryKey() }
  });

  return (
    <AdminLayout>
      <div className="p-10" style={isRTL ? { fontFamily: "'Cairo', sans-serif" } : undefined}>
        <h1 className={`font-serif text-3xl mb-8 tracking-wide ${isRTL ? "text-right" : ""}`}>{T.adminDashboard}</h1>

        {isLoading || !stats ? (
          <div className="animate-pulse space-y-8">
            <div className="grid grid-cols-4 gap-6">
              {[1, 2, 3, 4].map(i => <div key={i} className="h-32 bg-card rounded"></div>)}
            </div>
            <div className="h-96 bg-card rounded"></div>
          </div>
        ) : (
          <div className="space-y-8">
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
              <div className="bg-card p-6 border border-white/5">
                <h3 className={`text-gray-400 text-sm uppercase tracking-widest mb-2 ${isRTL ? "text-right" : ""}`}>{T.totalRevenue}</h3>
                <p className={`text-3xl font-medium text-white ${isRTL ? "text-right" : ""}`}>{formatPrice(stats.totalRevenue)}</p>
                <p className={`text-xs text-green-500 mt-2 ${isRTL ? "text-right" : ""}`}>+{stats.revenueGrowth}% {T.growth}</p>
              </div>
              <div className="bg-card p-6 border border-white/5">
                <h3 className={`text-gray-400 text-sm uppercase tracking-widest mb-2 ${isRTL ? "text-right" : ""}`}>{T.totalOrders}</h3>
                <p className={`text-3xl font-medium text-white ${isRTL ? "text-right" : ""}`}>{stats.totalOrders}</p>
                <p className={`text-xs text-green-500 mt-2 ${isRTL ? "text-right" : ""}`}>+{stats.ordersGrowth}% {T.growth}</p>
              </div>
              <div className="bg-card p-6 border border-white/5">
                <h3 className={`text-gray-400 text-sm uppercase tracking-widest mb-2 ${isRTL ? "text-right" : ""}`}>{T.totalProducts}</h3>
                <p className={`text-3xl font-medium text-white ${isRTL ? "text-right" : ""}`}>{stats.totalProducts}</p>
              </div>
              <div className="bg-card p-6 border border-white/5">
                <h3 className={`text-gray-400 text-sm uppercase tracking-widest mb-2 ${isRTL ? "text-right" : ""}`}>{T.totalCustomers}</h3>
                <p className={`text-3xl font-medium text-white ${isRTL ? "text-right" : ""}`}>{stats.totalCustomers}</p>
              </div>
            </div>

            <div className="bg-card p-6 border border-white/5">
              <h3 className={`font-serif text-xl mb-6 tracking-wide ${isRTL ? "text-right" : ""}`}>{T.revenueChart}</h3>
              <div className="h-[400px] w-full">
                {stats.revenueByMonth && stats.revenueByMonth.length > 0 ? (
                  <ResponsiveContainer width="100%" height="100%">
                    <LineChart data={stats.revenueByMonth}>
                      <CartesianGrid strokeDasharray="3 3" stroke="#333" vertical={false} />
                      <XAxis dataKey="month" stroke="#888" tick={{ fill: '#888', fontSize: 12 }} tickLine={false} axisLine={false} />
                      <YAxis stroke="#888" tick={{ fill: '#888', fontSize: 12 }} tickLine={false} axisLine={false} tickFormatter={(value) => `OMR ${value}`} />
                      <Tooltip
                        contentStyle={{ backgroundColor: '#111', border: '1px solid #333', borderRadius: '4px' }}
                        itemStyle={{ color: '#D4AF37' }}
                      />
                      <Line type="monotone" dataKey="revenue" stroke="#D4AF37" strokeWidth={3} dot={{ r: 4, fill: '#D4AF37', strokeWidth: 0 }} activeDot={{ r: 6, fill: '#D4AF37' }} />
                    </LineChart>
                  </ResponsiveContainer>
                ) : (
                  <div className="w-full h-full flex items-center justify-center text-gray-500">{T.noOrders}</div>
                )}
              </div>
            </div>
          </div>
        )}
      </div>
    </AdminLayout>
  );
}
