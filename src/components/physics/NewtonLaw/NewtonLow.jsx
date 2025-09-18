import React from "react";
import Simulator from "./Simulator";
import { useNavigate } from "react-router-dom";
const NewtonLow = () => {
  const navigate = useNavigate();
  return (
    <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-blue-50 to-blue-200">
        <button
        onClick={() => navigate('/')}
        className="fixed top-4 right-4 bg-gray-700 hover:bg-gray-600 text-white py-20 px-4 rounded-lg shadow-md transition-colors z-50 flex items-center gap-2"
      >
        <span>🏠</span>
        <span>Home</span>
      </button>
      <Simulator />
    </div>
  );
};

export default NewtonLow;
