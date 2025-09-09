import React, { useEffect, useRef, useState } from "react";
import AWS from "aws-sdk";
import localforage from "localforage";
import "../css/digitalTalentShow.css";
import bannerImg from "../assets/digital-talent.png";
import axios from "axios";

const S3_BUCKET = "drp-project";
const REGION = process.env.REACT_APP_AWS_REGION;
const ACCESS_KEY = process.env.REACT_APP_AWS_ACCESS_KEY_ID;
const SECRET_KEY = process.env.REACT_APP_AWS_SECRET_ACCESS_KEY;

AWS.config.update({
  accessKeyId: ACCESS_KEY,
  secretAccessKey: SECRET_KEY,
  region: REGION,
});
const s3 = new AWS.S3();

const uploadTypes = [
  {
    key: "photography",
    label: "Photography",
    accept: "image/*",
    guideline:
      "Upload clear, original photographs (JPG/PNG, max 10MB). No copyright violation.",
  },
  {
    key: "reels",
    label: "Reels",
    accept: "video/*",
    guideline:
      "Upload vertical videos (MP4, max 30MB, less than 60s). No copyright music.",
  },
  {
    key: "shortFilms",
    label: "Short Films",
    accept: "video/*",
    guideline:
      "Upload original short films (MP4, max 100MB, max 10 min). Must be your own work.",
  },
];

const API_URL = process.env.REACT_APP_API_URL;

const DigitalTalentShow = () => {
  const [phoneNumber, setPhoneNumber] = useState("");
  const [uploaded, setUploaded] = useState({});
  const [guidelineOpen, setGuidelineOpen] = useState({});
  const [msg, setMsg] = useState("");

  // Get phone from localforage
  useEffect(() => {
    localforage.getItem("number").then(setPhoneNumber);
  }, []);

  // Upload handler
  const handleFileChange = (type, file) => {
    if (!file) return;
    setMsg("Uploading...");
    const s3Key = `digital-talent/${phoneNumber}/${type}/${Date.now()}_${
      file.name
    }`;

    const params = {
      Bucket: S3_BUCKET,
      Key: s3Key,
      Body: file,
      ContentType: file.type,
    };

    s3.upload(params, async (err, data) => {
      if (err) {
        setMsg("Upload failed: " + err.message);
        return;
      }
      setMsg("Saving to database...");

      try {
        // Construct the payload dynamically
        const payload = {
          phoneNumber,
          [type]: data.Location,
        };

        await axios.post(`${API_URL}/digital/digitalcontent/upload`, payload);

        setMsg("Uploaded and saved!");
        setUploaded((prev) => ({ ...prev, [type]: data.Location }));
      } catch (error) {
        setMsg(
          "Upload to S3 worked, but DB save failed: " +
            (error.response?.data?.message || error.message)
        );
      }
    });
  };

  useEffect(() => {
    if (!msg) return;
    const timer = setTimeout(() => setMsg(""), 3000);
    return () => clearTimeout(timer);
  }, [msg]);

  const inputRefs = {
    photography: useRef(null),
    reels: useRef(null),
    shortFilms: useRef(null),
  };

  return (
    <>
      <div className="digital-banner-outer">
        <img
          src={bannerImg}
          className="digital-banner-img"
          alt="Click-Kar Dharavi Banner"
        />
      </div>

      <div className="digital-talent-show-wrapper">
        <h2 className="Content-title">Click-Kar Dharavi</h2>
        <div className="digital-upload-grid">
          {uploadTypes.map((item) => (
            <div className="digital-upload-cell" key={item.key}>
              <div className="digital-upload-title">{item.label}</div>
              <>
                <button
                  className="digital-upload-btn"
                  type="button"
                  onClick={() =>
                    inputRefs[item.key].current &&
                    inputRefs[item.key].current.click()
                  }
                  disabled={!!uploaded[item.key]} // Optionally disable after upload
                >
                  {uploaded[item.key] ? "Uploaded" : `Upload ${item.label}`}
                </button>
                <input
                  ref={inputRefs[item.key]}
                  id={`file-input-${item.key}`}
                  type="file"
                  accept={item.accept}
                  style={{ display: "none" }}
                  onChange={(e) =>
                    handleFileChange(item.key, e.target.files[0])
                  }
                />
              </>
              <div
                className="guideline-link"
                onClick={() =>
                  setGuidelineOpen((prev) => ({
                    ...prev,
                    [item.key]: !prev[item.key],
                  }))
                }
                tabIndex={0}
                role="button"
                aria-label={
                  guidelineOpen[item.key]
                    ? "Hide Guidelines"
                    : "Show Guidelines"
                }
                onKeyPress={(e) => {
                  if (e.key === "Enter" || e.key === " ") {
                    setGuidelineOpen((prev) => ({
                      ...prev,
                      [item.key]: !prev[item.key],
                    }));
                  }
                }}
              >
                <span>
                  {guidelineOpen[item.key]
                    ? "Hide Guidelines"
                    : "Show Guidelines"}
                </span>
                <span
                  className={`arrow ${
                    guidelineOpen[item.key] ? "arrow-up" : "arrow-down"
                  }`}
                >
                  ▼
                </span>
              </div>
              {guidelineOpen[item.key] && (
                <div className="digital-guideline">{item.guideline}</div>
              )}
            </div>
          ))}
        </div>
        <div style={{ color: "#b01a8e", marginTop: 16 }}>{msg}</div>
      </div>
      <h2 className="Content-title">Themes</h2>
      <div className="dts-themes-panel">
        <div className="dts-theme-item">
          <span className="dts-theme-icon" role="img" aria-label="People">
            &#11088;&#11088;&#11088;
          </span>
          <div className="dts-theme-title">People of Dharavi</div>
          <div className="dts-theme-sub">
            <em>Chehro ki kahani</em>
          </div>
          <div className="dts-theme-desc">
            Tell the story of someone who inspires you — family, friend, or{" "}
            neighbour.
          </div>
        </div>
        <div className="dts-theme-item">
          <span className="dts-theme-icon" role="img" aria-label="Dreams">
            &#9729;&#65039;
          </span>
          <div className="dts-theme-title">Dreams vs. Realities</div>
          <div className="dts-theme-sub">
            <em>Sach bhi apna, sapna bhi</em>
          </div>
          <div className="dts-theme-desc">
            Capture Dharavi as it is — and how you dream it could be.
          </div>
        </div>
        <div className="dts-theme-item">
          <span className="dts-theme-icon" role="img" aria-label="Art">
            &#9881;&#65039;
          </span>
          <div className="dts-theme-title">Art and Culture</div>
          <div className="dts-theme-sub">
            <em>Pehchan - hamari kala</em>
          </div>
          <div className="dts-theme-desc">
            Showcase your skills, style, and cultural pride — from dance to
            graffiti.
          </div>
        </div>
        <div className="dts-theme-item">
          <span className="dts-theme-icon" role="img" aria-label="Home">
            &#128205;
          </span>
          <div className="dts-theme-title">Jahan Hum Rehte Hai</div>
          <div className="dts-theme-sub">
            <em>Har gali ek kahani hai</em>
          </div>
          <div className="dts-theme-desc">
            Show us your home, your galli, your corner. What makes your space
            special — the colors, the people, the energy?
          </div>
        </div>
        <div className="dts-theme-item">
          <span className="dts-theme-icon" role="img" aria-label="Work">
            &#128188;
          </span>
          <div className="dts-theme-title">Kaam ki Kahaniya</div>
          <div className="dts-theme-sub">
            <em>Mehnat ka apna swag hai</em>
          </div>
          <div className="dts-theme-desc">
            From chota businesses to kaamgaar work — capture the spirit of
            labour, ambition, and creativity. What does “kaam” mean to you?
          </div>
        </div>
      </div>
    </>
  );
};

export default DigitalTalentShow;
