import { requireAdmin } from "@/lib/auth";
import { listAllShoes } from "@/services/shoe.service";
import { formatPrice } from "@/lib/format";
import { ShoeActions } from "@/components/admin/ShoeActions";
import { QuickStockButtons } from "@/components/admin/QuickStockButtons";
import Link from "next/link";

export default async function Page() {
  await requireAdmin();
  const shoes = await listAllShoes();

  return (
    <main className="mx-auto max-w-5xl p-4 sm:p-6">
      <div className="mb-5 flex items-center justify-between gap-4">
        <h1 className="text-2xl font-bold text-gray-900">Manage Shoes</h1>
        <Link
          href="/admin/shoes/new"
          className="rounded-md bg-blue-700 px-4 py-2 text-sm font-semibold text-white hover:bg-blue-800 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600 focus-visible:ring-offset-2"
        >
          Add shoe
        </Link>
      </div>

      <div className="overflow-x-auto rounded-lg border border-gray-200 bg-white">
        <table className="min-w-full divide-y divide-gray-200">
          <thead className="bg-gray-50">
            <tr>
              <th className="px-4 py-3 text-left text-xs font-semibold uppercase tracking-wide text-gray-700">Name</th>
              <th className="px-4 py-3 text-left text-xs font-semibold uppercase tracking-wide text-gray-700">Price</th>
              <th className="px-4 py-3 text-left text-xs font-semibold uppercase tracking-wide text-gray-700">Status</th>
              <th className="px-4 py-3 text-left text-xs font-semibold uppercase tracking-wide text-gray-700">Sizes in stock</th>
              <th className="px-4 py-3 text-right text-xs font-semibold uppercase tracking-wide text-gray-700">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-200">
            {shoes.map((shoe) => {
              return (
                <tr key={shoe.id}>
                  <td className="px-4 py-3 text-sm font-medium text-gray-900">{shoe.name}</td>
                  <td className="px-4 py-3 text-sm text-gray-700">{formatPrice(shoe.price)}</td>
                  <td className="px-4 py-3 text-sm">
                    <span className={shoe.isActive ? "font-medium text-green-700" : "font-medium text-gray-600"}>
                      {shoe.isActive ? "Active" : "Hidden"}
                    </span>
                  </td>
                  <td className="px-4 py-3 text-sm text-gray-700">
                    <QuickStockButtons variants={shoe.variants} />
                  </td>
                  <td className="px-4 py-3">
                    <div className="flex justify-end">
                      <ShoeActions id={shoe.id} isActive={shoe.isActive} />
                    </div>
                  </td>
                </tr>
              );
            })}
            {shoes.length === 0 ? (
              <tr>
                <td colSpan={5} className="px-4 py-8 text-center text-sm text-gray-600">
                  No shoes found.
                </td>
              </tr>
            ) : null}
          </tbody>
        </table>
      </div>
    </main>
  );
}
