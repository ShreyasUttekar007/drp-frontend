import React, { useEffect, useState } from "react";
import axios from "axios";
import AWS from "aws-sdk";
import "../css/form.css";
import { useNavigate } from "react-router-dom";

const SOCIAL_OPTIONS = ["Instagram", "YouTube", "Facebook", "Twitter", "Other"];

// AWS S3 config from .env (must be public for frontend use)
AWS.config.update({
  accessKeyId: process.env.REACT_APP_AWS_ACCESS_KEY_ID,
  secretAccessKey: process.env.REACT_APP_AWS_SECRET_ACCESS_KEY,
  region: process.env.REACT_APP_AWS_REGION,
});

const API_URL = process.env.REACT_APP_API_URL;
const s3 = new AWS.S3();

const Register = () => {
  const [step, setStep] = useState(1);
  const [form, setForm] = useState({
    name: "",
    phoneNumber: "",
    age: "",
    profession: "",
    referralCode: "",
    residentOfDharavi: "",
    socialMediaInfluencer: "",
    socialMediaInfluencerOn: [],
    socialMediaLinks: {},
    photo: "",
    password: "",
    confirmPassword: "",
  });

  const [photoFile, setPhotoFile] = useState(null);
  const [loading, setLoading] = useState(false);
  const [msg, setMsg] = useState("");
  const navigate = useNavigate();

  useEffect(() => {
    if (!msg) return;
    const timer = setTimeout(() => {
      setMsg("");
      if (msg.toLowerCase().includes("registration successful")) {
        navigate("/login");
      }
    }, 5000);
    return () => clearTimeout(timer);
  }, [msg, navigate]);

  // Handle standard input
  const handleChange = (e) => {
    const { name, value } = e.target;
    setForm({ ...form, [name]: value });
  };

  // Handle photo file
  const handlePhotoChange = (e) => {
    const file = e.target.files[0];
    setPhotoFile(file);
  };

  // Handle social media checkbox
  const handleCheckboxChange = (e) => {
    const { value, checked } = e.target;
    const newSelected = [...form.socialMediaInfluencerOn];
    const newLinks = { ...form.socialMediaLinks };

    if (checked) {
      if (!newSelected.includes(value)) newSelected.push(value);
      if (!newLinks[value]) newLinks[value] = ""; // safely init
    } else {
      const index = newSelected.indexOf(value);
      if (index > -1) newSelected.splice(index, 1);
      delete newLinks[value];
    }

    setForm({
      ...form,
      socialMediaInfluencerOn: newSelected,
      socialMediaLinks: newLinks,
    });
  };

  // Next step validation
  const handleNext = (e) => {
    e.preventDefault();

    if (!form.residentOfDharavi || !form.socialMediaInfluencer) {
      setMsg("Please answer all questions.");
      return;
    }

    if (
      form.socialMediaInfluencer === "yes" &&
      (!form.socialMediaInfluencerOn ||
        form.socialMediaInfluencerOn.length === 0)
    ) {
      setMsg("Select at least one social media platform.");
      return;
    }

    if (
      form.socialMediaInfluencer === "yes" &&
      form.socialMediaInfluencerOn.some(
        (platform) => !form.socialMediaLinks[platform]
      )
    ) {
      setMsg("Please enter link for all selected platforms.");
      return;
    }

    setMsg("");
    setStep(2);
  };

  // S3 photo upload (returns the file url or throws)
  const uploadPhotoToS3 = async (file) => {
    const fileName = `user_photos/${Date.now()}_${file.name.replace(
      /\s+/g,
      ""
    )}`;
    const params = {
      Bucket: "drp-project", // Change to your bucket name
      Key: fileName,
      Body: file,
      ContentType: file.type,
    };

    return new Promise((resolve, reject) => {
      s3.upload(params, (err, data) => {
        if (err) return reject(err);
        resolve(data.Location); // The public URL
      });
    });
  };

  // Form submit
  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setMsg("");

    // Password match check
    if (form.password !== form.confirmPassword) {
      setMsg("Passwords do not match.");
      setLoading(false);
      return;
    }
    // Password requirements check
    if (!/^(?=.*[A-Za-z])(?=.*\d)(?=.*[@$!%*#?&]).{8,}$/.test(form.password)) {
      setMsg(
        "Password must be 8+ chars, include a letter, a number and a special character."
      );
      setLoading(false);
      return;
    }

    let photo = form.photo;
    try {
      if (photoFile) {
        photo = await uploadPhotoToS3(photoFile);
      }

      const payload = {
        ...form,
        photo,
        password: form.password,
      };

      const res = await axios.post(`${API_URL}/auth/signup`, payload);
      setMsg("Registration successful! You can now login.");
      setForm({
        name: "",
        phoneNumber: "",
        age: "",
        profession: "",
        referralCode: "",
        residentOfDharavi: "",
        socialMediaInfluencer: "",
        socialMediaInfluencerOn: [],
        photo: "",
        password: "",
        confirmPassword: "",
      });
      setPhotoFile(null);
      setStep(1);
    } catch (err) {
      setMsg(err.response?.data?.message || "Registration failed.");
    }
    setLoading(false);
  };

  return (
    <div className="form-container">
      <h2>Register for Ambassador Program</h2>
      <form className="form" onSubmit={step === 1 ? handleNext : handleSubmit}>
        {msg && <div className="form-msg">{msg}</div>}
        {step === 1 && (
          <>
            {/* Resident */}
            <div className="form-row">
              <label className="form-label">
                Are you a resident of Dharavi?
              </label>
              <div className="form-radio-group">
                <label>
                  <input
                    type="radio"
                    name="residentOfDharavi"
                    value="yes"
                    checked={form.residentOfDharavi === "yes"}
                    onChange={handleChange}
                    required
                  />
                  Yes
                </label>
                <label>
                  <input
                    type="radio"
                    name="residentOfDharavi"
                    value="no"
                    checked={form.residentOfDharavi === "no"}
                    onChange={handleChange}
                    required
                  />
                  No
                </label>
              </div>
            </div>
            {/* Social Media Influencer */}
            <div className="form-row">
              <label className="form-label">
                Are you a Social Media Influencer?
              </label>
              <div className="form-radio-group">
                <label>
                  <input
                    type="radio"
                    name="socialMediaInfluencer"
                    value="yes"
                    checked={form.socialMediaInfluencer === "yes"}
                    onChange={handleChange}
                    required
                  />
                  Yes
                </label>
                <label>
                  <input
                    type="radio"
                    name="socialMediaInfluencer"
                    value="no"
                    checked={form.socialMediaInfluencer === "no"}
                    onChange={handleChange}
                    required
                  />
                  No
                </label>
              </div>
            </div>

            {form.socialMediaInfluencer === "yes" && (
              <div className="form-row">
                <label className="form-label">
                  Which social media platforms?
                </label>
                <div className="form-checkbox-group">
                  {SOCIAL_OPTIONS.map((option) => (
                    <label key={option}>
                      <input
                        type="checkbox"
                        value={option}
                        checked={form.socialMediaInfluencerOn.includes(option)}
                        onChange={handleCheckboxChange}
                      />
                      {option}
                    </label>
                  ))}
                </div>
              </div>
            )}
            {form.socialMediaInfluencer === "yes" &&
              form.socialMediaInfluencerOn.map((platform) => (
                <div key={platform} className="form-row">
                  <input
                    type="url"
                    name={`link-${platform}`}
                    placeholder={`Enter your ${platform} link`}
                    value={form.socialMediaLinks[platform] || ""}
                    onChange={(e) =>
                      setForm((prevForm) => ({
                        ...prevForm,
                        socialMediaLinks: {
                          ...prevForm.socialMediaLinks,
                          [platform]: e.target.value,
                        },
                      }))
                    }
                    className="form-input"
                    required
                  />
                </div>
              ))}

            <button type="submit" className="form-theme-btn">
              Next
            </button>
          </>
        )}
        {step === 2 && (
          <>
            <div className="form-row">
              <input
                name="name"
                value={form.name}
                onChange={handleChange}
                placeholder="Full Name"
                required
                className="form-input"
              />
              <input
                name="phoneNumber"
                value={form.phoneNumber}
                onChange={handleChange}
                placeholder="Phone Number"
                required
                className="form-input"
              />
            </div>
            <div className="form-row">
              <input
                name="age"
                value={form.age}
                onChange={handleChange}
                placeholder="Age"
                className="form-input"
                type="number"
                min="1"
              />
              <input
                name="profession"
                value={form.profession}
                onChange={handleChange}
                placeholder="Profession"
                className="form-input"
              />
            </div>
            {/* Photo Upload */}
            <div
              className="form-row"
              style={{ flexDirection: "row", alignItems: "center", gap: 10 }}
            >
              <span
                style={{ fontWeight: 600, color: "#b01a8e", fontSize: "1rem" }}
              >
                Upload Your Photo
              </span>
              <input
                type="file"
                accept="image/*"
                onChange={handlePhotoChange}
                className="form-input"
                style={{ flex: 1, minWidth: 0 }}
              />
            </div>
            {/* Password Field */}
            <div className="form-row">
              <input
                name="password"
                value={form.password}
                onChange={handleChange}
                placeholder="Password"
                className="form-input"
                type="password"
                required
                minLength={8}
                autoComplete="new-password"
              />
            </div>
            <div className="form-row" style={{ marginTop: "-16px" }}>
              <small style={{ color: "#b01a8e" }}>
                Password must be at least 8 characters, contain a letter, a
                number, and a special character (@, #, $, etc.).
              </small>
            </div>
            <div className="form-row">
              <input
                name="confirmPassword"
                value={form.confirmPassword}
                onChange={handleChange}
                placeholder="Confirm Password"
                className="form-input"
                type="password"
                required
                autoComplete="new-password"
              />
            </div>

            <div className="form-row">
              <input
                name="referralCode"
                value={form.referralCode}
                onChange={handleChange}
                placeholder="Referral Code (optional)"
                className="form-input"
              />
            </div>
            <div
              className="form-row"
              style={{ flexDirection: "row", gap: "16px" }}
            >
              <button
                type="button"
                className="form-theme-btn"
                style={{ flex: 1, background: "#eee", color: "#b01a8e" }}
                onClick={() => setStep(1)}
                disabled={loading}
              >
                Back
              </button>
              <button
                type="submit"
                className="form-theme-btn"
                style={{ flex: 1 }}
                disabled={loading}
              >
                {loading ? "Registering..." : "Register"}
              </button>
            </div>
          </>
        )}
      </form>
    </div>
  );
};

export default Register;
