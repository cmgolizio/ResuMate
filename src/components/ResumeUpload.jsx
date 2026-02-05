"use client";

import { useCallback, useState } from "react";
import { useRouter } from "next/navigation";
import { useDropzone } from "react-dropzone";

export default function ResumeUpload() {
  const router = useRouter();
  const [uploading, setUploading] = useState(false);
  const [errorMessage, setErrorMessage] = useState("");

  // DEV SAMPLE
  async function generateSample() {
    const res = await fetch("/api/dev/generate-sample", { method: "POST" });
    const json = await res.json();
    if (json.resumeId) router.push(`/editor/${json.resumeId}`);
  }

  // TEXT INPUT OPTION
  const [textModeOpen, setTextModeOpen] = useState(false);
  const [resumeText, setResumeText] = useState("");

  async function handleTextSubmit() {
    if (!resumeText.trim()) {
      setErrorMessage("Please paste some resume text.");
      return;
    }

    setUploading(true);
    setErrorMessage("");

    try {
      const res = await fetch("/api/parse-text-resume", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ text: resumeText }),
      });

      const json = await res.json();

      if (!res.ok) throw new Error(json.error || "Failed to process text");

      router.push(`/editor/${json.resumeId}`);
    } catch (err) {
      setErrorMessage(err.message);
    } finally {
      setUploading(false);
    }
  }

  // DROPZONE OPTION
  const onDrop = useCallback(
    async (acceptedFiles) => {
      const file = acceptedFiles[0];
      if (!file) return;

      setUploading(true);
      setErrorMessage("");

      try {
        const formData = new FormData();
        formData.append("file", file);

        const uploadRes = await fetch("/api/upload-resume", {
          method: "POST",
          body: formData,
        });

        const uploadJson = await uploadRes.json();
        if (!uploadRes.ok) throw new Error(uploadJson.error);

        const parseRes = await fetch("/api/parse-resume", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ filePath: uploadJson.filePath }),
        });

        const parseJson = await parseRes.json();
        if (!parseRes.ok) throw new Error(parseJson.error);

        router.push(`/editor/${parseJson.resumeId}`);
      } catch (err) {
        console.error(err);
        setErrorMessage(err.message);
      } finally {
        setUploading(false);
      }
    },
    [router],
  );

  const { getRootProps, getInputProps, isDragActive } = useDropzone({
    onDrop,
    accept: { "application/pdf": [".pdf"] },
    multiple: false,
  });

  return (
    <div className='space-y-6 mt-6'>
      {/* DROPZONE */}
      <div
        {...getRootProps()}
        className={`
          border-2 border-dashed rounded-md p-10 text-center cursor-pointer
          ${isDragActive ? "border-blue-600 bg-blue-50" : "border-gray-400 bg-gray-100"}
        `}
      >
        <input {...getInputProps()} />
        {uploading ? (
          <p className='text-blue-700 font-semibold text-lg'>Processing...</p>
        ) : (
          <>
            <p className='text-lg font-medium'>
              {isDragActive
                ? "Drop your PDF here..."
                : "Drag & drop your resume PDF here, or click to upload."}
            </p>
            <p className='text-sm text-gray-600 mt-2'>
              Only PDF files are supported.
            </p>
          </>
        )}
      </div>

      {/* DEV SAMPLE */}
      <button
        onClick={generateSample}
        className='px-4 py-2 bg-green-600 text-white rounded hover:bg-green-700'
      >
        Generate Sample Resume (Dev Mode)
      </button>

      {/* TEXT MODE TOGGLE */}
      <button
        onClick={() => setTextModeOpen(!textModeOpen)}
        className='px-4 py-2 bg-purple-600 text-white rounded hover:bg-purple-700'
      >
        {textModeOpen ? "Hide Text Input" : "Paste Resume Text Instead"}
      </button>

      {textModeOpen && (
        <div className='space-y-4'>
          <textarea
            value={resumeText}
            onChange={(e) => setResumeText(e.target.value)}
            placeholder='Paste the text of your resume here...'
            className='w-full h-40 border p-3 rounded'
          />

          <button
            onClick={handleTextSubmit}
            className='px-4 py-2 bg-blue-600 text-white rounded hover:bg-blue-700'
          >
            Process Pasted Text
          </button>
        </div>
      )}

      {errorMessage && (
        <div className='text-red-600 font-semibold'>{errorMessage}</div>
      )}
    </div>
  );
}
