"use client";

import { useState } from "react";
import { createSupabaseBrowser } from "../lib/supabaseClient";
import SectionCard from "./SectionCard";

export default function ResumeEditor({ resumeId, initialData }) {
  const supabase = createSupabaseBrowser();

  const [resume, setResume] = useState(initialData);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");

  async function saveResume() {
    setSaving(true);
    setError("");

    try {
      const { error: updateError } = await supabase
        .from("resumes")
        .update({
          data: {
            ...resume,
            updatedAt: new Date().toISOString(),
          },
        })
        .eq("id", resumeId);

      if (updateError) throw updateError;
    } catch (err) {
      setError(err.message);
    } finally {
      setSaving(false);
    }
  }

  function updateSection(sectionIndex, updatedSection) {
    const newSections = [...resume.sections];
    newSections[sectionIndex] = updatedSection;

    setResume({
      ...resume,
      sections: newSections,
    });
  }

  function addSection() {
    const newSection = {
      id: crypto.randomUUID(),
      name: "New Section",
      selected: true,
      blocks: [],
    };

    setResume({
      ...resume,
      sections: [...resume.sections, newSection],
    });
  }

  return (
    <div className='p-10 space-y-6 max-w-5xl mx-auto'>
      <h1 className='text-3xl font-bold mb-6'>{resume.title}</h1>

      <button
        onClick={addSection}
        className='px-4 py-2 bg-green-600 text-white rounded hover:bg-green-700'
      >
        + Add Section
      </button>

      {/* GRID OF SECTIONS */}
      <div className='grid grid-cols-1 md:grid-cols-2 gap-6'>
        {resume.sections.map((section, i) => (
          <SectionCard
            key={section.id}
            section={section}
            onChange={(updated) => updateSection(i, updated)}
          />
        ))}
      </div>

      {/* Save area */}
      <div className='pt-6 flex gap-4 items-center'>
        <button
          onClick={saveResume}
          disabled={saving}
          className='px-6 py-3 bg-blue-600 text-white rounded hover:bg-blue-700 disabled:bg-gray-400'
        >
          {saving ? "Saving..." : "Save Changes"}
        </button>

        {error && <div className='text-red-600'>{error}</div>}
      </div>
    </div>
  );
}
