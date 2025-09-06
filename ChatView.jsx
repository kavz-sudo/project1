import React, { useEffect, useState } from 'react';
import axios from 'axios';

export default function ChatView({ projects }) {
  const token = localStorage.getItem('token');
  const [selectedProject, setSelectedProject] = useState(projects[0] || null);
  const [messages, setMessages] = useState([]);
  const [text, setText] = useState('');

  useEffect(()=>{ if(projects.length) setSelectedProject(projects[0]); }, [projects]);
  useEffect(()=>{
    if(!selectedProject) return;
    let mounted = true;
    const fetchMsgs = async () => {
      try {
        const res = await axios.get(`http://localhost:5000/api/chat/${selectedProject._id}`, { headers: { Authorization: `Bearer ${token}` }});
        if(mounted) setMessages(res.data);
      } catch(err){ console.error(err); }
    };
    fetchMsgs();
    const iv = setInterval(fetchMsgs, 2000);
    return ()=>{ mounted = false; clearInterval(iv); };
  }, [selectedProject]);

  const send = async () => {
    if(!text.trim() || !selectedProject) return;
    try {
      await axios.post(`http://localhost:5000/api/chat/${selectedProject._id}`, { text }, { headers: { Authorization: `Bearer ${token}` }});
      setText('');
    } catch(err){ console.error(err); }
  };

  return (
    <div>
      <div className="flex items-center justify-between mb-4">
        <select onChange={e=>setSelectedProject(projects.find(p=>p._id===e.target.value))} className="p-2 border">
          {projects.map(p => <option key={p._id} value={p._id}>{p.name}</option>)}
        </select>
      </div>

      <div className="bg-white p-4 rounded h-64 overflow-auto mb-4">
        {messages.map(m => (
          <div key={m._id} className="mb-3">
            <div className="text-sm font-semibold">{m.sender?.name}</div>
            <div className="text-sm text-gray-700">{m.text}</div>
            <div className="text-xs text-gray-400">{new Date(m.createdAt).toLocaleString()}</div>
          </div>
        ))}
      </div>

      <div className="flex gap-2">
        <input className="flex-1 p-2 border rounded" value={text} onChange={e=>setText(e.target.value)} placeholder="Write a message"/>
        <button className="px-4 py-2 bg-blue-600 text-white rounded" onClick={send}>Send</button>
      </div>
    </div>
  );
}
