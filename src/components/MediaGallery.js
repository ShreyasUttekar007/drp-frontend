import React, { useEffect, useState } from "react";
import localforage from "localforage";
import axios from "axios";
import "../css/mediaGallery.css";

const API_URL = process.env.REACT_APP_API_URL;

const formatDate = (isoString) => {
  if (!isoString) return "";
  const date = new Date(isoString);
  return date.toLocaleDateString(undefined, {
    year: "numeric",
    month: "short",
    day: "numeric",
  });
};

const MediaGallery = () => {
  const [media, setMedia] = useState([]);
  const [loading, setLoading] = useState(true);
  const [err, setErr] = useState("");

  useEffect(() => {
    async function fetchMedia() {
      try {
        setLoading(true);
        const number = await localforage.getItem("number");
        if (!number) {
          setErr("No WhatsApp number found.");
          setLoading(false);
          return;
        }
        const plainNumber = number.replace(/^whatsapp:/, "");
        const res = await axios.get(
          `${API_URL}/auth/by-wa-number/${encodeURIComponent(plainNumber)}`
        );
        setMedia(res.data);
        setLoading(false);
      } catch (error) {
        setErr("Failed to load media.");
        setLoading(false);
      }
    }
    fetchMedia();
  }, []);

  if (loading) return <div style={{ textAlign: "center" }}>Loading...</div>;
  if (err)
    return <div style={{ color: "#b01a8e", textAlign: "center" }}>{err}</div>;

  return (
    <div className="media-gallery-wrapper">
      <h2 className="gallery-title">Your Uploaded Media</h2>
      <div className="media-grid">
        {media.length === 0 ? (
          <div
            style={{
              gridColumn: "span 3",
              textAlign: "center",
              color: "#b01a8e",
            }}
          >
            No media found.
          </div>
        ) : (
          media.map((item, idx) =>
            item.media_url ? (
              <div className="media-cell" key={idx}>
                <img
                  src={item.media_url}
                  alt={`Media ${idx + 1}`}
                  className="media-img"
                  loading="lazy"
                />
                <div className="media-overlay">
                  {item.message ? (
                    <span>
                      {item.message}
                      <span style={{ fontWeight: 400, marginLeft: 7, fontSize: "0.96em" }}>
                        {item.timestamp && (
                          <> • {formatDate(item.timestamp)}</>
                        )}
                      </span>
                    </span>
                  ) : (
                    <span>
                      Uploaded{item.timestamp && (
                        <> • {formatDate(item.timestamp)}</>
                      )}
                    </span>
                  )}
                </div>
              </div>
            ) : null
          )
        )}
      </div>
    </div>
  );
};

export default MediaGallery;
