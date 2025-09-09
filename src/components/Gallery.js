import React from "react";
import { useNavigate } from "react-router-dom"; // <-- import useNavigate
import "../css/gallery.css";
import img1 from "../assets/gallery1.jpg";
import img2 from "../assets/gallery2.png";
import img3 from "../assets/gallery3.png";
import img4 from "../assets/gallery4.jpg";

const GALLERY_ITEMS = [
  { src: img1, caption: "Spotlight Series" },
  { src: img2, caption: "Stay Informed" },
  { src: img3, caption: "Dharavi's Realities" },
  { src: img4, caption: "Women's Sabha Highlights" },
];

const Gallery = () => {
  const navigate = useNavigate(); // <-- create navigate function

  return (
    <div className="gallery-wrapper">
      <h2 className="gallery-title">Our Vibrant Moments</h2>
      <div className="gallery-grid">
        {GALLERY_ITEMS.map((item, index) => (
          <div key={index} className="gallery-item">
            <div
              className="image-container"
              onClick={() => navigate("/data")}
              style={{ cursor: "pointer" }}
              tabIndex={0}
              onKeyPress={e => { if (e.key === "Enter") navigate("/data"); }}
            >
              <img src={item.src} alt={item.caption} />
            </div>
            <div className="caption">{item.caption}</div>
          </div>
        ))}
      </div>
    </div>
  );
};

export default Gallery;
