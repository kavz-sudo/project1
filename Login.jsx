// frontend/src/pages/Login.jsx
import { useState } from "react";
import axios from "axios";
import { useNavigate, Link } from "react-router-dom";

export default function Login() {
  const [form, setForm] = useState({ email: "", password: "" });
  const navigate = useNavigate();

  const handleChange = (e) => setForm({ ...form, [e.target.name]: e.target.value });

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      const res = await axios.post("http://localhost:5000/api/auth/login", form);
      localStorage.setItem("token", res.data.token);
      localStorage.setItem("user", JSON.stringify(res.data.user));
      navigate("/dashboard");
    } catch (err) {
      alert(err.response?.data?.error || "Login failed");
    }
  };

  return (
    <div className="flex items-center justify-center h-screen bg-gray-100">
      <form onSubmit={handleSubmit} className="bg-white p-6 rounded shadow-md w-96">
        <h2 className="text-2xl font-bold mb-4">Login</h2>
        <input className="w-full mb-2 p-2 border rounded" type="email" name="email" placeholder="Email" onChange={handleChange} required />
        <input className="w-full mb-2 p-2 border rounded" type="password" name="password" placeholder="Password" onChange={handleChange} required />
        <button className="w-full bg-green-600 text-white p-2 rounded">Login</button>

        <div className="mt-4 flex justify-between text-sm">
          <Link to="/forgot" className="text-blue-600 hover:underline">Forgot password?</Link>
          <Link to="/register" className="text-blue-600 hover:underline">Create an account</Link>
        </div>
      </form>
    </div>
  );
}
