import React, { useEffect, useState } from "react";
import localforage from "localforage";
import axios from "axios";
import "../css/feed.css";

const API_URL = process.env.REACT_APP_API_URL;

const isImage = (url) => /\.(jpe?g|png|gif|bmp|webp)$/i.test(url);
const isVideo = (url) => /\.(mp4|mov|avi|webm|mkv)$/i.test(url);

const TABS = ["All", "Reels", "Short Films"];

const Feed = () => {
  const [entries, setEntries] = useState([]);
  const [err, setErr] = useState("");
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState("All");
  const [popupMedia, setPopupMedia] = useState(null);
  const [editModeId, setEditModeId] = useState(null);
  const [captionText, setCaptionText] = useState("");

  useEffect(() => {
    async function fetchEntries() {
      setLoading(true);
      setErr("");
      try {
        const number = await localforage.getItem("number");
        if (!number) {
          setErr("No phone number found.");
          setLoading(false);
          return;
        }
        const res = await axios.get(
          `${API_URL}/digital/digitalcontent/by-phone/${encodeURIComponent(number)}`
        );
        setEntries(res.data.entries || []);
      } catch (error) {
        setErr("Could not fetch digital content.");
      }
      setLoading(false);
    }
    fetchEntries();
  }, []);

  const handleEdit = (id) => {
    const entry = entries.find((e) => e._id === id);
    setCaptionText(entry?.caption || "");
    setEditModeId(id);
  };

  const handleSave = async (id) => {
    if (captionText.length > 300) {
      alert("Caption must be under 300 characters.");
      return;
    }
    try {
      const response = await axios.put(
        `${API_URL}/digital/digitalcontent/update/${id}`,
        {
          caption: captionText,
        }
      );
      if (response.data.success) {
        const updatedEntry = response.data.entry;
        setEntries((prev) =>
          prev.map((e) =>
            e._id === id ? { ...e, caption: updatedEntry.caption } : e
          )
        );
        setEditModeId(null);
      } else {
        alert("Could not update caption.");
      }
    } catch (err) {
      console.error(err);
      alert("Error updating caption.");
    }
  };

  const handleDelete = async (id) => {
    // Confirm before delete
    if (!window.confirm("Are you sure you want to delete this entry? This cannot be undone.")) {
      return;
    }
    try {
      await axios.delete(`${API_URL}/digital/digitalcontent/${id}`);
      setEntries((prev) => prev.filter((e) => e._id !== id));
    } catch (err) {
      alert("Could not delete entry.");
      console.error(err);
    }
  };

  const renderMedia = (entry, type) => {
    const mediaUrl = entry[type];
    if (!mediaUrl) return null;

    return (
      <div className="insta-content-card" key={entry._id + type} style={{ position: "relative" }}>
        {/* Bin/Delete Icon */}
        <button
          className="delete-btn"
          onClick={() => handleDelete(entry._id)}
          title="Delete Entry"
        >
          <svg width="22" height="22" fill="none" viewBox="0 0 24 24">
            <path
              d="M8.5 10v6m3-6v6m3-6v6M5 7h14m-1.5 0V5.5A2.5 2.5 0 0 0 15 3H9A2.5 2.5 0 0 0 6.5 5.5V7m2 13h7a2 2 0 0 0 2-2V7H6v11a2 2 0 0 0 2 2z"
              stroke="#c62b3f"
              strokeWidth="1.6"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
          </svg>
        </button>

        <div
          className="media-wrapper"
          onClick={() => setPopupMedia({ url: mediaUrl, type })}
        >
          {isImage(mediaUrl) ? (
            <img src={mediaUrl} alt={type} />
          ) : (
            <video src={mediaUrl} muted playsInline controls />
          )}
        </div>

        {entry.caption && editModeId !== entry._id && (
          <div className="caption-display">{entry.caption}</div>
        )}

        {editModeId === entry._id ? (
          <div className="edit-caption-box">
            <textarea
              value={captionText}
              onChange={(e) => setCaptionText(e.target.value)}
              maxLength={300}
              placeholder="Enter caption (max 300 characters)"
            />
            <button onClick={() => handleSave(entry._id)}>Save</button>
            <button onClick={() => setEditModeId(null)}>Cancel</button>
          </div>
        ) : (
          <button
            className="edit-caption-btn"
            onClick={() => handleEdit(entry._id)}
          >
            {entry.caption ? "Edit Caption" : "Add Caption"}
          </button>
        )}
      </div>
    );
  };

  const getFilteredContent = () => {
    return entries.flatMap((entry) => {
      if (activeTab === "All") {
        return ["photography", "reels", "shortFilms"]
          .map((type) => renderMedia(entry, type))
          .filter(Boolean);
      } else if (activeTab === "Reels") {
        return renderMedia(entry, "reels");
      } else if (activeTab === "Short Films") {
        return renderMedia(entry, "shortFilms");
      }
      return null;
    });
  };

  return (
    <div className="digital-content-gallery-wrapper">
      <h2 className="content-gallery-title">Your Digital Talent Submissions</h2>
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

      {loading ? (
        <div className="dcg-msg">Loading...</div>
      ) : err ? (
        <div className="dcg-msg dcg-error">{err}</div>
      ) : entries.length === 0 ? (
        <div className="dcg-msg">No uploads found.</div>
      ) : (
        <div className="digital-content-grid">{getFilteredContent()}</div>
      )}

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
  );
};

export default Feed;
