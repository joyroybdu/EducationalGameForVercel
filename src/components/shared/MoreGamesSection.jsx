import React from "react";
import { useNavigate } from "react-router-dom";

// Import your game images from assets
import game1Img from "./assets/game1.png";
import game2Img from "./assets/game2.png";

const MoreGamesSection = () => {
  const navigate = useNavigate();

  const handleGameClick = (path) => {
    navigate(path);
  };

  return (
    <div
      style={{
        backgroundColor: "#1f1f2e", // dark background
        padding: "40px 20px",
        borderRadius: "20px",
        textAlign: "center",
        marginTop: "40px",
      }}
    >
      {/* Section Title */}
      <h2
        style={{
          color: "#00ffcc",
          fontSize: "2.5rem",
          fontWeight: "bold",
          marginBottom: "30px",
          textShadow: "2px 2px 5px rgba(0, 0, 0, 0.5)",
        }}
      >
        🎮 More Games
      </h2>

      {/* Game Container */}
      <div
        style={{
          display: "flex",
          gap: "40px",
          justifyContent: "center",
          flexWrap: "wrap",
        }}
      >
        {/* Game 1 */}
        <div
          style={{ width: "220px", cursor: "pointer", textAlign: "center" }}
          onClick={() => handleGameClick("/soroborno")}
        >
          <img
            src={game1Img}
            alt="Soroborno"
            style={{
              width: "100%",
              borderRadius: "15px",
              boxShadow: "0 10px 20px rgba(0,0,0,0.6)",
              transition: "transform 0.3s",
            }}
            onMouseOver={(e) => (e.currentTarget.style.transform = "scale(1.05)")}
            onMouseOut={(e) => (e.currentTarget.style.transform = "scale(1)")}
          />
          <p style={{ color: "#ffffff", marginTop: "10px", fontWeight: "bold" }}>
            Game 1
          </p>
        </div>

        {/* Game 2 */}
        <div
          style={{ width: "220px", cursor: "pointer", textAlign: "center" }}
          onClick={() => handleGameClick("/benjon")}
        >
          <img
            src={game2Img}
            alt="Game 2"
            style={{
              width: "100%",
              borderRadius: "15px",
              boxShadow: "0 10px 20px rgba(0,0,0,0.6)",
              transition: "transform 0.3s",
            }}
            onMouseOver={(e) => (e.currentTarget.style.transform = "scale(1.05)")}
            onMouseOut={(e) => (e.currentTarget.style.transform = "scale(1)")}
          />
          <p style={{ color: "#ffffff", marginTop: "10px", fontWeight: "bold" }}>
            Game 2
          </p>
        </div>
      </div>
    </div>
  );
};

export default MoreGamesSection;
