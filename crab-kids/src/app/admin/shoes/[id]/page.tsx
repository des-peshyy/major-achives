import { requireAdmin } from "@/lib/auth";
import { db } from "@/lib/db";
import { notFound } from "next/navigation";
import { ShoeForm } from "@/components/admin/ShoeForm";

export default async function EditShoePage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  await requireAdmin();
  const { id } = await params;
  const shoe = await db.shoe.findUnique({
    where: { id },
    include: { variants: { orderBy: { size: "asc" } } },
  });
  if (!shoe) notFound();

  return (
    <main className="mx-auto max-w-3xl p-4 sm:p-6">
      <h1 className="mb-6 text-2xl font-bold text-gray-900">Edit Shoe</h1>
      <ShoeForm
        initial={{
          id: shoe.id,
          name: shoe.name,
          description: shoe.description ?? "",
          price: String(shoe.price),
          gender: shoe.gender,
          color: shoe.color,
          fastening: shoe.fastening,
          material: shoe.material ?? "",
          images: shoe.images,
          isActive: shoe.isActive,
          sizes: shoe.variants.map((variant) => ({
            size: variant.size,
            inStock: variant.inStock,
          })),
        }}
      />
    </main>
  );
}
