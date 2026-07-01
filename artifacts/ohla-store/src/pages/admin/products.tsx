import { AdminLayout } from "@/components/admin-layout";
import {
  useListProducts, getListProductsQueryKey,
  useDeleteProduct, useCreateProduct, useUpdateProduct,
} from "@workspace/api-client-react";
import type { Product } from "@workspace/api-client-react";
import { formatPrice } from "@/lib/format";
import { Edit, Trash2, Plus, X, Package } from "lucide-react";
import { useQueryClient } from "@tanstack/react-query";
import { useToast } from "@/hooks/use-toast";
import { useLanguage } from "@/hooks/use-language";
import { useState } from "react";

const SIZES_OPTIONS = ["XS", "S", "M", "L", "XL", "XXL"];
const CATEGORIES = ["t-shirts", "hoodies", "shorts"];
const GENDERS = ["men", "women", "unisex"] as const;

type FormData = {
  name: string;
  description: string;
  price: string;
  originalPrice: string;
  category: string;
  gender: string;
  images: string;
  sizes: string[];
  colors: string;
  inStock: boolean;
  stockQuantity: string;
  featured: boolean;
  bestSeller: boolean;
};

function emptyForm(): FormData {
  return {
    name: "",
    description: "",
    price: "",
    originalPrice: "",
    category: "t-shirts",
    gender: "unisex",
    images: "",
    sizes: [],
    colors: "",
    inStock: true,
    stockQuantity: "0",
    featured: false,
    bestSeller: false,
  };
}

function productToForm(p: Product): FormData {
  return {
    name: p.name,
    description: p.description ?? "",
    price: String(p.price),
    originalPrice: p.originalPrice != null ? String(p.originalPrice) : "",
    category: p.category,
    gender: p.gender,
    images: p.images.join("\n"),
    sizes: p.sizes,
    colors: p.colors.join("\n"),
    inStock: p.inStock,
    stockQuantity: String((p as any).stockQuantity ?? 0),
    featured: p.featured ?? false,
    bestSeller: p.bestSeller ?? false,
  };
}

export default function AdminProducts() {
  const queryClient = useQueryClient();
  const { toast } = useToast();
  const { T, lang } = useLanguage();
  const isRTL = lang === "ar";

  const [modal, setModal] = useState<{ open: boolean; editing: Product | null }>({ open: false, editing: null });
  const [form, setForm] = useState<FormData>(emptyForm());
  const [saving, setSaving] = useState(false);

  const { data: products, isLoading } = useListProducts(undefined, {
    query: { queryKey: getListProductsQueryKey() }
  });

  const deleteMutation = useDeleteProduct();
  const createMutation = useCreateProduct();
  const updateMutation = useUpdateProduct();

  const openAdd = () => {
    setForm(emptyForm());
    setModal({ open: true, editing: null });
  };

  const openEdit = (p: Product) => {
    setForm(productToForm(p));
    setModal({ open: true, editing: p });
  };

  const closeModal = () => setModal({ open: false, editing: null });

  const handleDelete = (id: number) => {
    if (!confirm(lang === "ar" ? "هل أنت متأكد من حذف هذا المنتج؟" : "Delete this product?")) return;
    deleteMutation.mutate({ id }, {
      onSuccess: () => {
        toast({ title: lang === "ar" ? "تم حذف المنتج" : "Product deleted" });
        queryClient.invalidateQueries({ queryKey: getListProductsQueryKey() });
      }
    });
  };

  const toggleSize = (s: string) => {
    setForm(f => ({
      ...f,
      sizes: f.sizes.includes(s) ? f.sizes.filter(x => x !== s) : [...f.sizes, s],
    }));
  };

  const handleSave = async () => {
    if (!form.name.trim() || !form.price) {
      toast({ title: lang === "ar" ? "الاسم والسعر مطلوبان" : "Name and price are required", variant: "destructive" });
      return;
    }
    setSaving(true);
    const payload = {
      name: form.name.trim(),
      description: form.description.trim() || undefined,
      price: parseFloat(form.price),
      originalPrice: form.originalPrice ? parseFloat(form.originalPrice) : null,
      category: form.category,
      gender: form.gender,
      images: form.images.split("\n").map(s => s.trim()).filter(Boolean),
      sizes: form.sizes,
      colors: form.colors.split("\n").map(s => s.trim()).filter(Boolean),
      inStock: form.inStock,
      stockQuantity: parseInt(form.stockQuantity || "0", 10),
      featured: form.featured,
      bestSeller: form.bestSeller,
    };

    try {
      if (modal.editing) {
        await updateMutation.mutateAsync({ id: modal.editing.id, data: payload });
        toast({ title: lang === "ar" ? "تم تحديث المنتج" : "Product updated" });
      } else {
        await createMutation.mutateAsync({ data: payload });
        toast({ title: lang === "ar" ? "تم إضافة المنتج" : "Product added" });
      }
      queryClient.invalidateQueries({ queryKey: getListProductsQueryKey() });
      closeModal();
    } catch {
      toast({ title: lang === "ar" ? "حدث خطأ" : "Something went wrong", variant: "destructive" });
    } finally {
      setSaving(false);
    }
  };

  const inputCls = "w-full bg-black border border-white/10 text-white px-4 py-2.5 text-sm focus:outline-none focus:border-primary transition-colors placeholder-gray-600";
  const labelCls = `block text-xs uppercase tracking-widest text-gray-400 mb-1.5 ${isRTL ? "text-right" : ""}`;

  return (
    <AdminLayout>
      <div className="p-10" style={isRTL ? { fontFamily: "'Cairo', sans-serif" } : undefined}>
        <div className={`flex justify-between items-end mb-8 ${isRTL ? "flex-row-reverse" : ""}`}>
          <h1 className="font-serif text-3xl tracking-wide">{T.adminProducts}</h1>
          <button
            onClick={openAdd}
            className="flex items-center gap-2 bg-primary text-black hover:bg-primary/90 px-4 py-2 text-sm font-medium uppercase tracking-widest transition-colors"
          >
            <Plus className="w-4 h-4" /> {T.addProduct}
          </button>
        </div>

        <div className="bg-card border border-white/5 overflow-hidden">
          <table className={`w-full text-sm ${isRTL ? "text-right" : "text-left"}`}>
            <thead className="bg-black/50 border-b border-white/5 text-gray-400 uppercase tracking-widest text-xs">
              <tr>
                <th className="px-6 py-4 font-normal">{T.adminProducts}</th>
                <th className="px-6 py-4 font-normal">{T.category}</th>
                <th className="px-6 py-4 font-normal">{T.price}</th>
                <th className="px-6 py-4 font-normal">{T.stockQuantity}</th>
                <th className="px-6 py-4 font-normal">{T.stock}</th>
                <th className={`px-6 py-4 font-normal ${isRTL ? "text-left" : "text-right"}`}>{T.actions}</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-white/5">
              {isLoading ? (
                <tr><td colSpan={6} className="px-6 py-8 text-center text-gray-500">{T.loading}</td></tr>
              ) : products?.length === 0 ? (
                <tr><td colSpan={6} className="px-6 py-12 text-center">
                  <Package className="w-10 h-10 text-gray-600 mx-auto mb-3" />
                  <p className="text-gray-500">{T.noProducts2}</p>
                </td></tr>
              ) : products?.map(product => (
                <tr key={product.id} className="hover:bg-white/5 transition-colors">
                  <td className="px-6 py-4">
                    <div className={`flex items-center gap-4 ${isRTL ? "flex-row-reverse" : ""}`}>
                      <div className="w-10 aspect-[3/4] bg-muted flex-shrink-0 overflow-hidden">
                        {product.images[0]
                          ? <img src={product.images[0]} className="w-full h-full object-cover" />
                          : <div className="w-full h-full bg-white/5 flex items-center justify-center"><Package className="w-4 h-4 text-gray-600" /></div>
                        }
                      </div>
                      <div>
                        <p className="font-medium text-white">{product.name}</p>
                        {product.featured && <span className="text-[10px] text-primary uppercase tracking-widest">{T.featured}</span>}
                      </div>
                    </div>
                  </td>
                  <td className="px-6 py-4 text-gray-400 capitalize">{product.category}</td>
                  <td className="px-6 py-4 text-primary font-medium">
                    {formatPrice(product.price)}
                    {product.originalPrice && (
                      <span className="block text-xs text-gray-600 line-through">{formatPrice(product.originalPrice)}</span>
                    )}
                  </td>
                  <td className="px-6 py-4 text-white font-medium">
                    {(product as any).stockQuantity ?? 0}
                  </td>
                  <td className="px-6 py-4">
                    <span className={`px-2 py-1 text-xs rounded-full ${product.inStock
                      ? 'bg-green-500/10 text-green-500 border border-green-500/20'
                      : 'bg-red-500/10 text-red-500 border border-red-500/20'}`}>
                      {product.inStock ? T.inStock : T.outOfStockLabel}
                    </span>
                  </td>
                  <td className="px-6 py-4">
                    <div className={`flex items-center gap-3 ${isRTL ? "justify-start flex-row-reverse" : "justify-end"}`}>
                      <button onClick={() => openEdit(product)} className="text-gray-400 hover:text-white transition-colors">
                        <Edit className="w-4 h-4" />
                      </button>
                      <button onClick={() => handleDelete(product.id)} className="text-gray-400 hover:text-red-400 transition-colors">
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Add / Edit Modal */}
      {modal.open && (
        <div className="fixed inset-0 z-50 flex">
          {/* Backdrop */}
          <div className="absolute inset-0 bg-black/80 backdrop-blur-sm" onClick={closeModal} />

          {/* Drawer */}
          <div
            className={`relative ml-auto w-full max-w-xl h-full bg-[#0a0a0a] border-l border-white/10 flex flex-col overflow-hidden`}
            style={isRTL ? { fontFamily: "'Cairo', sans-serif", direction: "rtl", marginLeft: 0, marginRight: "auto", borderLeft: "none", borderRight: "1px solid rgba(255,255,255,0.1)" } : undefined}
          >
            {/* Header */}
            <div className={`flex items-center justify-between px-8 py-6 border-b border-white/10 flex-shrink-0 ${isRTL ? "flex-row-reverse" : ""}`}>
              <h2 className="font-serif text-xl tracking-wide">
                {modal.editing ? T.editProduct : T.addProduct}
              </h2>
              <button onClick={closeModal} className="text-gray-500 hover:text-white transition-colors">
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Form */}
            <div className="flex-1 overflow-y-auto px-8 py-6 space-y-5">
              {/* Name */}
              <div>
                <label className={labelCls}>{T.productName}</label>
                <input
                  className={inputCls}
                  value={form.name}
                  onChange={e => setForm(f => ({ ...f, name: e.target.value }))}
                  placeholder={lang === "ar" ? "مثال: هودي أسود" : "e.g. Black Hoodie"}
                />
              </div>

              {/* Description */}
              <div>
                <label className={labelCls}>{T.description}</label>
                <textarea
                  className={`${inputCls} resize-none`}
                  rows={2}
                  value={form.description}
                  onChange={e => setForm(f => ({ ...f, description: e.target.value }))}
                />
              </div>

              {/* Price + Original Price */}
              <div className={`grid grid-cols-2 gap-4`}>
                <div>
                  <label className={labelCls}>{T.price} (OMR)</label>
                  <input
                    type="number"
                    step="0.001"
                    min="0"
                    className={inputCls}
                    value={form.price}
                    onChange={e => setForm(f => ({ ...f, price: e.target.value }))}
                    placeholder="0.000"
                  />
                </div>
                <div>
                  <label className={labelCls}>{T.originalPrice}</label>
                  <input
                    type="number"
                    step="0.001"
                    min="0"
                    className={inputCls}
                    value={form.originalPrice}
                    onChange={e => setForm(f => ({ ...f, originalPrice: e.target.value }))}
                    placeholder="0.000"
                  />
                </div>
              </div>

              {/* Category + Gender */}
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className={labelCls}>{T.category}</label>
                  <select
                    className={`${inputCls} cursor-pointer`}
                    value={form.category}
                    onChange={e => setForm(f => ({ ...f, category: e.target.value }))}
                  >
                    {CATEGORIES.map(c => (
                      <option key={c} value={c} className="bg-black">{c}</option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className={labelCls}>{T.gender}</label>
                  <select
                    className={`${inputCls} cursor-pointer`}
                    value={form.gender}
                    onChange={e => setForm(f => ({ ...f, gender: e.target.value }))}
                  >
                    {GENDERS.map(g => (
                      <option key={g} value={g} className="bg-black">
                        {g === "men" ? T.men : g === "women" ? T.women : T.unisex}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              {/* Stock Quantity + inStock */}
              <div className="grid grid-cols-2 gap-4 items-end">
                <div>
                  <label className={labelCls}>{T.stockQuantity}</label>
                  <input
                    type="number"
                    min="0"
                    className={inputCls}
                    value={form.stockQuantity}
                    onChange={e => setForm(f => ({ ...f, stockQuantity: e.target.value }))}
                    placeholder="0"
                  />
                </div>
                <div className="flex items-center gap-3 pb-2.5">
                  <input
                    type="checkbox"
                    id="inStock"
                    checked={form.inStock}
                    onChange={e => setForm(f => ({ ...f, inStock: e.target.checked }))}
                    className="w-4 h-4 accent-primary cursor-pointer"
                  />
                  <label htmlFor="inStock" className="text-sm text-gray-300 cursor-pointer">{T.inStock}</label>
                </div>
              </div>

              {/* Images */}
              <div>
                <label className={labelCls}>{T.images}</label>
                <textarea
                  className={`${inputCls} resize-none`}
                  rows={3}
                  value={form.images}
                  onChange={e => setForm(f => ({ ...f, images: e.target.value }))}
                  placeholder={lang === "ar" ? "https://example.com/image1.jpg" : "https://example.com/image1.jpg"}
                />
              </div>

              {/* Sizes */}
              <div>
                <label className={labelCls}>{T.sizes}</label>
                <div className={`flex flex-wrap gap-2 mt-1 ${isRTL ? "flex-row-reverse" : ""}`}>
                  {SIZES_OPTIONS.map(s => (
                    <button
                      key={s}
                      type="button"
                      onClick={() => toggleSize(s)}
                      className={`px-3 py-1.5 text-xs border transition-colors ${
                        form.sizes.includes(s)
                          ? "border-primary text-primary bg-primary/10"
                          : "border-white/10 text-gray-400 hover:border-white/30"
                      }`}
                    >
                      {s}
                    </button>
                  ))}
                </div>
              </div>

              {/* Colors */}
              <div>
                <label className={labelCls}>{T.colors}</label>
                <textarea
                  className={`${inputCls} resize-none`}
                  rows={2}
                  value={form.colors}
                  onChange={e => setForm(f => ({ ...f, colors: e.target.value }))}
                  placeholder={lang === "ar" ? "أسود\nأبيض" : "Black\nWhite"}
                />
              </div>

              {/* Flags */}
              <div className={`flex gap-6 ${isRTL ? "flex-row-reverse" : ""}`}>
                <label className="flex items-center gap-2 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={form.featured}
                    onChange={e => setForm(f => ({ ...f, featured: e.target.checked }))}
                    className="w-4 h-4 accent-primary"
                  />
                  <span className="text-sm text-gray-300">{T.featured}</span>
                </label>
                <label className="flex items-center gap-2 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={form.bestSeller}
                    onChange={e => setForm(f => ({ ...f, bestSeller: e.target.checked }))}
                    className="w-4 h-4 accent-primary"
                  />
                  <span className="text-sm text-gray-300">{T.bestSellerLabel}</span>
                </label>
              </div>
            </div>

            {/* Footer */}
            <div className={`px-8 py-5 border-t border-white/10 flex gap-3 flex-shrink-0 ${isRTL ? "flex-row-reverse" : ""}`}>
              <button
                onClick={handleSave}
                disabled={saving}
                className="flex-1 bg-primary text-black py-3 text-sm font-medium uppercase tracking-widest hover:bg-primary/90 transition-colors disabled:opacity-60"
              >
                {saving ? "..." : T.saveProduct}
              </button>
              <button
                onClick={closeModal}
                className="px-6 py-3 border border-white/10 text-gray-400 text-sm hover:text-white hover:border-white/30 transition-colors"
              >
                {T.cancel}
              </button>
            </div>
          </div>
        </div>
      )}
    </AdminLayout>
  );
}
