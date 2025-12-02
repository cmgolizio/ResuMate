"use client";

import { useCallback, useState } from "react";
import { useRouter } from "next/navigation";
import { useDropzone } from "react-dropzone";

export default function ResumeUpload() {
  const router = useRouter();
  const [uploading, setUploading] = useState(false);
  const [errorMessage, setErrorMessage] = useState("");

  const onDrop = useCallback(
    async (acceptedFiles) => {
      const file = acceptedFiles[0];
      if (!file) return;

      setUploading(true);
      setErrorMessage("");

      try {
        // 1. Upload PDF to Supabase Storage
        const formData = new FormData();
        formData.append("file", file);

        const uploadRes = await fetch("/api/upload-resume", {
          method: "POST",
          body: formData,
        });

        const uploadJson = await uploadRes.json();

        if (!uploadRes.ok) {
          throw new Error(uploadJson.error || "Upload failed.");
        }

        const filePath = uploadJson.filePath;

        // 2. Parse résumé and generate DB entry
        const parseRes = await fetch("/api/parse-resume", {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify({ filePath }),
        });

        const parseJson = await parseRes.json();

        if (!parseRes.ok) {
          throw new Error(parseJson.error || "Parsing failed.");
        }

        const resumeId = parseJson.resumeId;

        // 3. Redirect to editor
        router.push(`/editor/${resumeId}`);
      } catch (err) {
        console.error(err);
        setErrorMessage(err.message);
      } finally {
        setUploading(false);
      }
    },
    [router]
  );

  const { getRootProps, getInputProps, isDragActive } = useDropzone({
    onDrop,
    accept: {
      "application/pdf": [".pdf"],
    },
    multiple: false,
  });

  return (
    <div className='mt-6'>
      <div
        {...getRootProps()}
        className={`
          border-2 border-dashed rounded-md p-10 text-center cursor-pointer
          ${
            isDragActive
              ? "border-blue-600 bg-blue-50"
              : "border-gray-400 bg-gray-100"
          }
        `}
      >
        <input {...getInputProps()} />

        {!uploading ? (
          <>
            <p className='text-lg font-medium'>
              {isDragActive
                ? "Drop your PDF here..."
                : "Drag & drop your résumé PDF here, or click to upload."}
            </p>
            <p className='text-sm text-gray-600 mt-2'>
              Only PDF files are supported.
            </p>
          </>
        ) : (
          <p className='text-blue-700 font-semibold text-lg'>Uploading...</p>
        )}
      </div>

      {errorMessage && (
        <div className='mt-4 text-red-600 font-semibold'>{errorMessage}</div>
      )}
    </div>
  );
}
