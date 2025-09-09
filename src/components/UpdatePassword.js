import React, { useState, useEffect } from "react";
import axios from "axios";
import { FaEye, FaEyeSlash } from "react-icons/fa";
import "../css/form.css";

const API_URL = process.env.REACT_APP_API_URL;

const UpdatePassword = ({ onClose }) => {
  const [phoneNumber, setPhoneNumber] = useState("");
  const [oldPassword, setOldPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [showOldPwd, setShowOldPwd] = useState(false);
  const [showNewPwd, setShowNewPwd] = useState(false);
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
      const res = await axios.post(`${API_URL}/auth/update-password`, {
        phoneNumber,
        oldPassword,
        newPassword,
      });
      setMsg(res.data.message || "Password updated successfully.");
      setPhoneNumber("");
      setOldPassword("");
      setNewPassword("");
    } catch (err) {
      setMsg(err.response?.data?.message || "Update failed.");
    }
    setLoading(false);
  };

  return (
    <div className="form-container">
      <h2>Update Password</h2>
      <form className="form" onSubmit={handleSubmit}>
        {msg && <div className="form-msg">{msg}</div>}
        <input
          name="phoneNumber"
          type="number"
          value={phoneNumber}
          onChange={e => setPhoneNumber(e.target.value)}
          placeholder="Phone Number"
          required
          className="form-input"
        />
        <div className="password-input-group">
          <input
            name="oldPassword"
            type={showOldPwd ? "text" : "password"}
            value={oldPassword}
            onChange={e => setOldPassword(e.target.value)}
            placeholder="Current Password"
            required
            className="form-input"
            style={{ paddingRight: "40px" }}
          />
          <span
            className="password-eye"
            onClick={() => setShowOldPwd(prev => !prev)}
            tabIndex={0}
            onKeyPress={e => { if (e.key === 'Enter') setShowOldPwd(prev => !prev); }}
            aria-label={showOldPwd ? "Hide password" : "Show password"}
            role="button"
          >
            {showOldPwd ? <FaEyeSlash /> : <FaEye />}
          </span>
        </div>
        <div className="password-input-group">
          <input
            name="newPassword"
            type={showNewPwd ? "text" : "password"}
            value={newPassword}
            onChange={e => setNewPassword(e.target.value)}
            placeholder="New Password"
            required
            className="form-input"
            style={{ paddingRight: "40px" }}
          />
          <span
            className="password-eye"
            onClick={() => setShowNewPwd(prev => !prev)}
            tabIndex={0}
            onKeyPress={e => { if (e.key === 'Enter') setShowNewPwd(prev => !prev); }}
            aria-label={showNewPwd ? "Hide password" : "Show password"}
            role="button"
          >
            {showNewPwd ? <FaEyeSlash /> : <FaEye />}
          </span>
        </div>
        <div className="form-row" style={{ flexDirection: "row", gap: "12px" }}>
          <button
            type="button"
            className="form-theme-btn"
            style={{ background: "#eee", color: "#b01a8e", flex: 1 }}
            onClick={onClose}
            disabled={loading}
          >
            Cancel
          </button>
          <button
            type="submit"
            className="form-theme-btn"
            style={{ flex: 1 }}
            disabled={loading}
          >
            {loading ? "Updating..." : "Update"}
          </button>
        </div>
      </form>
    </div>
  );
};

export default UpdatePassword;
