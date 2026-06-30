import { AdminLayout } from "@/components/admin-layout";
import { useListUsers, getListUsersQueryKey } from "@workspace/api-client-react";
import { format } from "date-fns";
import { useLanguage } from "@/hooks/use-language";

export default function AdminCustomers() {
  const { T, lang } = useLanguage();
  const isRTL = lang === "ar";

  const { data: users, isLoading } = useListUsers({
    query: { queryKey: getListUsersQueryKey() }
  });

  return (
    <AdminLayout>
      <div className="p-10" style={isRTL ? { fontFamily: "'Cairo', sans-serif" } : undefined}>
        <h1 className={`font-serif text-3xl mb-8 tracking-wide ${isRTL ? "text-right" : ""}`}>{T.adminCustomers}</h1>

        <div className="bg-card border border-white/5 overflow-hidden">
          <table className={`w-full text-sm ${isRTL ? "text-right" : "text-left"}`}>
            <thead className="bg-black/50 border-b border-white/5 text-gray-400 uppercase tracking-widest text-xs">
              <tr>
                <th className="px-6 py-4 font-normal">{T.name}</th>
                <th className="px-6 py-4 font-normal">{T.email}</th>
                <th className="px-6 py-4 font-normal">{T.role}</th>
                <th className="px-6 py-4 font-normal">{T.date}</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-white/5">
              {isLoading ? (
                <tr><td colSpan={4} className="px-6 py-8 text-center text-gray-500">{T.loading}</td></tr>
              ) : users?.length === 0 ? (
                <tr><td colSpan={4} className="px-6 py-8 text-center text-gray-500">{T.noCustomers}</td></tr>
              ) : users?.map(user => (
                <tr key={user.id} className="hover:bg-white/5 transition-colors" data-testid={`row-user-${user.id}`}>
                  <td className="px-6 py-4 text-white font-medium">{user.name}</td>
                  <td className="px-6 py-4 text-gray-400">{user.email}</td>
                  <td className="px-6 py-4">
                    <span className={`px-2 py-1 text-xs rounded-full border
                      ${user.role === 'admin' ? 'bg-primary/10 text-primary border-primary/20' : 'bg-white/5 text-gray-400 border-white/10'}
                    `}>
                      {user.role}
                    </span>
                  </td>
                  <td className="px-6 py-4 text-gray-400">{format(new Date(user.createdAt), 'MMM dd, yyyy')}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </AdminLayout>
  );
}
