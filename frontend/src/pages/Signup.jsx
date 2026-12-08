
import React, { useState } from "react";
import { Link } from "react-router-dom";
import { User, Mail, Lock, Shield } from "lucide-react";
import { supabase } from "../lib/supabase";

function Signup() {
  const [fullName, setFullName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const handleSignup = async (e) => {
    e.preventDefault();
    setMessage("");
    setError("");

    if (!fullName.trim() || !email.trim() || !password) {
      setError("Please fill in all fields.");
      return;
    }

    if (password.length < 6) {
      setError("Password must be at least 6 characters.");
      return;
    }

    setLoading(true);

    try {
      const { error: signupError } = await supabase.auth.signUp({
        email: email.trim(),
        password,
        options: {
  data: {
    full_name: fullName.trim()
  },
  emailRedirectTo: "http://localhost:5173/login"
}
      });

      if (signupError) throw signupError;

      setMessage(
        "Account created! Please check your email and confirm your account before logging in."
      );

      setFullName("");
      setEmail("");
      setPassword("");
    } catch (err) {
      setError(err.message || "Signup failed. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="login-page">
      <div className="login-card">
        <div className="login-logo">
          <div className="login-shield">
            <Shield size={34} />
          </div>
          <h1>HawkMatrix AI</h1>
          <p>SMART CAMPUS SECURITY SYSTEM</p>
        </div>

        <div className="login-heading">
          <h2>Create Account</h2>
          <p>Register as a campus citizen</p>
        </div>

        <form onSubmit={handleSignup}>
          <label>Full Name</label>
          <div className="login-input-box">
            <User size={18} />
            <input
              type="text"
              placeholder="Enter your full name"
              value={fullName}
              onChange={(e) => setFullName(e.target.value)}
            />
          </div>

          <label>Email Address</label>
          <div className="login-input-box">
            <Mail size={18} />
            <input
              type="email"
              placeholder="Enter your email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
            />
          </div>

          <label>Password</label>
          <div className="login-input-box">
            <Lock size={18} />
            <input
              type="password"
              placeholder="Create a password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
            />
          </div>

          {error && <p className="login-error">{error}</p>}
          {message && <p className="login-success">{message}</p>}

          <button
            type="submit"
            className="login-submit"
            disabled={loading}
          >
            {loading ? "Creating Account..." : "Sign Up"}
          </button>
        </form>

        <p className="login-footer">
          Already have an account? <Link to="/login">Sign In</Link>
        </p>
      </div>
    </div>
  );
}

export default Signup;
