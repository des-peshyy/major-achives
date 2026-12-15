import { z } from "zod";

export const shoeSchema = z.object({
  name: z.string().min(2),
  description: z.string().optional(),
  price: z.coerce.number().int().positive(),
  gender: z.enum(["BOYS", "GIRLS"]),
  color: z.string().min(2),
  fastening: z.enum(["VELCRO", "LACE", "BUCKLE"]),
  material: z.string().optional(),
  images: z.array(z.string()).default([]),
  isActive: z.boolean().default(true),
});

export type ShoeInput = z.infer<typeof shoeSchema>;
