import { PrismaClient, Gender, Fastening } from "@prisma/client";

const prisma = new PrismaClient();

const shoes = [
  { name: "Classic Black Velcro", color: "Black", gender: Gender.BOYS, fastening: Fastening.VELCRO, price: 1800, sizes: [24, 25, 26, 27, 28, 29, 30] },
  { name: "Black Lace-Up Leather", color: "Black", gender: Gender.BOYS, fastening: Fastening.LACE, price: 2600, sizes: [32, 33, 34, 35, 36, 37, 38] },
  { name: "Black Buckle Mary Jane", color: "Black", gender: Gender.GIRLS, fastening: Fastening.BUCKLE, price: 2300, sizes: [28, 29, 30, 31, 32, 33, 34] },
  { name: "Brown Velcro School Shoe", color: "Brown", gender: Gender.BOYS, fastening: Fastening.VELCRO, price: 2100, sizes: [27, 28, 29, 30, 31, 32, 33] },
  { name: "Navy Lace-Up", color: "Navy", gender: Gender.BOYS, fastening: Fastening.LACE, price: 3200, sizes: [36, 37, 38, 39, 40, 41, 42] },
  { name: "Black Slip-On Girls", color: "Black", gender: Gender.GIRLS, fastening: Fastening.LACE, price: 2400, sizes: [31, 32, 33, 34, 35, 36, 37] },
];

const slugify = (s: string) =>
  s.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/(^-|-$)/g, "");

async function main() {
  await prisma.shoe.deleteMany();

  for (const s of shoes) {
    await prisma.shoe.create({
      data: {
        name: s.name,
        slug: slugify(s.name),
        description: s.name + " - durable school shoe from Crab Kids.",
        price: s.price,
        gender: s.gender,
        color: s.color,
        fastening: s.fastening,
        images: [],
        variants: {
          create: s.sizes.map((size) => ({ size, inStock: size % 5 !== 0 })),
        },
      },
    });
  }
  console.log("Seeded " + shoes.length + " shoes.");
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(() => prisma.$disconnect());
