// frontend/src/pages/ResetPassword.jsx
import { useState } from "react";
import axios from "axios";
import { useSearchParams, Link } from "react-router-dom";

export default function ResetPassword() {
  const [searchParams] = useSearchParams();
  const token = searchParams.get("token") || "";
  const [password, setPassword] = useState("");
  const [message, setMessage] = useState("");

  const handleReset = async (e) => {
    e.preventDefault();
    try {
      await axios.post("http://localhost:5000/api/auth/reset", { token, password });
      setMessage("Password updated. You can now log in.");
    } catch (err) {
      setMessage(err.response?.data?.error || "Reset failed");
    }
  };

  return (
    <div className="flex items-center justify-center h-screen bg-gray-100">
      <div className="bg-white p-6 rounded shadow-md w-96">
        <h2 className="text-2xl font-bold mb-4">Reset Password</h2>
        {!message ? (
          <form onSubmit={handleReset}>
            <input className="w-full mb-2 p-2 border rounded" type="password" placeholder="New password" value={password} onChange={(e)=>setPassword(e.target.value)} required />
            <button className="w-full bg-blue-600 text-white p-2 rounded">Set new password</button>
          </form>
        ) : (
          <div>
            <p>{message}</p>
            <Link to="/login" className="text-blue-600 hover:underline">Back to login</Link>
          </div>
        )}
      </div>
    </div>
  );
}
