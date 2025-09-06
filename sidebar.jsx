import React from 'react';

export default function Sidebar({ projects, onSelect, onCreate }) {
  return (
    <div className="w-64 bg-gray-800 text-white flex flex-col">
      <div className="p-4 text-xl font-bold">Projects</div>
      <div className="flex-1 overflow-y-auto">
        {projects.map((p) => (
          <div
            key={p._id}
            className="p-2 cursor-pointer hover:bg-gray-700"
            onClick={() => onSelect(p)}
          >
            {p.title}
          </div>
        ))}
      </div>
      <button
        onClick={onCreate}
        className="m-4 p-2 bg-blue-500 hover:bg-blue-600 rounded"
      >
        + New Project
      </button>
    </div>
  );
}
