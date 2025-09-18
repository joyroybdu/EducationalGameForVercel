import React from "react";

const MoreSection = () => {
  return (
    <div className="more-section">
      <h1 className="glow-text">Explore More Advanced Contents</h1>

      <style>{`
        .more-section {
          display: flex;
          justify-content: center;
          align-items: center;
          min-height: 30vh;
          padding: 20px;
          text-align: center;
        }

        .glow-text {
          color: #ffffff;
          text-shadow: 0 0 5px #00ffe0, 0 0 10px #00ffe0, 
                       0 0 20px #00ffe0, 0 0 40px #00ffe0;
          animation: glow 1.5s ease-in-out infinite alternate;
          white-space: pre;
          font-weight: bold;
          line-height: 1.3;
          max-width: 100%;
          font-size: 2.5rem;
        }

        @media (max-width: 1200px) {
          .glow-text {
            font-size: 2.2rem;
          }
        }
        
        @media (max-width: 992px) {
          .glow-text {
            font-size: 2rem;
          }
        }
        
        @media (max-width: 768px) {
          .more-section {
            min-height: 25vh;
          }
          
          .glow-text {
            font-size: 1.8rem;
            white-space: normal;
          }
        }
        
        @media (max-width: 576px) {
          .glow-text {
            font-size: 1.5rem;
            line-height: 1.4;
          }
        }
        
        @media (max-width: 400px) {
          .glow-text {
            font-size: 1.3rem;
          }
        }

        @keyframes glow {
          from {
            text-shadow: 0 0 5px #00ffe0, 0 0 10px #00ffe0, 
                         0 0 20px #00ffe0, 0 0 40px #00ffe0;
          }
          to {
            text-shadow: 0 0 10px #00ffe0, 0 0 20px #00ffe0, 
                         0 0 40px #00ffe0, 0 0 80px #00ffe0;
          }
        }
      `}</style>
    </div>
  );
};

export default MoreSection;