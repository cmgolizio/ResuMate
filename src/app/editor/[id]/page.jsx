import { cookies } from "next/headers";
import { createServerClient } from "@supabase/ssr";
import ResumeEditor from "../../../components/ResumeEditor";

export default async function EditorPage({ params }) {
  const cookieStore = await cookies();

  const supabase = createServerClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY,
    {
      cookies: {
        get(name) {
          return cookieStore.get(name)?.value;
        },
        set() {},
        remove() {},
      },
    }
  );

  const {
    data: { user },
  } = await supabase.auth.getUser();

  const paramsPromise = await params;

  if (!user) return <div>Please log in.</div>;

  const { data: resume, error } = await supabase
    .from("resumes")
    .select("*")
    .eq("id", paramsPromise.id)
    .eq("user_id", user.id)
    .single();

  if (error || !resume) {
    return <div className='p-10 text-red-600'>Resume not found.</div>;
  }

  return <ResumeEditor resumeId={paramsPromise.id} initialData={resume.data} />;
}
