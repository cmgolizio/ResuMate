"use client";

import BlockCard from "./BlockCard";
import { useState } from "react";

export default function SectionCard({ section, onChange }) {
  const [local, setLocal] = useState(section);

  function updateSection(updated) {
    setLocal(updated);
    onChange(updated);
  }

  function toggleSectionSelected() {
    updateSection({
      ...local,
      selected: !local.selected,
    });
  }

  function updateBlock(blockIndex, updatedBlock) {
    const blocks = [...local.blocks];
    blocks[blockIndex] = updatedBlock;

    updateSection({
      ...local,
      blocks,
    });
  }

  function addBlock() {
    const newBlock = {
      id: crypto.randomUUID(),
      content: "",
      selected: true,
    };

    updateSection({
      ...local,
      blocks: [...local.blocks, newBlock],
    });
  }

  function deleteBlock(blockIndex) {
    const blocks = [...local.blocks];
    blocks.splice(blockIndex, 1);

    updateSection({
      ...local,
      blocks,
    });
  }

  return (
    <div className='border rounded-lg p-4 bg-white shadow-sm'>
      <div className='flex items-center gap-3 mb-4'>
        <input
          type='checkbox'
          checked={local.selected}
          onChange={toggleSectionSelected}
        />

        <input
          type='text'
          value={local.name}
          onChange={(e) => updateSection({ ...local, name: e.target.value })}
          className='border p-1 rounded w-full'
        />
      </div>

      {/* BLOCKS */}
      <div className='space-y-3'>
        {local.blocks.map((block, i) => (
          <BlockCard
            key={block.id}
            block={block}
            onChange={(b) => updateBlock(i, b)}
            onDelete={() => deleteBlock(i)}
          />
        ))}
      </div>

      <button
        onClick={addBlock}
        className='mt-3 px-3 py-1 bg-gray-200 rounded hover:bg-gray-300'
      >
        + Add Block
      </button>
    </div>
  );
}
