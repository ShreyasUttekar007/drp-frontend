import React from "react";
import { FaFacebookF, FaTwitter, FaInstagram, FaYoutube } from "react-icons/fa";
import logo from "../assets/NavDharavi.png"; // adjust path as needed
import "../css/footer.css";

const navLinks = [
  { label: "Home", href: "/" },
  { label: "About Us", href: "/about" },
  { label: "Gallery", href: "/gallery" },
  { label: "Ambassador Program", href: "/ambassador" },
];

const socialLinks = [
  { icon: <FaFacebookF />, url: "https://facebook.com" },
  { icon: <FaTwitter />, url: "https://twitter.com" },
  { icon: <FaInstagram />, url: "https://instagram.com" },
  { icon: <FaYoutube />, url: "https://youtube.com" },
];

const Footer = () => (
  <footer className="footer">
    <div className="footer__content">
      <div className="footer__logo">
        <img src={logo} alt="Nav Dharavi logo" />
      </div>
      <div className="footer__bottom">
        © {new Date().getFullYear()} नव धारावी | Made with ❤️ For Dharavi
      </div>
      <div className="footer__social">
        {socialLinks.map((item, idx) => (
          <a
            key={idx}
            href={item.url}
            target="_blank"
            rel="noopener noreferrer"
            aria-label={`Follow on social media`}
          >
            {item.icon}
          </a>
        ))}
      </div>
    </div>
  </footer>
);

export default Footer;
