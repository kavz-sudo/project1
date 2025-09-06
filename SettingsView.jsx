import React, { useEffect, useState } from 'react';
import axios from 'axios';

export default function SettingsView() {
  const token = localStorage.getItem('token');
  const [user, setUser] = useState(null);
  const [name, setName] = useState('');

  useEffect(()=>{ fetchMe(); }, []);

  const fetchMe = async () => {
    try{
      const res = await axios.get('http://localhost:5000/api/users/me', { headers: { Authorization: `Bearer ${token}` }});
      setUser(res.data); setName(res.data.name);
    }catch(err){ console.error(err); }
  };

  const update = async () => {
    try{
      await axios.put('http://localhost:5000/api/users/me', { name }, { headers: { Authorization: `Bearer ${token}` }});
      alert('Updated');
      fetchMe();
    }catch(err){ console.error(err); }
  };

  if(!user) return <p>Loading...</p>;
  return (
    <div>
      <h2 className="text-2xl font-bold mb-4">Settings</h2>
      <div className="bg-white p-4 rounded w-96">
        <label className="block mb-2">Name</label>
        <input value={name} onChange={e=>setName(e.target.value)} className="w-full p-2 border mb-3"/>
        <button className="px-4 py-2 bg-blue-600 text-white rounded" onClick={update}>Save</button>
      </div>
    </div>
  );
}
