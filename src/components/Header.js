import React, { useState, useEffect, useRef } from "react";
import localforage from "localforage";
import axios from "axios";
import "../css/header.css";
import logo from "../assets/NavDharavi.png";
import { useNavigate } from "react-router-dom";

const API_URL = process.env.REACT_APP_API_URL;

const Header = () => {
  const [menuOpen, setMenuOpen] = useState(false);
  const [userPhoto, setUserPhoto] = useState(null);
  const [loggedIn, setLoggedIn] = useState(false);
  const [dropdownOpen, setDropdownOpen] = useState(false);
  const [dropdownTimeout, setDropdownTimeout] = useState(null);
  const [role, setRole] = useState(null);
  const profileRef = useRef();
  const navigate = useNavigate();

  useEffect(() => {
    async function fetchUser() {
      const userId = await localforage.getItem("userId");
      const userRole = await localforage.getItem("role");
      setRole(userRole);
      if (userId) {
        setLoggedIn(true);
        try {
          const res = await axios.get(`${API_URL}/auth/users/${userId}`);
          setUserPhoto(res.data.photo || null);
        } catch {
          setUserPhoto(null);
        }
      } else {
        setLoggedIn(false);
        setUserPhoto(null);
      }
    }
    fetchUser();

    // Listen for login/logout changes
    const onStatus = () => fetchUser();
    window.addEventListener("userStatusChanged", onStatus);
    return () => window.removeEventListener("userStatusChanged", onStatus);
  }, []);

  useEffect(() => {
    function handleClick(e) {
      if (profileRef.current && !profileRef.current.contains(e.target)) {
        setDropdownOpen(false);
      }
    }
    document.addEventListener("mousedown", handleClick);
    return () => document.removeEventListener("mousedown", handleClick);
  }, []);

  const toggleMenu = () => setMenuOpen(!menuOpen);
  const closeMenu = () => setMenuOpen(false);

  const handleLogout = async () => {
    await localforage.clear();
    window.dispatchEvent(new Event("userStatusChanged")); // fire the event
    navigate("/");
  };

  // Build navLinks dynamically
  const navLinks = [
    { label: "Home", href: "/home" },
    { label: "Featured Content", href: "/public-feed" },
  ];
  if (!loggedIn) {
    navLinks.push({ label: "Ambassador Program", href: "/" });
  }
  if (role === "admin") {
    navLinks.push({ label: "Admin Feed", href: "/admin-feed" });
  }

  return (
    <header className="header">
      <div className="header__logo">
        <img src={logo} alt="नव धारावी Logo" />
      </div>
      <button
        className="hamburger"
        onClick={toggleMenu}
        aria-label="Toggle navigation"
      >
        <span className={menuOpen ? "open" : ""}></span>
        <span className={menuOpen ? "open" : ""}></span>
        <span className={menuOpen ? "open" : ""}></span>
      </button>
      <nav className={`header__nav ${menuOpen ? "open" : ""}`}>
        <ul>
          {navLinks.map((link, idx) => (
            <li key={idx}>
              <a href={link.href} onClick={closeMenu}>
                {link.label}
              </a>
            </li>
          ))}
        </ul>
        {loggedIn && userPhoto && (
          <div
            className="header__profile-photo-wrapper"
            ref={profileRef}
            tabIndex={0}
            onMouseEnter={() => {
              if (dropdownTimeout) clearTimeout(dropdownTimeout);
              setDropdownOpen(true);
            }}
            onMouseLeave={() => {
              const timeout = setTimeout(() => setDropdownOpen(false), 180);
              setDropdownTimeout(timeout);
            }}
            style={{ position: "relative", display: "inline-block" }}
          >
            <div className="header__profile-photo">
              <img src={userPhoto} alt="Profile" />
            </div>
            {dropdownOpen && (
              <div className="header__profile-dropdown">
                <button
                  className="dropdown-link"
                  onClick={() => {
                    navigate("/digital-talent");
                    setDropdownOpen(false);
                  }}
                  type="button"
                  tabIndex={0}
                >
                  Click-Kar Dharavi
                </button>
                <button
                  className="dropdown-link"
                  onClick={() => {
                    navigate("/feed");
                    setDropdownOpen(false);
                  }}
                  type="button"
                  tabIndex={0}
                >
                  Personal Feed
                </button>
                <button
                  className="dropdown-link"
                  onClick={() => {
                    navigate("/home-main");
                    setDropdownOpen(false);
                  }}
                  type="button"
                  tabIndex={0}
                >
                  Reference Page
                </button>
                {/* <button
                  className="dropdown-link"
                  onClick={() => {
                    navigate("/media-gallery");
                    setDropdownOpen(false);
                  }}
                  type="button"
                  tabIndex={0}
                >
                  Media Gallery
                </button> */}
                <button
                  className="dropdown-link logout"
                  onClick={handleLogout}
                  type="button"
                  tabIndex={0}
                >
                  Logout
                </button>
              </div>
            )}
          </div>
        )}
      </nav>
    </header>
  );
};

export default Header;
