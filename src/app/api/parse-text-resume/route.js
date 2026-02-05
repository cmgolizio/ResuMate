import { NextResponse } from "next/server";
import { createServerClient } from "@supabase/ssr";

import { parseResumeText } from "@utils/resumeParser";

export async function POST(request) {
  const { text } = await request.json();

  if (!text) {
    return NextResponse.json({ error: "Missing text" }, { status: 400 });
  }

  const cookieStore = request.cookies;
  const response = NextResponse.json({});

  const supabase = createServerClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY,
    {
      cookies: {
        get(name) {
          return cookieStore.get(name)?.value;
        },
        set(name, value, options) {
          response.cookies.set(name, value, options);
        },
        remove(name, options) {
          response.cookies.set(name, "", { ...options, maxAge: 0 });
        },
      },
    }
  );

  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  // Parse the raw text → sections & blocks
  const sections = parseResumeText(text);

  const resumeData = {
    title: "Pasted Resume",
    sourceFile: "pasted-text",
    sections,
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
  };

  const { data, error } = await supabase
    .from("resumes")
    .insert({
      user_id: user.id,
      title: "Pasted Resume",
      data: resumeData,
      source_file_url: null,
    })
    .select()
    .single();

  if (error) {
    return NextResponse.json({ error: error.message }, { status: 400 });
  }

  return NextResponse.json({
    success: true,
    resumeId: data.id,
  });
}
