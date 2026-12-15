import { db } from "@/lib/db";

export type ShoeFilters = {
  gender?: "BOYS" | "GIRLS";
  color?: string;
  fastening?: "VELCRO" | "LACE" | "BUCKLE";
  size?: number;
};

export async function listShoes(filters: ShoeFilters = {}) {
  return db.shoe.findMany({
    where: {
      isActive: true,
      gender: filters.gender,
      color: filters.color,
      fastening: filters.fastening,
      ...(filters.size
        ? { variants: { some: { size: filters.size, inStock: true } } }
        : {}),
    },
    include: { variants: { orderBy: { size: "asc" } } },
    orderBy: { createdAt: "desc" },
  });
}

export async function getShoeBySlug(slug: string) {
  return db.shoe.findUnique({
    where: { slug },
    include: { variants: { orderBy: { size: "asc" } } },
  });
}

export async function listAllShoes() {
  return db.shoe.findMany({
    include: { variants: { orderBy: { size: "asc" } } },
    orderBy: { createdAt: "desc" },
  });
}

export async function listFilterOptions() {
  const [colors, sizes] = await Promise.all([
    db.shoe.findMany({
      where: { isActive: true },
      distinct: ["color"],
      select: { color: true },
      orderBy: { color: "asc" },
    }),
    db.variant.findMany({
      where: { inStock: true, shoe: { isActive: true } },
      distinct: ["size"],
      select: { size: true },
      orderBy: { size: "asc" },
    }),
  ]);

  return {
    colors: colors.map(({ color }) => color),
    sizes: sizes.map(({ size }) => size),
  };
}

export async function setVariantStock(variantId: string, inStock: boolean) {
  return db.variant.update({ where: { id: variantId }, data: { inStock } });
}
