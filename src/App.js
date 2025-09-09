import React, { useEffect, useState } from "react";
import { BrowserRouter as Router, Routes, Route } from "react-router-dom";
import Header from "./components/Header";
import Footer from "./components/Footer";
import ProtectedRoute from "./components/ProtectedRoute";
import HomePage from "./components/HomePage";
import AmbassadorProgram from "./components/AmbassadorProgram";
import Register from "./components/Register";
import Login from "./components/Login";
import About from "./components/About";
import Gallery from "./components/Gallery";
import AfterLoginPage from "./components/AfterLoginPage";
import MediaGallery from "./components/MediaGallery";
import DigitalTalentShow from "./components/DigitalTalentShow";
import Feed from "./components/Feed";
import PublicFeed from "./components/PublicFeed";
import localforage from "localforage";
import FloatingWhatsAppButton from "./components/FloatingWhatsAppButton";
import AdminFeed from "./components/AdminFeed";
import UserProfile from "./components/UserProfile";

const App = () => {
  const [loggedIn, setLoggedIn] = useState(false);

  useEffect(() => {
    localforage.getItem("userId").then((userId) => setLoggedIn(!!userId));
    // Listen for changes (optional)
    const handleStatus = () =>
      localforage.getItem("userId").then((userId) => setLoggedIn(!!userId));
    window.addEventListener("userStatusChanged", handleStatus);
    return () => window.removeEventListener("userStatusChanged", handleStatus);
  }, []);

  return (
    <Router>
      <Header />
      <main style={{ minHeight: "80vh" }}>
        <Routes>
          <Route path="/home" element={<HomePage />} />
          <Route path="/" element={<AmbassadorProgram />} />
          <Route path="/register" element={<Register />} />
          <Route path="/digital-talent" element={<DigitalTalentShow />} />
          <Route path="/login" element={<Login />} />
          <Route path="/about" element={<About />} />
          <Route path="/gallery" element={<Gallery />} />
          <Route path="/feed" element={<Feed />} />
          <Route path="/public-feed" element={<PublicFeed />} />
          <Route path="/user/:userId" element={<UserProfile />} />
          <Route
            path="/admin-feed"
            element={<ProtectedRoute element={<AdminFeed />} role="admin" />}
          />
          <Route path="/media-gallery" element={<MediaGallery />} />
          <Route
            path="/home-main"
            element={<ProtectedRoute element={<AfterLoginPage />} />}
          />
        </Routes>
      </main>
      {loggedIn && <FloatingWhatsAppButton />}
      <Footer />
    </Router>
  );
};

export default App;
