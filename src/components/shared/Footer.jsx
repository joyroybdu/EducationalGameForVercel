import React from 'react';
import { Link } from 'react-router-dom';
import {
  FaFacebookF,
  FaTwitter,
  FaInstagram,
  FaLinkedinIn,
} from 'react-icons/fa';
import '../css/Footer.css';  // Import the custom footer CSS

const Footer = () => {
  return (
    <footer>
      <div className="max-w-7xl mx-auto flex flex-col md:flex-row justify-between gap-8">
        <div className="flex-1">
          <h2>GameHouse</h2>
          <p>
            Learn with fun through engaging subject-wise educational games. <br />
            Physics, Chemistry, Math, English – all in one place!
          </p>
        </div>

        <div className="flex-1">
          <h3>Quick Links</h3>
          <ul>
            <li><Link to="/" className="footer-link">Home</Link></li>
            <li><Link to="/about" className="footer-link">About</Link></li>
          
          </ul>
        </div>

        <div className="flex-1">
          <h3>Follow Us</h3>
          <div>
            <a href="#" aria-label="Facebook" className="footer-icon"><FaFacebookF /></a>
            <a href="#" aria-label="Twitter" className="footer-icon"><FaTwitter /></a>
            <a href="#" aria-label="Instagram" className="footer-icon"><FaInstagram /></a>
            <a href="#" aria-label="LinkedIn" className="footer-icon"><FaLinkedinIn /></a>
          </div>
        </div>
      </div>

      <div className="mt-8 border-t border-gray-700 pt-4 text-center text-gray-400 text-sm">
        &copy; {new Date().getFullYear()} GameHouse. All rights reserved.
      </div>
    </footer>
  );
};

export default Footer;
