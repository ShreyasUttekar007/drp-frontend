import React, { useEffect, useRef, useState } from "react";
import { FaChevronLeft, FaChevronRight } from "react-icons/fa";
import { useNavigate } from "react-router-dom";
import "../css/homepage.css";
import banner1 from "../assets/1.png";
import banner2 from "../assets/2.png";
import banner3 from "../assets/3.png";
import banner4 from "../assets/4.png";
import banner5 from "../assets/5.png";
import banner6 from "../assets/6.png";
import banner7 from "../assets/7.png";
import banner8 from "../assets/8.png";
import { FaVolumeMute, FaVolumeUp } from "react-icons/fa";
import navDharaviVideo from "../assets/navDharavi.mp4";
import localforage from "localforage";

const BANNERS = [
  {
    src: banner8,
    type: "image",
    alt: "Banner 1",
  },
  {
    src: banner2,
    type: "image",
    alt: "Banner 2",
    text: "Ganpati Celebrations",
  },
  {
    src: banner3,
    type: "image",
    alt: "Banner 3",
    text: "Navratri Nights in Dharavi",
  },
  {
    src: banner4,
    type: "image",
    alt: "Banner 4",
    text: "Dharavi's Got Talent",
  },
  { src: banner5, type: "image", alt: "Banner 5", text: "Dharavi Sports Fest" },
  {
    src: banner6,
    type: "image",
    alt: "Banner 6",
    text: "Women's Sabha",
  },
  {
    src: banner7,
    type: "image",
    alt: "Banner 7",
    text: "Entrepreneurship Camps",
  },
  {
    src: banner1,
    type: "image",
    alt: "Banner 8",
    text: "Photography & Reel-Making",
  },
];

const HomePage = () => {
  const navigate = useNavigate();
  const [current, setCurrent] = useState(0);
  const [paused, setPaused] = useState(false);
  const intervalRef = useRef(null);

  // State for custom video controls
  const videoRef = useRef(null);
  const [isMuted, setIsMuted] = useState(true);
  const [currentTime, setCurrentTime] = useState(0);
  const [duration, setDuration] = useState(0);

  const [loggedIn, setLoggedIn] = useState(false);

  useEffect(() => {
    async function checkLogin() {
      const userId = await localforage.getItem("userId");
      setLoggedIn(!!userId);
    }
    checkLogin();
  }, []);

  useEffect(() => {
    const video = videoRef.current;
    if (!video) return;

    // Set duration once metadata loads
    const handleLoadedMetadata = () => setDuration(video.duration || 0);
    const handleTimeUpdate = () => setCurrentTime(video.currentTime);

    video.addEventListener("loadedmetadata", handleLoadedMetadata);
    video.addEventListener("timeupdate", handleTimeUpdate);

    return () => {
      video.removeEventListener("loadedmetadata", handleLoadedMetadata);
      video.removeEventListener("timeupdate", handleTimeUpdate);
    };
  }, []);

  // Handle seeker change
  const handleSeekerChange = (e) => {
    const newTime = Number(e.target.value);
    setCurrentTime(newTime);
    if (videoRef.current) {
      videoRef.current.currentTime = newTime;
    }
  };

  // Handle mute/unmute
  const toggleMute = () => {
    setIsMuted((prev) => {
      if (videoRef.current) videoRef.current.muted = !prev;
      return !prev;
    });
  };

  useEffect(() => {
    if (paused) return;
    intervalRef.current = setInterval(() => {
      setCurrent((prev) => (prev + 1) % BANNERS.length);
    }, 3000);
    return () => clearInterval(intervalRef.current);
  }, [paused]);

  const prevSlide = () => {
    setCurrent((prev) => (prev - 1 + BANNERS.length) % BANNERS.length);
    setPaused(true);
  };

  const nextSlide = () => {
    setCurrent((prev) => (prev + 1) % BANNERS.length);
    setPaused(true);
  };

  function formatTime(sec) {
    if (!sec || isNaN(sec)) return "0:00";
    const m = Math.floor(sec / 60);
    const s = Math.floor(sec % 60);
    return `${m}:${s < 10 ? "0" : ""}${s}`;
  }

  return (
    <div>
      <div
        className="banner-carousel"
        onMouseEnter={() => setPaused(true)}
        onMouseLeave={() => setPaused(false)}
      >
        <button className="carousel-arrow left" onClick={prevSlide}>
          <FaChevronLeft />
        </button>
        <div className="banner-track-outer">
          <div
            className="banner-track-inner"
            style={{
              transform: `translateX(-${current * 100}%)`,
              width: `${BANNERS.length * 100}%`,
            }}
          >
            {BANNERS.map((banner, i) => (
              <div className="banner-slide" key={i}>
                {banner.type === "image" ? (
                  <img
                    src={banner.src}
                    alt={banner.alt}
                    className="banner-img"
                  />
                ) : (
                  <video
                    src={banner.src}
                    autoPlay
                    loop
                    muted
                    className="banner-img"
                  />
                )}
                {banner.text && (
                  <div
                    className={`banner-overlay-text ${
                      i === current ? "active" : ""
                    }`}
                  >
                    <h2>{banner.text}</h2>
                  </div>
                )}
              </div>
            ))}
          </div>
        </div>
        <button className="carousel-arrow right" onClick={nextSlide}>
          <FaChevronRight />
        </button>
        <div className="carousel-dots">
          {BANNERS.map((_, i) => (
            <span
              key={i}
              className={i === current ? "dot active" : "dot"}
              onClick={() => {
                setCurrent(i);
                setPaused(true);
              }}
            />
          ))}
        </div>
      </div>

      {/* --- Below Banner Text/Video Section --- */}
      <div className="below-banner-row">
        <div className="below-left">
          <p>
            NavDharavi is a people-powered movement to change the way the world
            sees Dharavi… and how Dharavi sees itself.
          </p>
          <p>
            We’re creating spaces for stories, festivals, talent, sports, and
            local leadership — all leading up to a new, dignified future for
            superb Dharavikars.
          </p>
          <h3>
            Whether you're a resident, a student, a professional, a business
            owner, an artist, or just someone who loves Dharavi — we need your
            voice.
          </h3>
          <div className="ambassador-btn-container">
            <button
              className="ambassador-nav-btn"
              onClick={() => navigate(loggedIn ? "/home-main" : "/ambassador")}
            >
              Join our Movement
            </button>
          </div>
        </div>
        <div className="ambassador-separator"></div>
        <div className="below-right">
          <div className="custom-video-player">
            <video
              ref={videoRef}
              src={navDharaviVideo}
              className="home-video"
              autoPlay
              loop
              muted={isMuted}
              playsInline
              controls={false}
              style={{ width: "100%", borderRadius: "12px" }}
            />

            {/* Seeker */}

            {/* Controls Row */}
            <div
              style={{
                display: "flex",
                alignItems: "center",
                gap: "14px",
                marginTop: "8px",
                width: "100%",
                padding: "8px 14px",
                background: "rgba(255,255,255,0.9)", // subtle white background
                borderRadius: "18px",
                boxShadow: "0 2px 12px rgba(40, 60, 90, 0.08)",
                position: "relative",
              }}
            >
              {/* Mute/Unmute Button */}
              <button
                onClick={toggleMute}
                style={{
                  background: "#f4f7fa",
                  border: "none",
                  borderRadius: "50%",
                  width: 36,
                  height: 36,
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                  boxShadow: "0 1px 4px rgba(80, 90, 120, 0.08)",
                  transition: "background 0.2s",
                  cursor: "pointer",
                  outline: "none",
                }}
                tabIndex={0}
                aria-label={isMuted ? "Unmute Video" : "Mute Video"}
              >
                {isMuted ? (
                  <FaVolumeMute size={20} color="#b01a8e" />
                ) : (
                  <FaVolumeUp size={20} color="#b01a8e" />
                )}
              </button>

              {/* Seeker */}
              <input
                type="range"
                min="0"
                max={duration}
                step="0.1"
                value={currentTime}
                onChange={handleSeekerChange}
                style={{
                  flex: 1,
                  accentColor: "#b01a8e",
                  height: "4px",
                  borderRadius: "2px",
                  background: "transparent",
                  cursor: "pointer",
                }}
              />

              {/* Timestamp */}
              <span className="timestamp">
                {formatTime(currentTime)} / {formatTime(duration)}
              </span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default HomePage;
