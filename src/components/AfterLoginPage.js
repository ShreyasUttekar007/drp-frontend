// AfterLoginPage.jsx
import React, { useEffect, useState } from "react";
import localforage from "localforage";
import "../css/homepage.css";


const AfterLoginPage = () => {
  //   const [userId, setUserId] = useState("");
  const [name, setName] = useState("");
  const [code, setCode] = useState("");

  useEffect(() => {
    const loadUserData = async () => {
      //   const storedUserId = await localforage.getItem("userId");
      const storedName = await localforage.getItem("name");
      const storedCode = await localforage.getItem("code");
      //   setUserId(storedUserId);
      setName(storedName);
      setCode(storedCode);
    };
    loadUserData();
  }, []);;

  return (
    <div>
      <div className="referral-section">
        <h2>Welcome, {name}!</h2>
        <p>Your Referral Code:</p>
        <div className="referral-count" style={{ fontSize: "2rem" }}>
          {code}
        </div>
        <p style={{ marginTop: "10px" }}>
          Share this code with your friends and family to help grow the Nav
          Dharavi movement.
        </p>
      </div>
    </div>
  );
};

export default AfterLoginPage;
