import React, { useState } from "react";
import { useNavigate, Link } from "react-router-dom";
import { useAuth } from "../context/AuthContext";

export default function SignUp() {
  const { signup } = useAuth();
  const navigate = useNavigate();
  const [fullName, setFullName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [role, setRole] = useState("shoe_maker");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  async function handleSubmit(e) {
    e.preventDefault();
    setError("");
    if (password.length < 6) {
      setError("Password must be at least 6 characters.");
      return;
    }
    setLoading(true);
    try {
      await signup({ fullName, email, password, role });
      navigate("/catalogue");
    } catch (err) {
      setError(err.message.replace("Firebase: ", ""));
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="auth-wrap">
      <div className="auth-card">
        <h1>Create your account</h1>
        <p className="auth-sub">Design shoes and fashion pieces, generated from your own color palette.</p>

        {error && <div className="error-msg">{error}</div>}

        <form onSubmit={handleSubmit}>
          <div className="field">
            <label>Full name</label>
            <input value={fullName} onChange={(e) => setFullName(e.target.value)} required placeholder="e.g. Amaka Johnson" />
          </div>
          <div className="field">
            <label>Email</label>
            <input type="email" value={email} onChange={(e) => setEmail(e.target.value)} required placeholder="you@example.com" />
          </div>
          <div className="field">
            <label>Password</label>
            <input type="password" value={password} onChange={(e) => setPassword(e.target.value)} required minLength={6} placeholder="At least 6 characters" />
          </div>
          <div className="field">
            <label>I am a…</label>
            <div className="role-toggle">
              <button type="button" className={role === "shoe_maker" ? "active" : ""} onClick={() => setRole("shoe_maker")}>👞 Shoe Maker</button>
              <button type="button" className={role === "fashion_designer" ? "active" : ""} onClick={() => setRole("fashion_designer")}>👗 Fashion Designer</button>
            </div>
          </div>

          <button className="btn-primary" type="submit" disabled={loading}>
            {loading ? <><span className="spinner" />Creating account…</> : "Sign up"}
          </button>
        </form>

        <div className="auth-switch">
          Already have an account? <Link to="/signin"><button type="button">Sign in</button></Link>
        </div>
      </div>
    </div>
  );
}
