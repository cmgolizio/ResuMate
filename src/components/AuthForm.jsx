"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { createSupabaseBrowser } from "../lib/supabaseClient";

export default function AuthForm({ type }) {
  const router = useRouter();
  const supabase = createSupabaseBrowser();

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");

  async function handleSubmit(e) {
    e.preventDefault();

    if (type === "login") {
      const { error } = await supabase.auth.signInWithPassword({
        email,
        password,
      });
      if (error) {
        alert(error.message);
      } else {
        router.push("/dashboard");
      }
    }

    if (type === "signup") {
      const { error } = await supabase.auth.signUp({
        email,
        password,
      });
      if (error) {
        alert(error.message);
      } else {
        router.push("/dashboard");
      }
    }
  }

  async function handleGoogleLogin() {
    const { error } = await supabase.auth.signInWithOAuth({
      provider: "google",
      options: {
        redirectTo: `${window.location.origin}/auth/callback`,
      },
    });

    if (error) {
      alert(error.message);
    }
  }

  return (
    <div className='flex flex-col gap-6 max-w-sm mx-auto mt-10'>
      <form className='flex flex-col gap-4' onSubmit={handleSubmit}>
        <h1 className='text-2xl font-bold'>
          {type === "login" ? "Log In" : "Sign Up"}
        </h1>

        <input
          type='email'
          placeholder='Email'
          className='border p-2 rounded'
          value={email}
          onChange={(e) => setEmail(e.target.value)}
        />

        <input
          type='password'
          placeholder='Password'
          className='border p-2 rounded'
          value={password}
          onChange={(e) => setPassword(e.target.value)}
        />

        <button
          type='submit'
          className='bg-blue-600 text-white py-2 rounded hover:bg-blue-700'
        >
          Continue
        </button>
      </form>

      <button
        onClick={handleGoogleLogin}
        className='border border-gray-300 py-2 rounded hover:bg-gray-100'
      >
        Continue with Google
      </button>
    </div>
  );
}
