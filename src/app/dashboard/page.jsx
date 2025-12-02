import Link from "next/link";
import { cookies } from "next/headers";

import { createSupabaseServer } from "@/lib/supabaseServer";
import ResumeUpload from "@/components/ResumeUpload";

export default async function DashboardPage() {
  const cookieStore = await cookies(); // 👈 unwrap the dynamic API here
  const supabase = createSupabaseServer(cookieStore);

  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    return (
      <div className='p-10'>
        <p>You are not logged in.</p>
        <Link className='text-blue-600 underline' href='/auth/login'>
          Log in
        </Link>
      </div>
    );
  }

  const { data, error } = await supabase
    .from("resumes")
    .select("*")
    .eq("user_id", user.id)
    .order("updated_at", { ascending: false });

  if (error) console.error(error);

  return (
    <main className='p-10'>
      <h1 className='text-3xl font-bold mb-6'>Your Resumes</h1>

      {/* <Link
        href='#'
        className='inline-block mb-6 px-4 py-2 bg-blue-600 text-white rounded hover:bg-blue-700'
      >
        Upload New Resume
      </Link> */}

      <ResumeUpload />

      <div className='space-y-4'>
        {data?.map((resume) => (
          <div
            key={resume.id}
            className='border rounded p-4 flex justify-between items-center'
          >
            <div>
              <h2 className='font-semibold'>{resume.title}</h2>
              <p className='text-sm text-gray-600'>
                Updated {new Date(resume.updated_at).toLocaleString()}
              </p>
            </div>

            <div className='flex gap-3'>
              <Link
                href={`/editor/${resume.id}`}
                className='text-blue-600 underline'
              >
                Edit
              </Link>
              <Link
                href={`/preview/${resume.id}`}
                className='text-blue-600 underline'
              >
                Preview
              </Link>
            </div>
          </div>
        ))}
      </div>
    </main>
  );
}
