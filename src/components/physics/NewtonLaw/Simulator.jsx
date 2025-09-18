import React, { useEffect, useRef, useState } from "react";
import {
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  ResponsiveContainer,
} from "recharts";

const Simulator = () => {
  const [force, setForce] = useState(50);
  const [mass, setMass] = useState(10);
  const [isRunning, setIsRunning] = useState(false);
  const [loop, setLoop] = useState(false);
  const [data, setData] = useState([]);
  const [position, setPosition] = useState(0); 

  const requestRef = useRef();
  const previousTimeRef = useRef();
  const velocityRef = useRef(0);
  const positionRef = useRef(0);
  const timeRef = useRef(0);

  const acceleration = force / mass;

  const animate = (time) => {
    if (previousTimeRef.current !== undefined) {
      const deltaTime = (time - previousTimeRef.current) / 1000;

      velocityRef.current += acceleration * deltaTime;
      positionRef.current += velocityRef.current * deltaTime * 100;
      timeRef.current += deltaTime;

      setPosition(positionRef.current); 
      setData((prev) => [
        ...prev,
        {
          time: parseFloat(timeRef.current.toFixed(2)),
          velocity: parseFloat(velocityRef.current.toFixed(2)),
          acceleration: parseFloat(acceleration.toFixed(2)),
        },
      ]);

      if (positionRef.current > 600) {
        if (loop) {
          resetState();
          setIsRunning(true);
          requestRef.current = requestAnimationFrame(animate);
          return;
        } else {
          stopSimulation();
          return;
        }
      }
    }

    previousTimeRef.current = time;
    requestRef.current = requestAnimationFrame(animate);
  };

  const startSimulation = () => {
    resetState();
    setIsRunning(true);
    requestRef.current = requestAnimationFrame(animate);
  };

  const stopSimulation = () => {
    cancelAnimationFrame(requestRef.current);
    setIsRunning(false);
  };

  const resetState = () => {
    cancelAnimationFrame(requestRef.current);
    velocityRef.current = 0;
    positionRef.current = 0;
    timeRef.current = 0;
    previousTimeRef.current = undefined;
    setPosition(0);
    setData([]);
  };

  useEffect(() => {
    return () => cancelAnimationFrame(requestRef.current);
  }, []);

  return (
    <div className="min-h-screen bg-gray-900 p-4 flex items-center justify-center">
      <div className="bg-gray-800 p-8 rounded-xl shadow-lg w-[80%] border border-gray-700">
        <h2 className="text-3xl font-bold text-center mb-8 text-indigo-400">
          🧪 Force & Motion Simulator (F=ma)
        </h2>

        <div className="space-y-6 text-gray-100">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
            <div>
              <label className="block font-medium mb-2 text-lg">Force: {force} N</label>
              <input
                type="range"
                min="0"
                max="200"
                value={force}
                onChange={(e) => setForce(Number(e.target.value))}
                className="w-full h-3 bg-gray-700 rounded-lg appearance-none cursor-pointer accent-indigo-500"
              />
            </div>

            <div>
              <label className="block font-medium mb-2 text-lg">Mass: {mass} kg</label>
              <input
                type="range"
                min="1"
                max="50"
                value={mass}
                onChange={(e) => setMass(Number(e.target.value))}
                className="w-full h-3 bg-gray-700 rounded-lg appearance-none cursor-pointer accent-indigo-500"
              />
            </div>
          </div>

          <div className="flex justify-between items-center mt-6 flex-wrap gap-4">
            <button
              onClick={startSimulation}
              disabled={isRunning}
              className="bg-green-600 hover:bg-green-700 text-white px-6 py-3 rounded-lg disabled:opacity-50 transition-colors text-lg"
            >
              Start Simulation
            </button>
            <button
              onClick={stopSimulation}
              disabled={!isRunning}
              className="bg-red-600 hover:bg-red-700 text-white px-6 py-3 rounded-lg disabled:opacity-50 transition-colors text-lg"
            >
              Stop Simulation
            </button>
            <button
              onClick={resetState}
              className="bg-gray-600 hover:bg-gray-500 text-white px-6 py-3 rounded-lg transition-colors text-lg"
            >
              Reset
            </button>
            <label className="flex items-center space-x-3 text-lg">
              <input
                type="checkbox"
                checked={loop}
                onChange={(e) => setLoop(e.target.checked)}
                className="w-5 h-5 rounded text-indigo-600 focus:ring-indigo-500"
              />
              <span>Loop Mode</span>
            </label>
          </div>

          {/* Animated Object */}
          <div className="mt-10 relative h-32 bg-gray-700 rounded-xl overflow-hidden border-2 border-gray-600">
            <div
              className="w-16 h-16 bg-indigo-500 rounded-full absolute top-1/2 transform -translate-y-1/2 shadow-lg"
              style={{
                left: `${Math.min(position, 600)}px`,
                transition: isRunning ? "none" : "left 0.3s ease-out",
              }}
            ></div>
          </div>

          <p className="text-center mt-4 text-xl text-gray-300">
            Acceleration = {acceleration.toFixed(2)} m/s²
          </p>

          {/* Chart */}
          <div className="h-96 mt-10">
            <h3 className="text-center font-semibold mb-4 text-2xl text-gray-200">
              📊 Live Velocity & Acceleration Data
            </h3>
            <ResponsiveContainer width="100%" height="100%">
              <LineChart
                data={data}
                margin={{ top: 20, right: 40, left: 20, bottom: 20 }}
              >
                <CartesianGrid strokeDasharray="3 3" stroke="#4b5563" />
                <XAxis
                  dataKey="time"
                  stroke="#9ca3af"
                  label={{
                    value: "Time (s)",
                    position: "insideBottomRight",
                    offset: -10,
                    fill: "#9ca3af",
                    fontSize: 14,
                  }}
                />
                <YAxis stroke="#9ca3af" />
                <Tooltip 
                  contentStyle={{
                    backgroundColor: '#1f2937',
                    borderColor: '#4b5563',
                    borderRadius: '0.5rem',
                    fontSize: '16px',
                  }}
                  itemStyle={{ color: '#f3f4f6' }}
                  labelStyle={{ color: '#9ca3af', fontSize: '16px' }}
                />
                <Legend 
                  wrapperStyle={{ 
                    color: '#f3f4f6',
                    fontSize: '16px',
                    paddingTop: '20px'
                  }}
                />
                <Line
                  type="monotone"
                  dataKey="velocity"
                  stroke="#3b82f6"
                  name="Velocity (m/s)"
                  dot={false}
                  strokeWidth={3}
                />
                <Line
                  type="monotone"
                  dataKey="acceleration"
                  stroke="#10b981"
                  name="Acceleration (m/s²)"
                  dot={false}
                  strokeWidth={3}
                />
              </LineChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Simulator;