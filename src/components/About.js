import React from "react";
import "../css/about.css"; // Create this or append to your main css

const About = () => (
  <div className="about-main-bg">
    <div className="about-container">
      <h1 className="about-title">About NavDharavi</h1>
      <div className="about-content">
        <p>
          <strong>NavDharavi </strong>was created in 2025 as a response to a
          growing gap between those who truly know Dharavi, and those who claim
          to speak for it.
        </p>
        <p>
          Political short-sightedness, misinformation, and outsider narratives
          have taken centre stage in inhibiting Dharavi’s progress, drowning out
          the voices of those who actually live, work, and care for this place.
        </p>
        <p>
          <strong>NavDharavi </strong>is a platform for those voices — a
          pro-Dharavi movement that understands that progress should come with
          the people, and awareness of their ground realities.
        </p>
        <p>
          Through cultural events, festivals, storytelling, digital campaigns,
          and our <span className="about-highlight">Ambassador Program</span>,
          we are working to ensure that Dharavikars progress in holistic ways —
          with new homes, dignity, trust, and belonging.
        </p>
        <p>
          We welcome everyone —{" "}
          <span className="about-highlight">
            residents, teachers, workers, artists, NGOs, and leaders{" "}
          </span>
          — who believe Dharavi deserves better, and are keen to stand up for
          that belief.
        </p>
        <div className="about-signoff">
          <div>
            <span className="about-sign-team">Team NavDharavi</span>
          </div>
          <div>
            <span className="about-sign-motto">
              Navya Dharavichi Navi Kahani.
            </span>
          </div>
        </div>
      </div>
    </div>
  </div>
);

export default About;
