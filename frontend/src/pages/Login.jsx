
import React, { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import {
  Shield,
  Mail,
  Lock,
  Eye,
  EyeOff,
  User
} from "lucide-react";
import { supabase } from "../lib/supabase";

function Login() {
  const navigate = useNavigate();

  const [role, setRole] = useState("user");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const handleLogin = async (e) => {
    e.preventDefault();
    setError("");

    if (!email.trim() || !password.trim()) {
      setError("Please enter your email and password.");
      return;
    }

    setLoading(true);

    try {
      const { data, error: loginError } =
        await supabase.auth.signInWithPassword({
          email: email.trim(),
          password: password,
        });

      if (loginError) throw loginError;

      const { data: profile, error: profileError } =
        await supabase
          .from("profiles")
          .select("role")
          .eq("id", data.user.id)
          .single();

      if (profileError || !profile) {
        await supabase.auth.signOut();
        setError("User profile not found. Please contact the administrator.");
        return;
      }

      const expectedRole = role === "admin" ? "admin" : "citizen";

      if (profile.role !== expectedRole) {
        await supabase.auth.signOut();
        setError("You are not authorized to access this login.");
        return;
      }

      if (profile.role === "admin") {
        navigate("/dashboard");
      } else {
        navigate("/map");
      }

    } catch (err) {
      setError(err.message || "Login failed. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  const handleForgotPassword = async () => {
    setError("");

    if (!email.trim()) {
      setError("Please enter your email address first.");
      return;
    }

    try {
      const { error } =
        await supabase.auth.resetPasswordForEmail(
          email.trim(),
          {
            redirectTo: `${window.location.origin}/reset-password`,
          }
        );

      if (error) throw error;

      alert("Password recovery email sent! Please check your inbox.");

    } catch (err) {
      setError(err.message || "Unable to send recovery email.");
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
          <p>SMART RAILWAY STATION SECURITY SYSTEM</p>
        </div>

        <div className="login-heading">
          <h2>Welcome Back</h2>
          <p>Sign in to access your account</p>
        </div>

        <div className="role-selection">
          <button
            type="button"
            className={role === "user" ? "role-btn selected" : "role-btn"}
            onClick={() => setRole("user")}
          >
            <User size={18} />
            User Login
          </button>

          <button
            type="button"
            className={role === "admin" ? "role-btn selected" : "role-btn"}
            onClick={() => setRole("admin")}
          >
            <Shield size={18} />
            Admin Login
          </button>
        </div>

        <form onSubmit={handleLogin}>
          <label>Email Address</label>

          <div className="login-input-box">
            <Mail size={18} />

            <input
              type="email"
              placeholder="Enter your email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
            />
          </div>

          <label>Password</label>

          <div className="login-input-box">
            <Lock size={18} />

            <input
              type={showPassword ? "text" : "password"}
              placeholder="Enter your password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              required
            />

            <button
              type="button"
              className="password-toggle"
              onClick={() => setShowPassword(!showPassword)}
            >
              {showPassword
                ? <EyeOff size={18} />
                : <Eye size={18} />}
            </button>
          </div>

          <div style={{ textAlign: "right", marginBottom: "15px" }}>
            <button
              type="button"
              className="forgot-password"
              onClick={handleForgotPassword}
            >
              Forgot Password?
            </button>
          </div>

          {error && (
            <p className="login-error">{error}</p>
          )}

          <button
            type="submit"
            className="login-submit"
            disabled={loading}
          >
            {loading
              ? "Signing In..."
              : `Sign In as ${role === "admin" ? "Admin" : "User"}`}
          </button>
        </form>

        <p className="login-footer">
          Don't have an account? <Link to="/signup">Sign Up</Link>
        </p>

        <p className="login-footer">
          Railway Station Monitoring • HawkMatrix AI
        </p>

      </div>
    </div>
  );
}

export default Login;
