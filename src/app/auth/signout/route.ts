import { NextResponse, type NextRequest } from "next/server";
import { createClient } from "@/lib/supabase/server";

export async function POST(request: NextRequest) {
  const supabase = await createClient();
  await supabase.auth.signOut({ scope: "local" });
  // 303 turns the POST into a GET of the home page.
  return NextResponse.redirect(new URL("/", request.nextUrl.origin), 303);
}
