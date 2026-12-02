// GET /api/status – tells the page which services are in fake test mode.
import { connection } from "next/server";
import { serviceModes } from "@/lib/config";
import { json } from "@/lib/http";

export async function GET() {
  await connection(); // read the settings at request time, not build time
  return json(serviceModes());
}
