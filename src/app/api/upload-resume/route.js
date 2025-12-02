import { NextResponse } from "next/server";
import { cookies } from "next/headers";

import { createSupabaseServer } from "@/lib/supabaseServer";

export async function POST(request) {
  const cookieStore = await cookies();
  const supabase = createSupabaseServer(cookieStore);

  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const formData = await request.formData();
  const file = formData.get("file");

  if (!file) {
    return NextResponse.json({ error: "No file provided" }, { status: 400 });
  }

  const fileExt = file.name.split(".").pop();
  const filePath = `uploads/${user.id}-${Date.now()}.${fileExt}`;

  const { error: uploadError } = await supabase.storage
    .from("resumes") // bucket name
    .upload(filePath, file, {
      contentType: "application/pdf",
    });

  if (uploadError) {
    return NextResponse.json({ error: uploadError.message }, { status: 400 });
  }

  return NextResponse.json({
    success: true,
    filePath,
  });
}
