import React, { useState, useEffect } from "react";
import axios from "axios";
import { FaEye, FaEyeSlash } from "react-icons/fa";
import UpdatePassword from "./UpdatePassword";
import ForgotPassword from "./ForgotPassword";
import "../css/form.css";
import localforage from "localforage";
import { useNavigate } from "react-router-dom";

const API_URL = process.env.REACT_APP_API_URL;

const Login = ({ onLogin }) => {
  const [phoneNumber, setPhoneNumber] = useState("");
  const [password, setPassword] = useState("");
  const [showPwd, setShowPwd] = useState(false);
  const [msg, setMsg] = useState("");
  const [loading, setLoading] = useState(false);
  const [showUpdate, setShowUpdate] = useState(false);
  const [showForgot, setShowForgot] = useState(false);
  const navigate = useNavigate();

  useEffect(() => {
    if (!msg) return;
    const timer = setTimeout(() => setMsg(""), 3000);
    return () => clearTimeout(timer);
  }, [msg]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setMsg("");
    try {
      const res = await axios.post(`${API_URL}/auth/login`, {
        phoneNumber,
        password,
      });

      const { token, user } = res.data;

      // Save to localforage
      await localforage.setItem("userId", user._id);
      await localforage.setItem("name", user.name);
      await localforage.setItem("code", user.code);
      await localforage.setItem("token", token); // 🔴 This is missing
      await localforage.setItem("number", user.phoneNumber);
      await localforage.setItem("role", user.role);

      window.dispatchEvent(new Event("userStatusChanged"));
      setMsg("Login successful!");
      if (onLogin) onLogin(token, user);
      navigate("/digital-talent"); // ✅ redirect after login
    } catch (err) {
      setMsg(err.response?.data?.message || "Login failed.");
    }
    setLoading(false);
  };

  if (showUpdate) {
    return <UpdatePassword onClose={() => setShowUpdate(false)} />;
  }

  if (showForgot) {
    return <ForgotPassword onBack={() => setShowForgot(false)} />;
  }

  return (
    <div className="form-container">
      <h2>Login</h2>
      <form onSubmit={handleSubmit} className="form">
        {msg && <div className="form-msg">{msg}</div>}
        <input
          name="phoneNumber"
          type="number"
          value={phoneNumber}
          onChange={(e) => setPhoneNumber(e.target.value)}
          placeholder="Phone Number"
          required
          className="form-input"
        />
        <div className="password-input-group">
          <input
            name="password"
            type={showPwd ? "text" : "password"}
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            placeholder="Password"
            required
            className="form-input"
            style={{ paddingRight: "40px" }}
          />
          <span
            className="password-eye"
            onClick={() => setShowPwd((prev) => !prev)}
            tabIndex={0}
            onKeyPress={(e) => {
              if (e.key === "Enter") setShowPwd((prev) => !prev);
            }}
            aria-label={showPwd ? "Hide password" : "Show password"}
            role="button"
          >
            {showPwd ? <FaEyeSlash /> : <FaEye />}
          </span>
        </div>
        {/* Forgot password link */}
        <div className="forgot-password-link-row">
          <span
            className="forgot-password-link"
            onClick={() => setShowForgot(true)}
            tabIndex={0}
            onKeyPress={(e) => {
              if (e.key === "Enter") setShowForgot(true);
            }}
            role="button"
            aria-label="Forgot Password"
          >
            Forgot Password?
          </span>
        </div>
        <button type="submit" disabled={loading} className="form-theme-btn">
          {loading ? "Logging in..." : "Login"}
        </button>
      </form>
      <div style={{ marginTop: "18px", textAlign: "center" }}>
        <button
          className="form-theme-btn"
          style={{
            background: "#fff",
            color: "#b01a8e",
            border: "2px solid #b01a8e",
            fontWeight: 600,
            fontSize: "1rem",
            padding: "10px 0",
            width: "100%",
            borderRadius: "16px",
          }}
          onClick={() => setShowUpdate(true)}
        >
          Update Password
        </button>
      </div>
    </div>
  );
};

export default Login;
