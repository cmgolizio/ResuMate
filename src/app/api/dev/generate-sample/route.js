import { NextResponse } from "next/server";
import { cookies } from "next/headers";
import { createServerClient } from "@supabase/ssr";

export async function POST(request) {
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

  // A fully fake resume structure
  const sampleResume = {
    title: "Sample Developer Resume",
    sourceFile: "mock-sample",
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
    sections: [
      {
        id: crypto.randomUUID(),
        name: "Summary",
        selected: true,
        blocks: [
          {
            id: crypto.randomUUID(),
            content:
              "Motivated full-stack developer with experience building modern web applications.",
            selected: true,
          },
        ],
      },
      {
        id: crypto.randomUUID(),
        name: "Experience",
        selected: true,
        blocks: [
          {
            id: crypto.randomUUID(),
            content:
              "Frontend Engineer at ExampleCorp — Built UI components using React/Next.js.",
            selected: true,
          },
          {
            id: crypto.randomUUID(),
            content:
              "Collaborated with designers and backend engineers to deliver fast, accessible web features.",
            selected: true,
          },
        ],
      },
      {
        id: crypto.randomUUID(),
        name: "Skills",
        selected: true,
        blocks: [
          {
            id: crypto.randomUUID(),
            content: "React, Next.js, JavaScript, HTML/CSS, Tailwind, Git",
            selected: true,
          },
        ],
      },
    ],
  };

  const { data, error } = await supabase
    .from("resumes")
    .insert({
      user_id: user.id,
      title: sampleResume.title,
      data: sampleResume,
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
