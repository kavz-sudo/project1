// frontend/src/pages/ForgotPassword.jsx
import { useState } from "react";
import axios from "axios";
import { Link } from "react-router-dom";

export default function ForgotPassword() {
  const [email, setEmail] = useState("");
  const [message, setMessage] = useState("");

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      const res = await axios.post("http://localhost:5000/api/auth/forgot", { email });
      // For demo, backend returns a "resetTokenPreview". In prod you would email this link.
      setMessage(res.data.message + (res.data.resetTokenPreview ? `\nReset token: ${res.data.resetTokenPreview}` : ""));
    } catch (err) {
      setMessage(err.response?.data?.error || "Request failed");
    }
  };

  return (
    <div className="flex items-center justify-center h-screen bg-gray-100">
      <div className="bg-white p-6 rounded shadow-md w-96">
        <h2 className="text-2xl font-bold mb-4">Forgot Password</h2>

        {!message ? (
          <form onSubmit={handleSubmit}>
            <input
              className="w-full mb-2 p-2 border rounded"
              placeholder="Enter your account email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
            />
            <button className="w-full bg-blue-600 text-white p-2 rounded">Send reset link</button>
            <div className="mt-3 text-sm">
              <Link to="/login" className="text-blue-600 hover:underline">Back to login</Link>
            </div>
          </form>
        ) : (
          <div>
            <p className="mb-4 whitespace-pre-wrap">{message}</p>
            <Link to="/login" className="text-blue-600 hover:underline">Back to login</Link>
          </div>
        )}
      </div>
    </div>
  );
}
