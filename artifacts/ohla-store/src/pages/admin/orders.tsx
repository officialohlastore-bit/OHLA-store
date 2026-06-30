import { AdminLayout } from "@/components/admin-layout";
import { useListOrders, getListOrdersQueryKey, useUpdateOrder } from "@workspace/api-client-react";
import { formatPrice } from "@/lib/format";
import { useQueryClient } from "@tanstack/react-query";
import { useToast } from "@/hooks/use-toast";
import { format } from "date-fns";
import { useLanguage } from "@/hooks/use-language";

export default function AdminOrders() {
  const queryClient = useQueryClient();
  const { toast } = useToast();
  const { T, lang } = useLanguage();
  const isRTL = lang === "ar";

  const { data: orders, isLoading } = useListOrders(undefined, {
    query: { queryKey: getListOrdersQueryKey() }
  });

  const updateMutation = useUpdateOrder();

  const handleStatusChange = (id: number, status: string) => {
    updateMutation.mutate({ id, data: { status } }, {
      onSuccess: () => {
        toast({ title: T.updateStatus });
        queryClient.invalidateQueries({ queryKey: getListOrdersQueryKey() });
      }
    });
  };

  const statusLabel = (s: string) => {
    const map: Record<string, string> = {
      pending: T.pending,
      processing: T.processingStatus,
      shipped: T.shipped,
      delivered: T.delivered,
      cancelled: T.cancelled,
    };
    return map[s] ?? s;
  };

  return (
    <AdminLayout>
      <div className="p-10" style={isRTL ? { fontFamily: "'Cairo', sans-serif" } : undefined}>
        <h1 className={`font-serif text-3xl mb-8 tracking-wide ${isRTL ? "text-right" : ""}`}>{T.adminOrders}</h1>

        <div className="bg-card border border-white/5 overflow-hidden">
          <table className={`w-full text-sm ${isRTL ? "text-right" : "text-left"}`}>
            <thead className="bg-black/50 border-b border-white/5 text-gray-400 uppercase tracking-widest text-xs">
              <tr>
                <th className="px-6 py-4 font-normal">ID</th>
                <th className="px-6 py-4 font-normal">{T.date}</th>
                <th className="px-6 py-4 font-normal">{T.name}</th>
                <th className="px-6 py-4 font-normal">{T.total}</th>
                <th className="px-6 py-4 font-normal">{T.status}</th>
                <th className={`px-6 py-4 font-normal ${isRTL ? "text-left" : "text-right"}`}>{T.updateStatus}</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-white/5">
              {isLoading ? (
                <tr><td colSpan={6} className="px-6 py-8 text-center text-gray-500">{T.loading}</td></tr>
              ) : orders?.length === 0 ? (
                <tr><td colSpan={6} className="px-6 py-8 text-center text-gray-500">{T.noOrders}</td></tr>
              ) : orders?.map(order => (
                <tr key={order.id} className="hover:bg-white/5 transition-colors">
                  <td className="px-6 py-4 text-white font-medium">#{order.id}</td>
                  <td className="px-6 py-4 text-gray-400">{format(new Date(order.createdAt), 'MMM dd, yyyy')}</td>
                  <td className="px-6 py-4 text-gray-400">{order.shippingName}</td>
                  <td className="px-6 py-4 text-primary">{formatPrice(order.total)}</td>
                  <td className="px-6 py-4">
                    <span className={`px-2 py-1 text-xs rounded-full border
                      ${order.status === 'pending' ? 'bg-yellow-500/10 text-yellow-500 border-yellow-500/20' :
                        order.status === 'processing' ? 'bg-blue-500/10 text-blue-500 border-blue-500/20' :
                        order.status === 'shipped' ? 'bg-purple-500/10 text-purple-500 border-purple-500/20' :
                        order.status === 'delivered' ? 'bg-green-500/10 text-green-500 border-green-500/20' :
                        'bg-red-500/10 text-red-500 border-red-500/20'
                      }`}>
                      {statusLabel(order.status)}
                    </span>
                  </td>
                  <td className={`px-6 py-4 ${isRTL ? "text-left" : "text-right"}`}>
                    <select
                      value={order.status}
                      onChange={(e) => handleStatusChange(order.id, e.target.value)}
                      className="bg-black border border-white/20 text-white text-xs px-2 py-1 rounded"
                    >
                      <option value="pending">{T.pending}</option>
                      <option value="processing">{T.processingStatus}</option>
                      <option value="shipped">{T.shipped}</option>
                      <option value="delivered">{T.delivered}</option>
                      <option value="cancelled">{T.cancelled}</option>
                    </select>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </AdminLayout>
  );
}
