import React, { useEffect, useState } from 'react';
import axios from 'axios';

export default function MyTasksView() {
  const token = localStorage.getItem('token');
  const [tasks, setTasks] = useState([]);

  useEffect(()=> {
    axios.get('http://localhost:5000/api/tasks/my', { headers: { Authorization: `Bearer ${token}` }})
      .then(res => setTasks(res.data))
      .catch(err => console.error(err));
  }, []);

  return (
    <div>
      <h2 className="text-2xl font-bold mb-4">My Tasks</h2>
      {tasks.length === 0 ? <p>No tasks assigned to you.</p> : (
        <ul className="space-y-2">
          {tasks.map(t => (
            <li key={t._id} className="p-3 bg-white rounded shadow">
              <div className="font-semibold">{t.title}</div>
              <div className="text-sm text-gray-600">{t.projectId?.name} • {t.status} • Due: {t.dueDate ? new Date(t.dueDate).toLocaleDateString() : '—'}</div>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
