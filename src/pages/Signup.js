import { useState, useContext } from "react";   // ✅ include useContext
import axios from "axios";
import { AuthContext } from "../context/AuthContext";  // ✅ import context

export default function Signup({ setPage }) {

  // ✅ STEP 2: ADD THIS LINE HERE (inside component)
  const { login } = useContext(AuthContext);

  const [form, setForm] = useState({
    name: "",
    email: "",
    password: "",
  });

  const handleSignup = async () => {
    try {
      const res = await axios.post(
        "http://localhost:5000/api/auth/signup",
        form
      );

      // ✅ Now login works
      login(res.data);

      setPage("home"); // or dashboard
    } catch (err) {
      alert("Error signing up");
    }
  };

  return (
    <div className="auth-bg d-flex justify-content-center align-items-center vh-100">
      <div className="auth-card">
        <h2>Create Account 🚀</h2>

        <input
          placeholder="Name"
          onChange={(e)=>setForm({...form,name:e.target.value})}
        />

        <input
          placeholder="Email"
          onChange={(e)=>setForm({...form,email:e.target.value})}
        />

        <input
          type="password"
          placeholder="Password"
          onChange={(e)=>setForm({...form,password:e.target.value})}
        />

        <button onClick={handleSignup}>Signup</button>
      </div>
    </div>
  );
}