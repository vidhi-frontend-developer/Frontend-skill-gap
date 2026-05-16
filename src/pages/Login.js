import { useState, useContext } from "react";
import axios from "axios";
import { AuthContext } from "../context/AuthContext";

export default function Login({ setPage }) {   // ✅ RECEIVE PROP
  const { login } = useContext(AuthContext);

  const [form, setForm] = useState({
    email: "",
    password: "",
  });

  const handleLogin = async () => {
    try {
      const res = await axios.post(
        "http://localhost:5000/api/auth/login",
        form
      );

      login(res.data);

      // ✅ DO NOT reload page
      setPage("home");   // or "dashboard" if you want direct access
    } catch (err) {
      alert("Invalid credentials");
    }
  };

  return (
    <div className="auth-bg d-flex justify-content-center align-items-center vh-100">
      <div className="auth-card">
        <h2>Welcome Back 👋</h2>

        <input
          type="email"
          placeholder="Email"
          className="form-control mb-3"
          onChange={(e) =>
            setForm({ ...form, email: e.target.value })
          }
        />

        <input
          type="password"
          placeholder="Password"
          className="form-control mb-3"
          onChange={(e) =>
            setForm({ ...form, password: e.target.value })
          }
        />

        <button
          className="btn btn-primary w-100"
          onClick={handleLogin}
        >
          Login
        </button>

        {/* ✅ FIXED NAVIGATION */}
        <p
          style={{ marginTop: "10px", cursor: "pointer" }}
          onClick={() => setPage("signup")}
        >
          Don't have an account? Signup
        </p>
      </div>
    </div>
  );
}