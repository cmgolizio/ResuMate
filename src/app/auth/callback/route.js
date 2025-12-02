// import { NextResponse } from "next/server";
// import { createServerClient } from "@supabase/ssr";

// export async function GET(request) {
//   const url = new URL(request.url);

//   const response = NextResponse.redirect(`${url.origin}/dashboard`);

//   const code = url.searchParams.get("code");
//   if (!code) return NextResponse.redirect(`${url.origin}/auth/login`);

//   const supabase = createServerClient(
//     process.env.NEXT_PUBLIC_SUPABASE_URL,
//     process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY,
//     {
//       cookies: {
//         get(name) {
//           return request.cookies.get(name)?.value;
//         },
//         set(name, value, options) {
//           response.cookies.set(name, value, options);
//         },
//         remove(name, options) {
//           response.cookies.set(name, "", { ...options, maxAge: 0 });
//         },
//       },
//     }
//   );

//   await supabase.auth.exchangeCodeForSession(code);

//   return response;
// }
import { NextResponse } from "next/server";
import { createServerClient } from "@supabase/ssr";

export async function GET(request) {
  const url = new URL(request.url);

  const response = NextResponse.redirect(`${url.origin}/dashboard`);
  const code = url.searchParams.get("code");
  if (!code) return NextResponse.redirect(`${url.origin}/auth/login`);

  const supabase = createServerClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY,
    {
      cookies: {
        get(name) {
          return request.cookies.get(name)?.value;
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

  await supabase.auth.exchangeCodeForSession(code);

  return response;
}
