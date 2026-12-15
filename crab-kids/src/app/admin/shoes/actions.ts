"use server";

import { z } from "zod";
import { revalidatePath } from "next/cache";
import { db } from "@/lib/db";
import { requireAdmin } from "@/lib/auth";
import { shoeSchema } from "@/lib/validators";
import { slugify } from "@/lib/format";
import { redirect } from "next/navigation";

const idSchema = z.string().min(1).max(100);

export async function toggleShoeActive(formData: FormData) {
  await requireAdmin();

  const parsed = idSchema.safeParse(formData.get("id"));
  if (!parsed.success) throw new Error("Invalid shoe ID");

  const shoe = await db.shoe.findUnique({
    where: { id: parsed.data },
    select: { isActive: true, slug: true },
  });
  if (!shoe) throw new Error("Shoe not found");

  await db.shoe.update({
    where: { id: parsed.data },
    data: { isActive: !shoe.isActive },
  });

  revalidatePath("/");
  revalidatePath("/admin/shoes");
  revalidatePath(`/shoes/${shoe.slug}`);
}

export async function deleteShoe(formData: FormData) {
  await requireAdmin();

  const parsed = idSchema.safeParse(formData.get("id"));
  if (!parsed.success) throw new Error("Invalid shoe ID");

  const shoe = await db.shoe.findUnique({
    where: { id: parsed.data },
    select: { slug: true },
  });
  if (!shoe) throw new Error("Shoe not found");

  await db.shoe.delete({ where: { id: parsed.data } });

  revalidatePath("/");
  revalidatePath("/admin/shoes");
  revalidatePath(`/shoes/${shoe.slug}`);
}

export async function toggleVariantStock(formData: FormData) {
  await requireAdmin();

  const variantId = idSchema.safeParse(formData.get("variantId"));
  if (!variantId.success) throw new Error("Invalid variant ID");

  const inStockValue = String(formData.get("inStock"));
  if (inStockValue !== "true" && inStockValue !== "false") {
    throw new Error("Invalid stock value");
  }

  const variant = await db.variant.findUnique({
    where: { id: variantId.data },
    select: { shoe: { select: { slug: true } } },
  });
  if (!variant) throw new Error("Size not found");

  await db.variant.update({
    where: { id: variantId.data },
    data: { inStock: inStockValue !== "true" },
  });

  revalidatePath("/");
  revalidatePath("/admin/shoes");
  revalidatePath(`/shoes/${variant.shoe.slug}`);
}

export type ShoeFormValues = {
  id?: string;
  name: string;
  description: string;
  price: string;
  gender: "BOYS" | "GIRLS";
  color: string;
  fastening: "VELCRO" | "LACE" | "BUCKLE";
  material: string;
  images: string[];
  isActive: boolean;
  sizes: Array<{ size: number; inStock: boolean }>;
};

export type ShoeFormState = {
  values: ShoeFormValues;
  errors: Record<string, string>;
  generalError?: string;
};

const emptyValues: ShoeFormValues = {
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
};

export async function saveShoe(
  previousState: ShoeFormState,
  formData: FormData,
): Promise<ShoeFormState> {
  await requireAdmin();

  const id = typeof formData.get("id") === "string" ? String(formData.get("id")) : "";
  let sizes: Array<{ size: number; inStock: boolean }> = [];
  let images: string[] = [];

  try {
    const parsedSizes = JSON.parse(String(formData.get("sizes") ?? "[]"));
    if (Array.isArray(parsedSizes)) {
      sizes = parsedSizes
        .filter((item) => item && typeof item === "object")
        .map((item) => ({
          size: Number(item.size),
          inStock: Boolean(item.inStock),
        }));
    }
  } catch {
    return {
      values: { ...emptyValues, id: id || undefined },
      errors: { sizes: "Sizes must be valid." },
    };
  }

  try {
    const parsedImages = JSON.parse(String(formData.get("images") ?? "[]"));
    if (Array.isArray(parsedImages)) {
      images = parsedImages.filter((url): url is string => typeof url === "string");
    }
  } catch {
    images = [];
  }

  const values: ShoeFormValues = {
    id: id || undefined,
    name: String(formData.get("name") ?? ""),
    description: String(formData.get("description") ?? ""),
    price: String(formData.get("price") ?? ""),
    gender: formData.get("gender") === "GIRLS" ? "GIRLS" : "BOYS",
    color: String(formData.get("color") ?? ""),
    fastening:
      formData.get("fastening") === "LACE"
        ? "LACE"
        : formData.get("fastening") === "BUCKLE"
          ? "BUCKLE"
          : "VELCRO",
    material: String(formData.get("material") ?? ""),
    images,
    isActive: formData.get("isActive") === "true",
    sizes,
  };

  const parsed = shoeSchema.safeParse({
    name: values.name,
    description: values.description || undefined,
    price: values.price,
    gender: values.gender,
    color: values.color,
    fastening: values.fastening,
    material: values.material || undefined,
    images,
    isActive: values.isActive,
  });

  if (!parsed.success) {
    const errors: Record<string, string> = {};
    for (const issue of parsed.error.issues) {
      const key = String(issue.path[0] ?? "form");
      if (!errors[key]) errors[key] = issue.message;
    }
    return { values, errors };
  }

  const invalidSizes = sizes.filter(
    (item) => !Number.isInteger(item.size) || item.size < 10 || item.size > 60,
  );
  if (invalidSizes.length) {
    return { values, errors: { sizes: "EU sizes must be whole numbers from 10 to 60." } };
  }

  const uniqueSizes = new Set(sizes.map((item) => item.size));
  if (uniqueSizes.size !== sizes.length) {
    return { values, errors: { sizes: "Each EU size may be added only once." } };
  }

  try {
    let savedSlug = "";

    await db.$transaction(async (tx) => {
      const existing = id
        ? await tx.shoe.findUnique({
            where: { id },
            select: { slug: true, name: true },
          })
        : null;
      if (id && !existing) throw new Error("Shoe not found");

      const nameChanged = !existing || existing.name !== parsed.data.name;
      let baseSlug = existing?.slug ?? slugify(parsed.data.name);

      if (nameChanged) {
        baseSlug = slugify(parsed.data.name);
      }

      let slug = baseSlug;
      if (nameChanged || !existing) {
        for (let suffix = 2; suffix < 100; suffix++) {
          const duplicate = await tx.shoe.findFirst({
            where: { slug, ...(id ? { id: { not: id } } : {}) },
            select: { id: true },
          });
          if (!duplicate) break;
          slug = `${baseSlug}-${suffix}`;
        }
      }
      savedSlug = slug;

      const shoeData = {
        name: parsed.data.name,
        description: parsed.data.description ?? null,
        price: parsed.data.price,
        gender: parsed.data.gender,
        color: parsed.data.color,
        fastening: parsed.data.fastening,
        material: parsed.data.material ?? null,
        images,
        isActive: parsed.data.isActive,
      };

      const shoe = existing
        ? await tx.shoe.update({
            where: { id },
            data: { ...shoeData, slug },
          })
        : await tx.shoe.create({
            data: { ...shoeData, slug },
          });

      const sizeNumbers = sizes.map((item) => item.size);
      if (sizeNumbers.length) {
        await tx.variant.deleteMany({
          where: { shoeId: shoe.id, size: { notIn: sizeNumbers } },
        });
      } else {
        await tx.variant.deleteMany({ where: { shoeId: shoe.id } });
      }

      for (const item of sizes) {
        await tx.variant.upsert({
          where: {
            shoeId_size: { shoeId: shoe.id, size: item.size },
          },
          create: { shoeId: shoe.id, size: item.size, inStock: item.inStock },
          update: { inStock: item.inStock },
        });
      }
    });

    revalidatePath("/");
    revalidatePath("/admin/shoes");
    revalidatePath(`/shoes/${savedSlug}`);
  } catch (error) {
    return {
      values,
      errors: {},
      generalError:
        error instanceof Error ? error.message : "The shoe could not be saved.",
    };
  }

  redirect(id ? `/admin/shoes/${id}` : "/admin/shoes");
}
