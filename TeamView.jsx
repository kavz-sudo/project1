import React, { useEffect, useState } from 'react';
import axios from 'axios';

export default function TeamView({ projects, refreshProjects }) {
  const token = localStorage.getItem('token');
  const [selectedProject, setSelectedProject] = useState(projects[0] || null);
  const [allUsers, setAllUsers] = useState([]);
  const [memberId, setMemberId] = useState('');

  useEffect(()=>{ if(projects.length) setSelectedProject(projects[0]); fetchUsers(); }, [projects]);

  const fetchUsers = async () => {
    try {
      const res = await axios.get('http://localhost:5000/api/users', { headers: { Authorization: `Bearer ${token}` }});
      setAllUsers(res.data);
    } catch(err) { console.error(err); }
  };

  const addMember = async () => {
    if(!memberId || !selectedProject) return;
    try {
      await axios.post(`http://localhost:5000/api/projects/${selectedProject._id}/members`, { memberId }, { headers: { Authorization: `Bearer ${token}` }});
      await refreshProjects();
      alert('Member added');
    } catch(err){ console.error(err); alert('Add failed'); }
  };

  const removeMember = async (mId) => {
    try {
      await axios.delete(`http://localhost:5000/api/projects/${selectedProject._id}/members/${mId}`, { headers: { Authorization: `Bearer ${token}` }});
      await refreshProjects();
    } catch(err){ console.error(err); }
  };

  return (
    <div>
      <div className="flex justify-between items-center mb-4">
        <h2 className="text-2xl font-bold">Team</h2>
        <div>
          <select className="p-2 border mr-2" onChange={e=>setSelectedProject(projects.find(p=>p._id===e.target.value))}>
            {projects.map(p=> <option key={p._id} value={p._id}>{p.name}</option>)}
          </select>
          <select className="p-2 border mr-2" onChange={e=>setMemberId(e.target.value)}>
            <option value="">Select user</option>
            {allUsers.map(u=> <option key={u._id} value={u._id}>{u.name} ({u.email})</option>)}
          </select>
          <button className="bg-blue-600 text-white px-3 py-2 rounded" onClick={addMember}>Add</button>
        </div>
      </div>

      {!selectedProject ? <p>Select a project</p> :
        <div>
          <h3 className="font-bold mb-2">Members</h3>
          <ul className="space-y-2">
            {selectedProject.members?.map(m => (
              <li key={m._id} className="p-2 bg-white rounded flex justify-between items-center">
                <div>
                  <div className="font-semibold">{m.name}</div>
                  <div className="text-sm text-gray-600">{m.email}</div>
                </div>
                <button className="text-sm text-red-600" onClick={()=>removeMember(m._id)}>Remove</button>
              </li>
            ))}
          </ul>
        </div>
      }
    </div>
  );
}
