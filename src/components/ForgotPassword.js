import React, { useState, useEffect } from "react";
import axios from "axios";
import "../css/form.css";

const API_URL = process.env.REACT_APP_API_URL;

const ForgotPassword = ({ onBack }) => {
  const [phoneNumber, setPhoneNumber] = useState("");
  const [msg, setMsg] = useState("");
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (!msg) return;
    const timer = setTimeout(() => setMsg(""), 4000);
    return () => clearTimeout(timer);
  }, [msg]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setMsg("");
    try {
      const res = await axios.post( `${API_URL}/auth/forgot-password`, {
        phoneNumber,
      });
      setMsg(res.data.message || "New password sent to your registered mobile number.");
      setPhoneNumber("");
    } catch (err) {
      setMsg(err.response?.data?.message || "Failed to send new password.");
    }
    setLoading(false);
  };

  return (
    <div className="form-container">
      <h2>Forgot Password</h2>
      <form className="form" onSubmit={handleSubmit}>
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
        <div className="form-row" style={{ flexDirection: "row", gap: "12px" }}>
          <button
            type="button"
            className="form-theme-btn"
            style={{ background: "#eee", color: "#b01a8e", flex: 1 }}
            onClick={onBack}
            disabled={loading}
          >
            Back
          </button>
          <button
            type="submit"
            className="form-theme-btn"
            style={{ flex: 1 }}
            disabled={loading}
          >
            {loading ? "Sending..." : "Send New Password"}
          </button>
        </div>
      </form>
    </div>
  );
};

export default ForgotPassword;
