"use client";

import { useRouter } from "next/navigation";

export default function Home() {
  const router = useRouter();

  return (
    <main className='flex flex-col items-center justify-center py-20'>
      <h1 className='text-4xl font-bold mb-6'>ResuMate</h1>
      <p className='text-lg text-gray-600 mb-10'>
        Fast and simple resume customization, to land that perfect job.
      </p>

      <button
        onClick={() => router.push("/auth/login")}
        className='px-6 py-3 bg-blue-600 text-white rounded-md hover:bg-blue-700 cursor-pointer'
      >
        Get Started
      </button>
    </main>
  );
}
