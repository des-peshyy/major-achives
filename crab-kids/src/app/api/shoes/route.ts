import { NextResponse } from "next/server";
import { listShoes } from "@/services/shoe.service";

export async function GET() {
  const shoes = await listShoes();
  return NextResponse.json(shoes);
}
