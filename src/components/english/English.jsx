import React from "react";
import Navbar from "../shared/Navbar";
import Footer from "../shared/Footer";
import EnglishHero from "./EnglishHero";

const English = () => {
  return (
    <div className="page-container">
      <Navbar />
      <div className="content-wrap">
        <EnglishHero />
      </div>
      <Footer />
      <style>{`
        .page-container {
          display: flex;
          flex-direction: column;
          min-height: 100vh;
        }
        .content-wrap {
          flex: 1; /* pushes footer to bottom */
        }
      `}</style>
    </div>
  );
};

export default English;
