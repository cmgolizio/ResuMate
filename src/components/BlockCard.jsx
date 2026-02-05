"use client";

export default function BlockCard({ block, onChange, onDelete }) {
  function toggleSelected() {
    onChange({
      ...block,
      selected: !block.selected,
    });
  }

  function updateContent(newContent) {
    onChange({
      ...block,
      content: newContent,
    });
  }

  return (
    <div className='border p-3 rounded relative bg-gray-50'>
      <div className='flex items-center gap-3 mb-2'>
        <input
          type='checkbox'
          checked={block.selected}
          onChange={toggleSelected}
        />

        <button
          onClick={onDelete}
          className='text-red-600 text-sm hover:underline'
        >
          Delete
        </button>
      </div>

      <textarea
        value={block.content}
        onChange={(e) => updateContent(e.target.value)}
        className='w-full h-24 border p-2 rounded'
      />
    </div>
  );
}
