import { NextResponse } from "next/server";
import * as pdfjs from "pdfjs-dist/build/pdf";
import "pdfjs-dist/build/pdf.worker.mjs";
import { cookies } from "next/headers";

import { createSupabaseServer } from "@/lib/supabaseServer";
import { parseResumeText } from "@/lib/parseResumeText";

export async function POST(request) {
  const cookieStore = await cookies();
  const supabase = createSupabaseServer(cookieStore);

  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const { filePath } = await request.json();

  if (!filePath) {
    return NextResponse.json({ error: "Missing filePath" }, { status: 400 });
  }

  const { data: fileData, error: downloadError } = await supabase.storage
    .from("resumes")
    .download(filePath);

  if (downloadError) {
    return NextResponse.json({ error: downloadError.message }, { status: 400 });
  }

  const buffer = await fileData.arrayBuffer();
  const pdf = await pdfjs.getDocument({ data: buffer }).promise;

  let fullText = "";

  for (let i = 1; i <= pdf.numPages; i++) {
    const page = await pdf.getPage(i);
    const content = await page.getTextContent();
    const pageText = content.items.map((item) => item.str).join(" ");
    fullText += pageText + "\n";
  }

  const sections = parseResumeText(fullText);

  const resumeData = {
    title: "Imported Resume",
    sourceFile: filePath,
    sections,
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
  };

  const { data: newResume, error: insertError } = await supabase
    .from("resumes")
    .insert({
      user_id: user.id,
      title: "Imported Resume",
      data: resumeData,
      source_file_url: filePath,
    })
    .select()
    .single();

  if (insertError) {
    return NextResponse.json({ error: insertError.message }, { status: 400 });
  }

  return NextResponse.json({
    success: true,
    resumeId: newResume.id,
  });
}
