#!/usr/bin/env node
/*
 * Crab Kids - project scaffold (Node version, works on Windows/Mac/Linux)
 *
 * Usage:   node setup-crab-kids.js
 * Needs:   Node.js 20+, internet access.
 *
 * Where to run it:
 *   - Inside your existing crab-kids folder (e.g. VS Code terminal), OR
 *   - In the folder that CONTAINS crab-kids, OR
 *   - In an empty folder with no crab-kids yet (it creates the app).
 *
 * It is safe to re-run: existing files are never overwritten.
 */

"use strict";

const fs = require("fs");
const path = require("path");
const { execSync } = require("child_process");

const APP = "crab-kids";

const log = (m) => console.log("\n>>> " + m);
const fail = (m) => {
  console.error("\nERROR: " + m);
  process.exit(1);
};

// ---------- checks ----------
const major = parseInt(process.versions.node.split(".")[0], 10);
if (major < 20) fail("Node 20+ is required (you have " + process.version + "). Get it from https://nodejs.org");

function run(cmd, cwd) {
  try {
    execSync(cmd, { cwd: cwd, stdio: "inherit" });
  } catch (e) {
    fail(
      "Command failed: " + cmd +
        "\nRead the error messages above this line, then run this script again." +
        "\nIt is safe to re-run. If you are stuck, copy the last 15 lines and ask for help."
    );
  }
}

function isNextApp(dir) {
  try {
    const p = JSON.parse(fs.readFileSync(path.join(dir, "package.json"), "utf8"));
    return Boolean((p.dependencies && p.dependencies.next) || (p.devDependencies && p.devDependencies.next));
  } catch (e) {
    return false;
  }
}

// ---------- 1. find or create the Next.js app ----------
const cwd = process.cwd();
let root;

if (isNextApp(cwd)) {
  root = cwd;
  log("Using the Next.js app in the current folder.");
} else if (isNextApp(path.join(cwd, APP))) {
  root = path.join(cwd, APP);
  log("Using the existing '" + APP + "' folder.");
} else if (fs.existsSync(path.join(cwd, APP))) {
  fail("A folder named '" + APP + "' exists but is not a Next.js app. Rename or delete it, then run again.");
} else {
  log("Creating the Next.js app (this takes a few minutes)...");
  run(
    'npx --yes create-next-app@latest ' + APP +
      ' --typescript --tailwind --eslint --app --src-dir --import-alias "@/*" --use-npm --yes',
    cwd
  );
  root = path.join(cwd, APP);
}

// ---------- 2. install dependencies ----------
log("Installing dependencies...");
// Prisma is pinned to v6 for a simple, stable setup
run("npm install prisma@6 @prisma/client@6 zod bcryptjs jose", root);
// vitest is skipped on purpose: it clashes with the @types/node version in the starter
run("npm install -D tsx", root);

// ---------- helpers ----------
function write(rel, content) {
  const file = path.join(root, rel);
  if (fs.existsSync(file)) {
    console.log("  skip (already exists): " + rel);
    return;
  }
  fs.mkdirSync(path.dirname(file), { recursive: true });
  fs.writeFileSync(file, content.replace(/^\n/, ""));
  console.log("  created: " + rel);
}

const page = (title) => String.raw`
export default function Page() {
  return (
    <main className="mx-auto max-w-5xl p-6">
      <h1 className="text-2xl font-bold">${title}</h1>
    </main>
  );
}
`;

const component = (name) => String.raw`
export function ${name}() {
  return <div>${name}</div>;
}
`;

// ---------- 3. folders ----------
log("Creating folders...");
[
  "prisma/migrations",
  "public/images",
  "src/app/(shop)/shoes/[slug]",
  "src/app/(shop)/size-guide",
  "src/app/(shop)/contact",
  "src/app/admin/login",
  "src/app/admin/shoes/new",
  "src/app/admin/shoes/[id]",
  "src/app/api/shoes",
  "src/app/api/upload",
  "src/components/ui",
  "src/components/shoe",
  "src/components/layout",
  "src/components/whatsapp",
  "src/lib",
  "src/services",
  "src/types",
  "src/config",
  "tests/unit",
  "tests/e2e",
].forEach((d) => fs.mkdirSync(path.join(root, d), { recursive: true }));

["tests/unit/.gitkeep", "tests/e2e/.gitkeep", "public/images/.gitkeep"].forEach((f) => write(f, ""));

// The (shop) route group provides "/", so the default home page must go
const defaultHome = path.join(root, "src", "app", "page.tsx");
if (fs.existsSync(defaultHome)) {
  const txt = fs.readFileSync(defaultHome, "utf8");
  if (/next\.svg|create-next-app|get started/i.test(txt)) {
    fs.unlinkSync(defaultHome);
    console.log("  removed default src/app/page.tsx");
  } else {
    console.log("  WARNING: src/app/page.tsx looks customised. Delete it yourself, otherwise it clashes with src/app/(shop)/page.tsx");
  }
}

// ---------- 4. database ----------
log("Writing files...");

write("prisma/schema.prisma", String.raw`
generator client {
  provider = "prisma-client-js"
}

datasource db {
  provider = "postgresql"
  url      = env("DATABASE_URL")
}

enum Gender {
  BOYS
  GIRLS
  UNISEX
}

enum Fastening {
  VELCRO
  LACE
  BUCKLE
  SLIP_ON
}

enum AgeGroup {
  NURSERY
  LOWER_PRIMARY
  UPPER_PRIMARY
  HIGH_SCHOOL
}

model Shoe {
  id          String    @id @default(cuid())
  name        String
  slug        String    @unique
  description String?
  price       Int       // price in KES
  gender      Gender
  color       String
  fastening   Fastening
  ageGroup    AgeGroup
  material    String?
  school      String?   // optional: school this shoe is required for
  images      String[]
  isActive    Boolean   @default(true)
  variants    Variant[]
  createdAt   DateTime  @default(now())
  updatedAt   DateTime  @updatedAt
}

// Stock is tracked per size, not per shoe
model Variant {
  id      String  @id @default(cuid())
  shoeId  String
  shoe    Shoe    @relation(fields: [shoeId], references: [id], onDelete: Cascade)
  size    Int     // EU size
  inStock Boolean @default(true)

  @@unique([shoeId, size])
  @@index([shoeId])
}
`);

write("prisma/seed.ts", String.raw`
import { PrismaClient, Gender, Fastening, AgeGroup } from "@prisma/client";

const prisma = new PrismaClient();

const shoes = [
  { name: "Classic Black Velcro", color: "Black", gender: Gender.UNISEX, fastening: Fastening.VELCRO, ageGroup: AgeGroup.NURSERY, price: 1800, sizes: [24, 25, 26, 27, 28, 29, 30] },
  { name: "Black Lace-Up Leather", color: "Black", gender: Gender.BOYS, fastening: Fastening.LACE, ageGroup: AgeGroup.UPPER_PRIMARY, price: 2600, sizes: [32, 33, 34, 35, 36, 37, 38] },
  { name: "Black Buckle Mary Jane", color: "Black", gender: Gender.GIRLS, fastening: Fastening.BUCKLE, ageGroup: AgeGroup.LOWER_PRIMARY, price: 2300, sizes: [28, 29, 30, 31, 32, 33, 34] },
  { name: "Brown Velcro School Shoe", color: "Brown", gender: Gender.UNISEX, fastening: Fastening.VELCRO, ageGroup: AgeGroup.LOWER_PRIMARY, price: 2100, sizes: [27, 28, 29, 30, 31, 32, 33] },
  { name: "Navy Lace-Up", color: "Navy", gender: Gender.BOYS, fastening: Fastening.LACE, ageGroup: AgeGroup.HIGH_SCHOOL, price: 3200, sizes: [36, 37, 38, 39, 40, 41, 42] },
  { name: "Black Slip-On Girls", color: "Black", gender: Gender.GIRLS, fastening: Fastening.SLIP_ON, ageGroup: AgeGroup.UPPER_PRIMARY, price: 2400, sizes: [31, 32, 33, 34, 35, 36, 37] },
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
        ageGroup: s.ageGroup,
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
`);

// ---------- 5. config, lib, services, types ----------
write("src/config/site.ts", String.raw`
// Change business details here and the whole site updates.
export const siteConfig = {
  name: "Crab Kids",
  tagline: "School shoes built for active kids",
  phone: "+254700000000",
  whatsappNumber: process.env.NEXT_PUBLIC_WHATSAPP_NUMBER ?? "254700000000", // no "+" or spaces
  location: "Your shop address here",
  hours: "Mon-Sat, 8:00 AM - 6:00 PM",
  deliveryAreas: ["Your town here"],
  currency: "KES",
};
`);

write("src/lib/db.ts", String.raw`
import { PrismaClient } from "@prisma/client";

const globalForPrisma = globalThis as unknown as { prisma?: PrismaClient };

export const db = globalForPrisma.prisma ?? new PrismaClient();

if (process.env.NODE_ENV !== "production") globalForPrisma.prisma = db;
`);

write("src/lib/whatsapp.ts", String.raw`
import { siteConfig } from "@/config/site";

// Builds a WhatsApp link with the shoe and size pre-filled.
export function buildWhatsAppLink(shoeName: string, size?: number | string) {
  const sizePart = size ? ", size " + size : "";
  const message =
    "Hi " + siteConfig.name + ", I'd like to order: " + shoeName + sizePart + ".";
  return (
    "https://wa.me/" + siteConfig.whatsappNumber + "?text=" + encodeURIComponent(message)
  );
}
`);

write("src/lib/format.ts", String.raw`
export function formatPrice(amount: number) {
  return new Intl.NumberFormat("en-KE", {
    style: "currency",
    currency: "KES",
    maximumFractionDigits: 0,
  }).format(amount);
}

export function slugify(text: string) {
  return text.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/(^-|-$)/g, "");
}
`);

write("src/lib/validators.ts", String.raw`
import { z } from "zod";

export const shoeSchema = z.object({
  name: z.string().min(2),
  description: z.string().optional(),
  price: z.coerce.number().int().positive(),
  gender: z.enum(["BOYS", "GIRLS", "UNISEX"]),
  color: z.string().min(2),
  fastening: z.enum(["VELCRO", "LACE", "BUCKLE", "SLIP_ON"]),
  ageGroup: z.enum(["NURSERY", "LOWER_PRIMARY", "UPPER_PRIMARY", "HIGH_SCHOOL"]),
  material: z.string().optional(),
  school: z.string().optional(),
  images: z.array(z.string()).default([]),
  isActive: z.boolean().default(true),
});

export type ShoeInput = z.infer<typeof shoeSchema>;
`);

write("src/lib/auth.ts", String.raw`
// TODO: replace with real admin auth before going live
// (signed session cookie using "jose", password hash using "bcryptjs").
// This placeholder only compares against ADMIN_PASSWORD from .env.
export function verifyAdminPassword(input: string) {
  const expected = process.env.ADMIN_PASSWORD;
  return Boolean(expected) && input === expected;
}
`);

write("src/services/shoe.service.ts", String.raw`
import { db } from "@/lib/db";

export type ShoeFilters = {
  gender?: "BOYS" | "GIRLS" | "UNISEX";
  color?: string;
  fastening?: "VELCRO" | "LACE" | "BUCKLE" | "SLIP_ON";
  ageGroup?: "NURSERY" | "LOWER_PRIMARY" | "UPPER_PRIMARY" | "HIGH_SCHOOL";
  size?: number;
};

export async function listShoes(filters: ShoeFilters = {}) {
  return db.shoe.findMany({
    where: {
      isActive: true,
      gender: filters.gender,
      color: filters.color,
      fastening: filters.fastening,
      ageGroup: filters.ageGroup,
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

export async function setVariantStock(variantId: string, inStock: boolean) {
  return db.variant.update({ where: { id: variantId }, data: { inStock } });
}
`);

write("src/types/index.ts", String.raw`
export type { Shoe, Variant } from "@prisma/client";
`);

// ---------- 6. pages ----------
write("src/app/(shop)/page.tsx", page("Crab Kids School Shoes"));
write("src/app/(shop)/size-guide/page.tsx", page("Size Guide"));
write("src/app/(shop)/contact/page.tsx", page("Contact Us"));
write("src/app/admin/login/page.tsx", page("Admin Login"));
write("src/app/admin/shoes/page.tsx", page("Manage Shoes"));
write("src/app/admin/shoes/new/page.tsx", page("Add Shoe"));

write("src/app/(shop)/shoes/[slug]/page.tsx", String.raw`
import { notFound } from "next/navigation";
import { getShoeBySlug } from "@/services/shoe.service";
import { formatPrice } from "@/lib/format";

export const dynamic = "force-dynamic";

export default async function ShoePage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const shoe = await getShoeBySlug(slug);
  if (!shoe) notFound();

  return (
    <main className="mx-auto max-w-3xl p-6">
      <h1 className="text-2xl font-bold">{shoe.name}</h1>
      <p className="mt-2 text-lg">{formatPrice(shoe.price)}</p>
    </main>
  );
}
`);

write("src/app/admin/shoes/[id]/page.tsx", String.raw`
export default async function EditShoePage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  return (
    <main className="mx-auto max-w-3xl p-6">
      <h1 className="text-2xl font-bold">Edit Shoe</h1>
      <p className="text-sm text-gray-500">ID: {id}</p>
    </main>
  );
}
`);

write("src/app/admin/layout.tsx", String.raw`
// TODO: check the admin session here and redirect to /admin/login if missing.
export default function AdminLayout({ children }: { children: React.ReactNode }) {
  return <div className="min-h-screen bg-gray-50">{children}</div>;
}
`);

// ---------- 7. API routes ----------
write("src/app/api/shoes/route.ts", String.raw`
import { NextResponse } from "next/server";
import { listShoes } from "@/services/shoe.service";

export const dynamic = "force-dynamic";

export async function GET() {
  const shoes = await listShoes();
  return NextResponse.json(shoes);
}
`);

write("src/app/api/upload/route.ts", String.raw`
import { NextResponse } from "next/server";

// TODO: upload to Cloudinary / S3 and return the image URL.
export async function POST() {
  return NextResponse.json({ error: "Not implemented" }, { status: 501 });
}
`);

// ---------- 8. components ----------
write("src/components/whatsapp/WhatsAppButton.tsx", String.raw`
import { buildWhatsAppLink } from "@/lib/whatsapp";

export function WhatsAppButton({
  shoeName,
  size,
}: {
  shoeName: string;
  size?: number | string;
}) {
  return (
    <a
      href={buildWhatsAppLink(shoeName, size)}
      target="_blank"
      rel="noopener noreferrer"
      className="inline-block rounded-lg bg-green-600 px-5 py-3 font-semibold text-white hover:bg-green-700"
    >
      Order on WhatsApp
    </a>
  );
}
`);

[
  ["ui", "Button"],
  ["ui", "Input"],
  ["ui", "Badge"],
  ["ui", "Modal"],
  ["shoe", "ShoeCard"],
  ["shoe", "ShoeGrid"],
  ["shoe", "SizeSelector"],
  ["shoe", "Filters"],
  ["layout", "Header"],
  ["layout", "Footer"],
  ["layout", "MobileNav"],
].forEach((c) => write("src/components/" + c[0] + "/" + c[1] + ".tsx", component(c[1])));

// ---------- 9. env, gitignore, package.json ----------
log("Setting up .env, .gitignore and package.json...");

const envDefaults = [
  ["DATABASE_URL", '"postgresql://USER:PASSWORD@HOST:5432/crabkids?sslmode=require"', "PostgreSQL connection string (Neon or Supabase)"],
  ["ADMIN_PASSWORD", '"change-me"', "Admin login (temporary, replace with hashed auth)"],
  ["NEXT_PUBLIC_WHATSAPP_NUMBER", '"254700000000"', 'WhatsApp number, international format, no "+" or spaces'],
];

write(
  ".env.example",
  envDefaults.map((e) => "# " + e[2] + "\n" + e[0] + "=" + e[1] + "\n").join("\n")
);

// .env: create it, or add any missing keys without touching existing ones
const envPath = path.join(root, ".env");
let envText = fs.existsSync(envPath) ? fs.readFileSync(envPath, "utf8") : "";
let envChanged = false;
envDefaults.forEach((e) => {
  if (!new RegExp("^" + e[0] + "=", "m").test(envText)) {
    if (envText && !envText.endsWith("\n")) envText += "\n";
    envText += "# " + e[2] + "\n" + e[0] + "=" + e[1] + "\n";
    envChanged = true;
  }
});
if (envChanged) {
  fs.writeFileSync(envPath, envText);
  console.log("  updated: .env");
}

// create-next-app ignores ".env*"; keep .env.example tracked
const giPath = path.join(root, ".gitignore");
if (fs.existsSync(giPath)) {
  const gi = fs.readFileSync(giPath, "utf8");
  if (!gi.includes("!.env.example")) {
    fs.appendFileSync(giPath, "\n!.env.example\n");
  }
}

// package.json: scripts + prisma seed config
const pkgPath = path.join(root, "package.json");
const pkg = JSON.parse(fs.readFileSync(pkgPath, "utf8"));
pkg.prisma = { seed: "tsx prisma/seed.ts" };
pkg.scripts = Object.assign({}, pkg.scripts, {
  "db:migrate": "prisma migrate dev",
  "db:seed": "prisma db seed",
  "db:studio": "prisma studio",
  test: "vitest run",
});
fs.writeFileSync(pkgPath, JSON.stringify(pkg, null, 2) + "\n");

// ---------- 10. generate Prisma client ----------
log("Generating Prisma client...");
// Newer npm versions skip package install scripts until approved. Not fatal if unsupported.
try {
  execSync("npm install-scripts approve prisma @prisma/client @prisma/engines", { cwd: root, stdio: "inherit" });
} catch (e) {
  console.log("  (install-scripts approval not needed or not supported, continuing)");
}
run("npx prisma generate", root);

// ---------- done ----------
console.log(`
==============================================
 Crab Kids scaffold is ready.
==============================================

Next steps:
  1. Open .env and set DATABASE_URL (free Postgres: neon.tech)
     and NEXT_PUBLIC_WHATSAPP_NUMBER
  2. npm run db:migrate     (name the migration "init")
  3. npm run db:seed        (adds 6 sample school shoes)
  4. npm run dev            (open http://localhost:3000)

You can delete setup-crab-kids.js once everything works.
`);
