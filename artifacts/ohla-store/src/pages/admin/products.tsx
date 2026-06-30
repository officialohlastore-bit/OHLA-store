import { AdminLayout } from "@/components/admin-layout";
import { useListProducts, getListProductsQueryKey, useDeleteProduct } from "@workspace/api-client-react";
import { formatPrice } from "@/lib/format";
import { Edit, Trash2, Plus } from "lucide-react";
import { useQueryClient } from "@tanstack/react-query";
import { useToast } from "@/hooks/use-toast";
import { useLanguage } from "@/hooks/use-language";

export default function AdminProducts() {
  const queryClient = useQueryClient();
  const { toast } = useToast();
  const { T, lang } = useLanguage();
  const isRTL = lang === "ar";

  const { data: products, isLoading } = useListProducts(undefined, {
    query: { queryKey: getListProductsQueryKey() }
  });

  const deleteMutation = useDeleteProduct();

  const handleDelete = (id: number) => {
    if (confirm(lang === "ar" ? "هل أنت متأكد من حذف هذا المنتج؟" : "Are you sure you want to delete this product?")) {
      deleteMutation.mutate({ id }, {
        onSuccess: () => {
          toast({ title: T.deleteProduct });
          queryClient.invalidateQueries({ queryKey: getListProductsQueryKey() });
        }
      });
    }
  };

  return (
    <AdminLayout>
      <div className="p-10" style={isRTL ? { fontFamily: "'Cairo', sans-serif" } : undefined}>
        <div className={`flex justify-between items-end mb-8 ${isRTL ? "flex-row-reverse" : ""}`}>
          <h1 className="font-serif text-3xl tracking-wide">{T.adminProducts}</h1>
          <button className="flex items-center gap-2 bg-white text-black hover:bg-primary px-4 py-2 text-sm font-medium uppercase tracking-widest transition-colors">
            <Plus className="w-4 h-4" /> {T.addProduct}
          </button>
        </div>

        <div className="bg-card border border-white/5 overflow-hidden">
          <table className={`w-full text-sm ${isRTL ? "text-right" : "text-left"}`}>
            <thead className="bg-black/50 border-b border-white/5 text-gray-400 uppercase tracking-widest text-xs">
              <tr>
                <th className="px-6 py-4 font-normal">{T.adminProducts}</th>
                <th className="px-6 py-4 font-normal">{T.category}</th>
                <th className="px-6 py-4 font-normal">{lang === "ar" ? "النوع" : "Gender"}</th>
                <th className="px-6 py-4 font-normal">{T.price}</th>
                <th className="px-6 py-4 font-normal">{T.stock}</th>
                <th className={`px-6 py-4 font-normal ${isRTL ? "text-left" : "text-right"}`}>{T.actions}</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-white/5">
              {isLoading ? (
                <tr><td colSpan={6} className="px-6 py-8 text-center text-gray-500">{T.loading}</td></tr>
              ) : products?.length === 0 ? (
                <tr><td colSpan={6} className="px-6 py-8 text-center text-gray-500">{T.noProducts2}</td></tr>
              ) : products?.map(product => (
                <tr key={product.id} className="hover:bg-white/5 transition-colors" data-testid={`row-product-${product.id}`}>
                  <td className="px-6 py-4">
                    <div className={`flex items-center gap-4 ${isRTL ? "flex-row-reverse" : ""}`}>
                      <div className="w-10 aspect-[3/4] bg-muted flex-shrink-0">
                        {product.images[0] && <img src={product.images[0]} className="w-full h-full object-cover" />}
                      </div>
                      <span className="font-medium text-white">{product.name}</span>
                    </div>
                  </td>
                  <td className="px-6 py-4 text-gray-400 capitalize">{product.category}</td>
                  <td className="px-6 py-4 text-gray-400 capitalize">{product.gender}</td>
                  <td className="px-6 py-4 text-primary">{formatPrice(product.price)}</td>
                  <td className="px-6 py-4">
                    <span className={`px-2 py-1 text-xs rounded-full ${product.inStock ? 'bg-green-500/10 text-green-500 border border-green-500/20' : 'bg-red-500/10 text-red-500 border border-red-500/20'}`}>
                      {product.inStock ? T.inStock : T.outOfStockLabel}
                    </span>
                  </td>
                  <td className="px-6 py-4">
                    <div className={`flex items-center gap-3 ${isRTL ? "justify-start flex-row-reverse" : "justify-end"}`}>
                      <button className="text-gray-400 hover:text-white transition-colors"><Edit className="w-4 h-4" /></button>
                      <button onClick={() => handleDelete(product.id)} className="text-gray-400 hover:text-destructive transition-colors"><Trash2 className="w-4 h-4" /></button>
                    </div>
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
