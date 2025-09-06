import React from 'react';

export default function DashboardLayout({ children, active, setActive, projects }) {
  return (
    <div className="flex h-screen">
      <aside className="w-64 bg-gray-800 text-white p-6 flex flex-col">
        <div className="text-2xl font-bold mb-6">SynergySphere</div>

        <div className="mb-6">
          <div className={`p-3 rounded ${active==='Projects' ? 'bg-gray-700':''}`} onClick={()=>setActive('Projects')}>Projects</div>
          <div className={`p-3 rounded ${active==='Tasks' ? 'bg-gray-700':''}`} onClick={()=>setActive('Tasks')}>Tasks</div>
          <div className={`p-3 rounded ${active==='Team' ? 'bg-gray-700':''}`} onClick={()=>setActive('Team')}>Team</div>
          <div className={`p-3 rounded ${active==='Chat' ? 'bg-gray-700':''}`} onClick={()=>setActive('Chat')}>Chat</div>
          <div className={`p-3 rounded ${active==='Settings' ? 'bg-gray-700':''}`} onClick={()=>setActive('Settings')}>Settings</div>
        </div>

        <div className="mt-auto">
          <div className="text-sm text-gray-400">Projects</div>
          <div className="mt-2 space-y-2 max-h-40 overflow-auto">
            {projects?.map(p => (
              <div key={p._id} className="text-sm bg-gray-700 p-2 rounded">{p.name}</div>
            ))}
          </div>
        </div>
      </aside>

      <main className="flex-1 bg-gray-100 p-6 overflow-auto">
        {children}
      </main>
    </div>
  );
}
