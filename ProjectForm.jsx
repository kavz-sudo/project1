// frontend/src/views/ProjectForm.jsx
import React, { useState, useEffect } from 'react';
import axios from 'axios';

export default function ProjectForm({ project, onSaved, onCancel }) {
  const token = localStorage.getItem('token');
  const [form, setForm] = useState({
    name: project?.name || '',
    description: project?.description || '',
    tags: project?.tags?.join(', ') || '',
    priority: project?.priority || 'Medium',
    deadline: project?.deadline ? project.deadline.split('T')[0] : '',
    projectManager: project?.projectManager?._id || '',
    image: null
  });
  const [users, setUsers] = useState([]);

  useEffect(()=> {
    axios.get('http://localhost:5000/api/users', { headers: { Authorization: `Bearer ${token}` }})
      .then(res => setUsers(res.data))
      .catch(()=>{});
  }, []);

  const change = (k,v) => setForm(prev => ({ ...prev, [k]: v }));

  const submit = async () => {
    try {
      const fd = new FormData();
      fd.append('name', form.name);
      fd.append('description', form.description);
      fd.append('tags', form.tags);
      fd.append('priority', form.priority);
      if (form.deadline) fd.append('deadline', form.deadline);
      if (form.projectManager) fd.append('projectManager', form.projectManager);
      if (form.image) fd.append('image', form.image);

      const headers = { Authorization: `Bearer ${token}` };
      let res;
      if (project && project._id) {
        res = await axios.put(`http://localhost:5000/api/projects/${project._id}`, fd, { headers });
      } else {
        res = await axios.post(`http://localhost:5000/api/projects`, fd, { headers });
      }
      onSaved(res.data);
    } catch (err) {
      alert('Save failed: ' + (err.response?.data?.error || err.message));
    }
  };

  return (
    <div className="bg-white p-6 rounded shadow w-full">
      <h2 className="text-xl font-bold mb-4">{project ? 'Edit Project' : 'New Project'}</h2>
      <input type="text" placeholder="Project name" value={form.name} onChange={e=>change('name', e.target.value)} className="w-full p-2 border mb-2"/>
      <input type="text" placeholder="Tags (comma separated)" value={form.tags} onChange={e=>change('tags', e.target.value)} className="w-full p-2 border mb-2"/>
      <select value={form.projectManager} onChange={e=>change('projectManager', e.target.value)} className="w-full p-2 border mb-2">
        <option value="">Select project manager</option>
        {users.map(u => <option key={u._id} value={u._id}>{u.name} ({u.email})</option>)}
      </select>
      <input type="date" value={form.deadline} onChange={e=>change('deadline', e.target.value)} className="w-full p-2 border mb-2" />
      <select value={form.priority} onChange={e=>change('priority', e.target.value)} className="w-full p-2 border mb-2">
        <option value="Low">Low</option>
        <option value="Medium">Medium</option>
        <option value="High">High</option>
      </select>
      <input type="file" onChange={e=>change('image', e.target.files[0])} className="mb-2" />
      <textarea value={form.description} onChange={e=>change('description', e.target.value)} placeholder="Description" className="w-full p-2 border mb-4" />
      <div className="flex gap-2 justify-end">
        <button onClick={onCancel} className="px-4 py-2 bg-gray-300 rounded">Cancel</button>
        <button onClick={submit} className="px-4 py-2 bg-blue-600 text-white rounded">Save</button>
      </div>
    </div>
  );
}
