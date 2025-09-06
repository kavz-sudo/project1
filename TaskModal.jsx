import React, { useState } from 'react';
import axios from 'axios';

export default function TaskModal({ project, onClose, onCreated }) {
  const [form, setForm] = useState({
    title: '',
    description: '',
    dueDate: '',
    status: 'Todo',
    assignedTo: ''
  });
  const [loading, setLoading] = useState(false);

  // helper to update form fields
  const set = (k, v) => setForm(prev => ({ ...prev, [k]: v }));

  const handleCreate = async () => {
    try {
      // 1) ensure logged in
      const token = localStorage.getItem('token');
      if (!token) {
        alert('Please login first.');
        return;
      }
      // 2) ensure project exists
      if (!project || !project._id) {
        alert('No project selected. Choose a project before creating a task.');
        return;
      }
      setLoading(true);

      // 3) prepare payload matching backend schema
      const payload = {
        title: form.title,
        description: form.description,
        status: form.status,                       // must be 'Todo'|'InProgress'|'Done'
        assignedTo: form.assignedTo || undefined,  // optional user _id
        projectId: project._id,                    // matches backend Task.schema projectId
        dueDate: form.dueDate ? new Date(form.dueDate).toISOString() : undefined
      };

      // 4) send request with Authorization header
      const res = await axios.post(
        'http://localhost:5000/api/tasks',
        payload,
        {
          headers: {
            Authorization: `Bearer ${token}`,
            'Content-Type': 'application/json'
          }
        }
      );

      // 5) on success, notify parent and close
      onCreated(res.data);
      onClose();
    } catch (err) {
      console.error('Task create error:', err);
      const msg = err.response?.data?.error || err.response?.data?.message || err.message;
      alert('Task create failed: ' + msg);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="fixed inset-0 bg-black/40 flex items-center justify-center z-50">
      <div className="bg-white p-6 w-96 rounded shadow">
        <h3 className="text-xl font-semibold mb-3">Create Task</h3>

        <input
          type="text"
          placeholder="Title"
          value={form.title}
          onChange={(e) => set('title', e.target.value)}
          className="w-full p-2 border mb-2"
        />

        <textarea
          placeholder="Description"
          value={form.description}
          onChange={(e) => set('description', e.target.value)}
          className="w-full p-2 border mb-2"
        />

        <input
          type="date"
          value={form.dueDate}
          onChange={(e) => set('dueDate', e.target.value)}
          className="w-full p-2 border mb-2"
        />

        <select value={form.status} onChange={(e) => set('status', e.target.value)} className="w-full p-2 border mb-2">
          <option value="Todo">Todo</option>
          <option value="InProgress">In Progress</option>
          <option value="Done">Done</option>
        </select>

        <input
          type="text"
          placeholder="Assign to (user id, optional)"
          value={form.assignedTo}
          onChange={(e) => set('assignedTo', e.target.value)}
          className="w-full p-2 border mb-4 text-sm"
        />

        <div className="flex justify-end gap-2">
          <button onClick={onClose} className="px-4 py-2 bg-gray-300 rounded">Cancel</button>
          <button onClick={handleCreate} disabled={loading} className="px-4 py-2 bg-blue-600 text-white rounded">
            {loading ? 'Creating...' : 'Create'}
          </button>
        </div>
      </div>
    </div>
  );
}
