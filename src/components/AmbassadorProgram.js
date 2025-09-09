import React from "react";
import { useNavigate } from "react-router-dom";
import "../css/ambassadorProgram.css";

const AmbassadorProgram = () => {
  const navigate = useNavigate();

  return (
    <div className="ambassador-container">
      <div className="ambassador-side ambassador-left">
        <h2>Ambassador Program</h2>
        <p className="ambassador-intro">
          Dharavi is changing — and we want that change to be{" "}
          <b>led by its people</b>.
        </p>
        <p>
          If you're a{" "}
          <b>teacher, NGO worker, housewife, artist, student, senior</b>, or
          simply someone who cares for Dharavi — you can be a{" "}
          <span className="highlight">NavDharavi Ambassador</span>.
        </p>
        <div className="ambassador-list-section">
          <div className="ambassador-list-title">
            As a NavDharavi Ambassador, you will:
          </div>
          <ul className="ambassador-list">
            <li>🔹 Help organize events for community engagement</li>
            <li>🔹 Spread real stories, not rumours</li>
            <li>
              🔹 Help your lane, building, or area stay informed and involved
            </li>
          </ul>
        </div>
        <div className="ambassador-list-section">
          <div className="ambassador-list-title">In return, you’ll gain:</div>
          <ul className="ambassador-list">
            <li>✨ Recognition, networking, exclusive NavDharavi merch</li>
            <li>✨ And most importantly, a place in Dharavi’s new story</li>
          </ul>
        </div>
        <div className="ambassador-conclusion">
          This is your chance to <b>lead from where you are</b>.<br />
          <span className="highlight">
            Join the NavDharavi Ambassador program today.
          </span>
        </div>
      </div>
      <div className="ambassador-separator"></div>
      <div className="ambassador-side ambassador-right">
        <div className="dts-register-msg">
          Please register to participate in
          <div className="dts-register-title">Click-Kar Dharavi</div>
        </div>
        <button
          className="ambassador-btn register"
          onClick={() => navigate("/register")}
        >
          Register
        </button>
        <h2
          style={{
            margin: "20px 0 14px",
            fontWeight: 700,
            color: "#b01a8e",
            fontSize: "1.15rem",
          }}
        >
          OR
        </h2>
        <button
          className="ambassador-btn login"
          onClick={() => navigate("/login")}
        >
          Login
        </button>
      </div>
    </div>
  );
};

export default AmbassadorProgram;
