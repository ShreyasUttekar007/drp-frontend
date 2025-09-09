import React, { useEffect, useRef, useState } from "react";
import axios from "axios";
import "../css/adminFeed.css";
import { FaCheckCircle, FaRegCircle } from "react-icons/fa";
import { FiMoreVertical } from "react-icons/fi";
import { useNavigate } from "react-router-dom";

const API_URL = process.env.REACT_APP_API_URL;

const isImage = (url) => /\.(jpe?g|png|gif|bmp|webp)$/i.test(url);
const isVideo = (url) => /\.(mp4|mov|avi|webm|mkv)$/i.test(url);

const getAvatar = (name) =>
  `https://api.dicebear.com/7.x/initials/svg?seed=${encodeURIComponent(
    name || "User"
  )}&backgroundColor=b01a8e,fff4e1`;

const TABS = ["All", "Reels", "Short Films"];

const AdminFeed = () => {
  const [entries, setEntries] = useState([]);
  const [err, setErr] = useState("");
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState("All");
  const [popupMedia, setPopupMedia] = useState(null);
  const [menuOpenId, setMenuOpenId] = useState(null);
  const navigate = useNavigate();
  const dropdownRef = useRef(null);
  const [metrics, setMetrics] = useState({
    totalUsers: 0,
    totalPosts: 0,
    totalApprovedPosts: 0,
    totalVerifiedUsers: 2, // fake metric
  });

  useEffect(() => {
    fetchEntries();
    fetchMetrics();
    // eslint-disable-next-line
  }, []);

  const fetchMetrics = async () => {
    try {
      const res = await axios.get(`${API_URL}/digital/digitalcontent/metrics`);
      setMetrics((prev) => ({
        ...prev,
        ...res.data.metrics,
        totalVerifiedUsers: 2, // Always keep this as 2 (fake)
      }));
    } catch (error) {
      setErr("Could not fetch metrics.");
    }
  };

  const fetchEntries = async () => {
    setLoading(true);
    setErr("");
    try {
      const res = await axios.get(`${API_URL}/digital/digitalcontent/all`);
      setEntries(res.data.entries || []);
    } catch (error) {
      setErr("Could not fetch digital content.");
    }
    setLoading(false);
  };

  useEffect(() => {
    const handleClickOutside = (event) => {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target)) {
        setMenuOpenId(null);
      }
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  const goToProfile = (userId) => {
    navigate(`/user/${userId}`);
  };

  const toggleApprove = async (entryId, currentStatus) => {
    try {
      const newStatus =
        currentStatus === "Approved" ? "Not Approved" : "Approved";
      await axios.put(`${API_URL}/digital/digitalcontent/update/${entryId}`, {
        status: newStatus,
      });
      setEntries((prev) =>
        prev.map((e) => (e._id === entryId ? { ...e, status: newStatus } : e))
      );
    } catch (error) {
      alert("Failed to update status");
    }
  };

  // Flattens posts so each media is its own card (works with 3-grid)
  const flatPosts = [];
  for (let entry of entries) {
    const name = entry.name || `User ${entry.phoneNumber?.slice(-4) || ""}`;
    const userPhoto = entry.userPhoto || getAvatar(name);
    const status = entry.status || "Not Approved";
    const userId = entry.userId;
    ["photography", "reels", "shortFilms"].forEach((type) => {
      if (entry[type]) {
        flatPosts.push({
          _id: entry._id + type,
          entryId: entry._id,
          name,
          userId,
          userPhoto,
          status,
          media: entry[type],
          type,
        });
      }
    });
  }

  // Filter for the tab
  const filteredPosts =
    activeTab === "All"
      ? flatPosts
      : flatPosts.filter(
          (p) =>
            (activeTab === "Reels" && p.type === "reels") ||
            (activeTab === "Short Films" && p.type === "shortFilms")
        );

  return (
    <>
      <div className="admin-metrics-panel">
        <div className="admin-metric-card">
          <div className="admin-metric-value">{metrics.totalUsers}</div>
          <div className="admin-metric-label">Total Users</div>
        </div>
        <div className="admin-metric-card">
          <div className="admin-metric-value">{metrics.totalVerifiedUsers}</div>
          <div className="admin-metric-label">Verified Users</div>
        </div>
        <div className="admin-metric-card">
          <div className="admin-metric-value">{metrics.totalPosts}</div>
          <div className="admin-metric-label">Total Posts</div>
        </div>
        <div className="admin-metric-card">
          <div className="admin-metric-value">{metrics.totalApprovedPosts}</div>
          <div className="admin-metric-label">Approved Posts</div>
        </div>
      </div>
      <div className="digital-content-gallery-wrapper">
        {/* Metrics Section */}

        <h2 className="content-gallery-title">Content Review Panel</h2>
        {/* Tab Buttons */}
        <div className="tab-buttons">
          {TABS.map((tab) => (
            <button
              key={tab}
              className={`tab-btn ${activeTab === tab ? "active" : ""}`}
              onClick={() => setActiveTab(tab)}
            >
              {tab}
            </button>
          ))}
        </div>

        {/* Content Section */}
        {loading ? (
          <div className="dcg-msg">Loading...</div>
        ) : err ? (
          <div className="dcg-msg dcg-error">{err}</div>
        ) : filteredPosts.length === 0 ? (
          <div className="dcg-msg">No uploads found.</div>
        ) : (
          <div className="digital-content-grid">
            {filteredPosts.map((post) => (
              <div className="admin-feed-card" key={post._id}>
                <div className="af-user-header">
                  <img
                    src={post.userPhoto}
                    alt={post.name}
                    className="af-user-avatar"
                    onError={(e) => {
                      e.target.onerror = null;
                      e.target.src = getAvatar(post.name);
                    }}
                  />
                  <div className="af-username">{post.name}</div>

                  {/* 3-dot Menu */}
                  <div
                    className="af-menu-btn"
                    onClick={(e) => {
                      e.stopPropagation(); // Prevent closing on outside click
                      setMenuOpenId(menuOpenId === post._id ? null : post._id);
                    }}
                  >
                    <FiMoreVertical />

                    {menuOpenId === post._id && (
                      <div ref={dropdownRef} className="af-dropdown-menu">
                        <button
                          className="af-dropdown-item"
                          onClick={(e) => {
                            e.stopPropagation(); // prevent propagation from button
                            goToProfile(post.userId);
                            setMenuOpenId(null);
                          }}
                        >
                          View Profile
                        </button>
                      </div>
                    )}
                  </div>
                </div>

                <div className="af-media-section">
                  <span
                    className="approve-heart"
                    onClick={(e) => {
                      e.stopPropagation();
                      toggleApprove(post.entryId, post.status);
                    }}
                    title={post.status === "Approved" ? "Unapprove" : "Approve"}
                  >
                    {post.status === "Approved" ? (
                      <FaCheckCircle color="#15bb58" size={22} />
                    ) : (
                      <FaRegCircle color="#bbb" size={22} />
                    )}
                  </span>
                  {isImage(post.media) ? (
                    <img
                      src={post.media}
                      alt={post.type}
                      className="af-media-img"
                    />
                  ) : isVideo(post.media) ? (
                    <video
                      src={post.media}
                      muted
                      playsInline
                      controls
                      className="af-media-img"
                    />
                  ) : null}
                </div>

                <div className="approve-status">{post.status}</div>
              </div>
            ))}
          </div>
        )}

        {/* Popup/Lightbox */}
        {popupMedia && (
          <div
            className="popup-overlay"
            onClick={() => setPopupMedia(null)}
            tabIndex={0}
          >
            <div
              className="popup-media"
              onClick={(e) => e.stopPropagation()}
              tabIndex={0}
            >
              <button
                className="popup-close"
                onClick={() => setPopupMedia(null)}
                aria-label="Close"
              >
                ×
              </button>
              {isImage(popupMedia.url) ? (
                <img src={popupMedia.url} alt="" />
              ) : isVideo(popupMedia.url) ? (
                <video
                  src={popupMedia.url}
                  controls
                  autoPlay
                  style={{ maxHeight: "70vh", maxWidth: "100%" }}
                />
              ) : null}
            </div>
          </div>
        )}
      </div>
    </>
  );
};

export default AdminFeed;
