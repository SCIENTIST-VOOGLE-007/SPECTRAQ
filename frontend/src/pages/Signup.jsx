import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { motion } from "framer-motion";
import axios from "axios";

export default function Signup() {
  const [form, setForm]       = useState({ name: "", email: "", password: "", confirm: "" });
  const [error, setError]     = useState("");
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();

  const set = (field) => (e) => setForm((f) => ({ ...f, [field]: e.target.value }));

  const submit = async (e) => {
    e.preventDefault();
    if (form.password !== form.confirm) { setError("Passwords do not match."); return; }
    if (form.password.length < 6)       { setError("Password must be at least 6 characters."); return; }
    try {
      setLoading(true);
      setError("");
      await axios.post("http://localhost:8000/auth/signup", {
        name:     form.name,
        email:    form.email,
        password: form.password,
      });
      navigate("/login");
    } catch (err) {
      setError(err?.response?.data?.detail || "Signup failed. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  const labelStyle = {
    fontSize: 12, color: "#334155", fontWeight: 600,
    textTransform: "uppercase", letterSpacing: 0.8,
    display: "block", marginBottom: 4,
  };

  return (
    <div style={{ minHeight: "80vh", display: "flex", alignItems: "center", justifyContent: "center" }}>
      <motion.div
        initial={{ opacity: 0, y: 24 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.4 }}
        style={{
          width: "100%", maxWidth: 460,
          background: "white",
          borderRadius: 24,
          padding: "44px 40px",
          boxShadow: "0 8px 48px rgba(14,165,160,0.15), 0 2px 8px rgba(0,0,0,0.06)",
          border: "1.5px solid rgba(14,165,160,0.15)",
        }}
      >
        {/* Logo */}
        <div style={{ textAlign: "center", marginBottom: 32 }}>
          <div style={{
            width: 56, height: 56, borderRadius: "50%",
            background: "linear-gradient(135deg,#0EA5A0,#6366F1)",
            display: "flex", alignItems: "center", justifyContent: "center",
            margin: "0 auto 12px", fontSize: 24, color: "white", fontWeight: 800,
            boxShadow: "0 4px 16px rgba(14,165,160,0.30)",
          }}>S</div>
          <div style={{ fontSize: 22, fontWeight: 800, color: "#0F172A", letterSpacing: 1 }}>SpectraQ</div>
          <div style={{ fontSize: 13, color: "#64748B", marginTop: 4 }}>Quantum-Enhanced Skin Lesion Analysis</div>
        </div>

        <h3 style={{ color: "#0F172A", marginBottom: 22, fontWeight: 700, fontSize: 18 }}>Create your account</h3>

        <form onSubmit={submit}>
          <div style={{ marginBottom: 16 }}>
            <label style={labelStyle}>Full Name</label>
            <input type="text" required placeholder="Dr. Jane Smith" value={form.name} onChange={set("name")} />
          </div>

          <div style={{ marginBottom: 16 }}>
            <label style={labelStyle}>Email</label>
            <input type="email" required placeholder="you@example.com" value={form.email} onChange={set("email")} />
          </div>

          <div style={{ marginBottom: 16 }}>
            <label style={labelStyle}>Password</label>
            <input type="password" required placeholder="Min. 6 characters" value={form.password} onChange={set("password")} />
          </div>

          <div style={{ marginBottom: 22 }}>
            <label style={labelStyle}>Confirm Password</label>
            <input type="password" required placeholder="Repeat password" value={form.confirm} onChange={set("confirm")} />
          </div>

          {error && (
            <motion.div
              initial={{ opacity: 0, y: -8 }}
              animate={{ opacity: 1, y: 0 }}
              style={{
                background: "rgba(239,68,68,0.08)",
                border: "1.5px solid rgba(239,68,68,0.30)",
                borderRadius: 10, padding: "10px 14px",
                fontSize: 13, color: "#DC2626", marginBottom: 16,
              }}
            >
              {error}
            </motion.div>
          )}

          <button type="submit" disabled={loading} style={{ width: "100%", padding: "13px 0", fontSize: 15, borderRadius: 12 }}>
            {loading ? "Creating account…" : "Create Account"}
          </button>
        </form>

        <p style={{ textAlign: "center", marginTop: 22, fontSize: 13, color: "#64748B" }}>
          Already have an account?{" "}
          <Link to="/login" style={{ color: "#0EA5A0", fontWeight: 600 }}>Sign in</Link>
        </p>
      </motion.div>
    </div>
  );
}
