import React, { useEffect, useState } from "react";
import { useParams } from "react-router-dom";
import axios from "axios";
import {
  FaInstagram,
  FaFacebook,
  FaYoutube,
  FaTwitter,
  FaLink,
  FaPhone,
  FaBirthdayCake,
  FaBriefcase,
  FaKey,
  FaHome,
  FaBullhorn,
} from "react-icons/fa";
import "../css/userProfile.css";

const API_URL = process.env.REACT_APP_API_URL;

const SOCIAL_ICONS = {
  Instagram: FaInstagram,
  Facebook: FaFacebook,
  YouTube: FaYoutube,
  Twitter: FaTwitter,
  Other: FaLink,
};

const UserProfile = () => {
  const { userId } = useParams();
  const [user, setUser] = useState(null);
  const [err, setErr] = useState("");
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function fetchUser() {
      setLoading(true);
      try {
        const res = await axios.get(`${API_URL}/auth/users/${userId}`);
        setUser(res.data);
        setErr("");
      } catch (error) {
        setErr("Could not load user profile");
      }
      setLoading(false);
    }
    fetchUser();
  }, [userId]);

  if (loading) return <div className="upf-msg">Loading...</div>;
  if (err) return <div className="upf-msg upf-error">{err}</div>;
  if (!user) return null;

  // Convert object to array
  const socialLinks = user.socialMediaLinks
    ? Object.entries(user.socialMediaLinks)
        .filter(([_, url]) => !!url) // Filter out empty/null
        .map(([type, url]) => ({ type, url }))
    : [];

  return (
    <div className="upf-card-wrapper">
      <div className="upf-card slide-in">
        <img
          src={user.photo || "/default-avatar.png"}
          alt={user.name}
          className="upf-avatar"
          onError={(e) => {
            e.target.onerror = null;
            e.target.src = "/default-avatar.png";
          }}
        />
        <div className="upf-info">
          <div className="upf-header">
            <div className="upf-name">{user.name}</div>
            <div className="upf-field">
              <FaPhone /> {user.phoneNumber}
            </div>
            <div className="upf-field">
              <FaBirthdayCake /> Age: {user.age}
            </div>
          </div>

          <div className="upf-details">
            <div className="upf-field">
              <FaBriefcase /> Profession: {user.profession}
            </div>
            <div className="upf-field">
              <FaKey /> Referral Code: {user.code}
            </div>
            <div className="upf-field">
              <FaHome /> Resident of Dharavi:{" "}
              <strong
                className={user.residentOfDharavi === "yes" ? "yes" : "no"}
              >
                {user.residentOfDharavi}
              </strong>
            </div>
            <div className="upf-field">
              <FaBullhorn /> Social Media Influencer:{" "}
              <strong
                className={user.socialMediaInfluencer === "yes" ? "yes" : "no"}
              >
                {user.socialMediaInfluencer}
              </strong>
            </div>
            {socialLinks.length > 0 && (
              <div className="upf-links">
                {socialLinks.map((link, idx) => {
                  const Icon = SOCIAL_ICONS[link.type] || FaLink;
                  return (
                    <a
                      key={idx}
                      href={link.url}
                      className="upf-social-icon"
                      target="_blank"
                      rel="noopener noreferrer"
                      title={link.type}
                    >
                      <Icon size={24} />
                    </a>
                  );
                })}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default UserProfile;
