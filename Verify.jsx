import { useEffect, useState } from 'react';
import axios from 'axios';
import { useSearchParams, Link } from 'react-router-dom';

export default function Verify() {
  const [searchParams] = useSearchParams();
  const token = searchParams.get('token') || '';
  const [msg, setMsg] = useState('');
  useEffect(()=> {
    if (!token) { setMsg('No token found'); return; }
    axios.post('http://localhost:5000/api/auth/verify', { token }).then(r=>setMsg(r.data.message)).catch(e=>setMsg(e.response?.data?.error || e.message));
  }, [token]);
  return <div className="flex items-center justify-center h-screen"><div className="bg-white p-6 rounded shadow">{msg}<div className="mt-3"><Link to="/login">Back to login</Link></div></div></div>
}
