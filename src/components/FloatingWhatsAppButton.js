import React from "react";
import { FaWhatsapp } from "react-icons/fa";
import "../css/whatsapp.css"; // style as needed

const FloatingWhatsAppButton = () => (
  <a
    href="https://wa.me/+14155238886?text=Hello!!"
    target="_blank"
    rel="noopener noreferrer"
    className="floating-whatsapp"
    aria-label="Chat with us on WhatsApp"
  >
    <FaWhatsapp size={44} color="#fff" />
  </a>
);

export default FloatingWhatsAppButton;
