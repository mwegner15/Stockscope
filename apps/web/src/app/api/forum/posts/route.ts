import { NextRequest, NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";

export async function GET(req: NextRequest) {
  const supabase = createClient();
  const cashtag = req.nextUrl.searchParams.get("cashtag");

  let query = supabase
    .from("posts")
    .select("*, profiles(username, avatar_url)")
    .order("created_at", { ascending: false })
    .limit(50);

  if (cashtag) {
    query = query.contains("cashtags", [cashtag.toUpperCase()]);
  }

  const { data, error } = await query;
  if (error) return NextResponse.json({ error: error.message }, { status: 500 });
  return NextResponse.json(data);
}

export async function POST(req: NextRequest) {
  const supabase = createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const { content } = await req.json();
  if (!content?.trim()) {
    return NextResponse.json({ error: "Content required" }, { status: 400 });
  }

  const cashtags = extractCashtags(content);

  const { data, error } = await supabase
    .from("posts")
    .insert({ content, cashtags, user_id: user.id })
    .select("*, profiles(username, avatar_url)")
    .single();

  if (error) return NextResponse.json({ error: error.message }, { status: 500 });
  return NextResponse.json(data, { status: 201 });
}

function extractCashtags(text: string): string[] {
  const matches = text.match(/\$([A-Z]{1,5})/gi) ?? [];
  return Array.from(new Set(matches.map((m) => m.slice(1).toUpperCase())));
}
