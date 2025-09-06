import React, { useState } from 'react';
import axios from 'axios';

export default function ProjectsView({ projects, onCreated, refresh }) {
  const [showModal, setShowModal] = useState(false);
  const [form, setForm] = useState({ name:'', description:''});
  const token = localStorage.getItem('token');

  const handleCreate = async () => {
    try{
      const res = await axios.post('http://localhost:5000/api/projects', form, { headers: { Authorization: `Bearer ${token}` }});
      onCreated(res.data);
      setShowModal(false);
      setForm({name:'',description:''});
    }catch(err){ alert('Create failed'); console.error(err); }
  };

  return (
    <div>
      <div className="flex justify-between items-center mb-6">
        <h1 className="text-3xl font-bold">Projects</h1>
        <button className="bg-blue-600 text-white px-4 py-2 rounded" onClick={()=>setShowModal(true)}>+ New Project</button>
      </div>

      {projects.length === 0 ? <p className="text-gray-500">No projects yet. Create one!</p> :
        <div className="grid grid-cols-3 gap-4">
          {projects.map(p => (
            <div key={p._id} className="p-4 bg-white rounded shadow">
              <h3 className="font-bold">{p.name}</h3>
              <p className="text-sm text-gray-600">{p.description}</p>
            </div>
          ))}
        </div>
      }

      {showModal && (
        <div className="fixed inset-0 bg-black/40 flex items-center justify-center">
          <div className="bg-white p-6 rounded w-96">
            <h2 className="text-xl font-bold mb-4">Create Project</h2>
            <input value={form.name} onChange={e=>setForm({...form, name:e.target.value})} placeholder="Name" className="w-full p-2 border mb-2"/>
            <textarea value={form.description} onChange={e=>setForm({...form, description:e.target.value})} placeholder="Description" className="w-full p-2 border mb-4"></textarea>
            <div className="flex justify-end gap-2">
              <button onClick={()=>setShowModal(false)} className="px-4 py-2 bg-gray-300 rounded">Cancel</button>
              <button onClick={handleCreate} className="px-4 py-2 bg-blue-600 text-white rounded">Create</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
