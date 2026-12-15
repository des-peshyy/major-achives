import { requireAdmin } from "@/lib/auth";
import { ShoeForm } from "@/components/admin/ShoeForm";
import type { ShoeFormValues } from "@/app/admin/shoes/actions";

export default async function Page() {
  await requireAdmin();

  return (
    <main className="mx-auto max-w-3xl p-4 sm:p-6">
      <h1 className="mb-6 text-2xl font-bold text-gray-900">Add Shoe</h1>
      <ShoeForm
        initial={{
          name: "",
          description: "",
          price: "",
          gender: "BOYS",
          color: "",
          fastening: "VELCRO",
          material: "",
          images: [],
          isActive: true,
          sizes: [],
        } satisfies ShoeFormValues}
      />
    </main>
  );
}
