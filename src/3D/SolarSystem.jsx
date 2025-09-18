import React, { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls';
import sunTexture from './OIP.jpeg';

const SolarSystem = () => {
  const mountRef = useRef(null);
  const [planetInfo, setPlanetInfo] = useState(null);
  const [loading, setLoading] = useState(true);
  const [isPaused, setIsPaused] = useState(false);
  const isPausedRef = useRef(false);

  const planetData = {
   sun: {
  name: "সূর্য",
  diameter: "১৩,৯১০০০ কিমি",
  distance: "০ কিমি",
  orbit: "প্রযোজ্য নয়",
  day: "২৭ দিন (ভূ-মধ্যরেখায়)",
  desc: "সূর্য আমাদের সৌরজগতের কেন্দ্রস্থলে অবস্থিত নক্ষত্র, যা পুরো সৌরজগতের ভরের প্রায় ৯৯.৮৬% ধারণ করে। এটি উত্তপ্ত প্লাজমার প্রায় নিখুঁত গোলক, যার কেন্দ্রে নিউক্লিয়ার ফিউশন বিক্রিয়ার মাধ্যমে শক্তি উৎপন্ন হয়।",
  composition: "৯২.১% হাইড্রোজেন, ৭.৮% হিলিয়াম",
  temperature: "৫,৫০০°সে (পৃষ্ঠ), ১,৫০,০০,০০০°সে (কেন্দ্র)",
  gravity: "পৃথিবীর তুলনায় ২৮ গুণ"
},
mercury: {
  name: "বুধ",
  diameter: "৪,৮৭৯ কিমি",
  distance: "৫৭.৯ মিলিয়ন কিমি",
  orbit: "৮৮ দিন",
  day: "৫৯ পৃথিবী দিন",
  desc: "আমাদের সৌরজগতের সবচেয়ে ছোট গ্রহ এবং সূর্যের সবচেয়ে নিকটবর্তী। এটির কোনো বায়ুমণ্ডল নেই, ফলে তাপ ধরে রাখতে পারে না এবং তীব্র তাপমাত্রার পরিবর্তন ঘটে।",
  composition: "৭০% ধাতব, ৩০% সিলিকেট পদার্থ",
  temperature: "৪৩০°সে (দিন), -১৮০°সে (রাত)",
  gravity: "পৃথিবীর তুলনায় ০.৩৮ গুণ",
  moons: 0,
  color: "#999999",
  hasRings: false,
  satellites: []
},
venus: {
  name: "শুক্র",
  diameter: "১২,১০৪ কিমি",
  distance: "১০৮.২ মিলিয়ন কিমি",
  orbit: "২২৫ দিন",
  day: "২৪৩ পৃথিবী দিন",
  desc: "সূর্য থেকে দ্বিতীয় গ্রহ এবং সৌরজগতের সবচেয়ে উষ্ণ গ্রহ। এর ঘন বায়ুমণ্ডলে কার্বন ডাই অক্সাইড ও সালফিউরিক এসিডের মেঘ থাকার কারণে প্রচণ্ড তাপ ধরে রাখে।",
  composition: "৯৬.৫% কার্বন ডাই অক্সাইড, ৩.৫% নাইট্রোজেন",
  temperature: "৪৬৫°সে",
  gravity: "পৃথিবীর তুলনায় ০.৯১ গুণ",
  moons: 0,
  color: "#e6e6fa",
  hasRings: false,
  satellites: []
},
earth: {
  name: "পৃথিবী",
  diameter: "১২,৭৪২ কিমি",
  distance: "১৪৯.৬ মিলিয়ন কিমি",
  orbit: "৩৬৫.২৫ দিন",
  day: "২৪ ঘণ্টা",
  desc: "আমাদের বাসস্থান এবং একমাত্র পরিচিত গ্রহ যেখানে প্রাণের অস্তিত্ব রয়েছে। এর একটি সক্রিয় বায়ুমণ্ডল রয়েছে যা জীবনের জন্য প্রয়োজনীয় সুরক্ষা ও চৌম্বক ক্ষেত্র প্রদান করে।",
  composition: "৭৮% নাইট্রোজেন, ২১% অক্সিজেন, ১% অন্যান্য গ্যাস",
  temperature: "১৫°সে (গড়)",
  gravity: "১জি",
  moons: 1,
  color: "#2233ff",
  hasRings: false,
  satellites: [
    { name: "চাঁদ", size: 0.4, distance: 5, speed: 0.02, color: "#cccccc" }
  ]
},
mars: {
  name: "মঙ্গল",
  diameter: "৬,৭৭৯ কিমি",
  distance: "২২৭.৯ মিলিয়ন কিমি",
  orbit: "৬৮৭ দিন",
  day: "২৪.৬ ঘণ্টা",
  desc: "লাল গ্রহ নামে পরিচিত, পাতলা বায়ুমণ্ডল এবং প্রাচীন পানির চিহ্ন রয়েছে। সৌরজগতের সবচেয়ে বড় আগ্নেয়গিরি এবং উপত্যকা এখানে অবস্থিত।",
  composition: "৯৫% কার্বন ডাই অক্সাইড, ৩% নাইট্রোজেন, ১.৬% আর্গন",
  temperature: "-৬৫°সে (গড়)",
  gravity: "পৃথিবীর তুলনায় ০.৩৮ গুণ",
  moons: 2,
  color: "#ff3300",
  hasRings: false,
  satellites: [
    { name: "ফোবোস", size: 0.2, distance: 3, speed: 0.03, color: "#aaaaaa" },
    { name: "ডেইমোস", size: 0.15, distance: 4, speed: 0.025, color: "#999999" }
  ]
},
jupiter: {
  name: "বৃহস্পতি",
  diameter: "১,৩৯,৮২০ কিমি",
  distance: "৭৭৮.৫ মিলিয়ন কিমি",
  orbit: "১২ বছর",
  day: "৯.৯৩ ঘণ্টা",
  desc: "আমাদের সৌরজগতের সবচেয়ে বড় গ্রহ, একটি গ্যাস জায়ান্ট। এর বিখ্যাত গ্রেট রেড স্পট আসলে একটি বিশাল ঝড় যা শতাব্দীর পর শতাব্দী ধরে চলছে।",
  composition: "৯০% হাইড্রোজেন, ১০% হিলিয়াম",
  temperature: "-১৪৫°সে (মেঘের শীর্ষ)",
  gravity: "পৃথিবীর তুলনায় ২.৫ গুণ",
  moons: 79,
  color: "#ffcc99",
  hasRings: true,
  satellites: [
    { name: "আইও", size: 0.6, distance: 8, speed: 0.04, color: "#ffcc99" },
    { name: "ইউরোপা", size: 0.55, distance: 10, speed: 0.035, color: "#ffffff" }
  ]
},
saturn: {
  name: "শনি",
  diameter: "১,১৬,৪৬০ কিমি",
  distance: "১.৪ বিলিয়ন কিমি",
  orbit: "২৯ বছর",
  day: "১০.৭ ঘণ্টা",
  desc: "চমৎকার বলয় সিস্টেমের জন্য বিখ্যাত। বরফ ও পাথরের তৈরি এই বলয়গুলি সৌরজগতের সবচেয়ে সুন্দর বৈশিষ্ট্যগুলির একটি। এটি সৌরজগতের সবচেয়ে কম ঘনত্বের গ্রহ।",
  composition: "৯৬% হাইড্রোজেন, ৩% হিলিয়াম, ১% অন্যান্য গ্যাস",
  temperature: "-১৭৮°সে",
  gravity: "পৃথিবীর তুলনায় ১.০৬ গুণ",
  moons: 82,
  color: "#f0e68c",
  hasRings: true,
  satellites: [
    { name: "টাইটান", size: 0.8, distance: 12, speed: 0.03, color: "#dddddd" },
    { name: "এনসেলাডাস", size: 0.3, distance: 9, speed: 0.04, color: "#eeeeee" }
  ]
},
uranus: {
  name: "ইউরেনাস",
  diameter: "৫০,৭২৪ কিমি",
  distance: "২.৯ বিলিয়ন কিমি",
  orbit: "৮৪ বছর",
  day: "১৭.২ ঘণ্টা",
  desc: "একটি বরফ জায়ান্ট যা প্রায় তার পাশে ঘোরে, ফলে এর ঋতুগুলো অত্যন্ত অদ্ভুত। বায়ুমণ্ডলে মিথেন থাকার কারণে এটির নীল-সবুজ রঙ দেখা যায়।",
  composition: "৮৩% হাইড্রোজেন, ১৫% হিলিয়াম, ২% মিথেন",
  temperature: "-২২৪°সে",
  gravity: "পৃথিবীর তুলনায় ০.৮৯ গুণ",
  moons: 27,
  color: "#afeeee",
  hasRings: true,
  satellites: [
    { name: "টাইটানিয়া", size: 0.4, distance: 8, speed: 0.025, color: "#cccccc" },
    { name: "ওবেরন", size: 0.38, distance: 10, speed: 0.022, color: "#bbbbbb" }
  ]
},
neptune: {
  name: "নেপচুন",
  diameter: "৪৯,২৪৪ কিমি",
  distance: "৪.৫ বিলিয়ন কিমি",
  orbit: "১৬৫ বছর",
  day: "১৬.১ ঘণ্টা",
  desc: "সবচেয়ে প্রবল বাতাসের গ্রহ, যেখানে সৌরজগতের সবচেয়ে শক্তিশালী ঝড় হয়। এটি প্রথম গ্রহ যা গাণিতিক হিসাবের মাধ্যমে আবিষ্কৃত হয়।",
  composition: "৮০% হাইড্রোজেন, ১৯% হিলিয়াম, ১% মিথেন",
  temperature: "-২১৮°সে",
  gravity: "পৃথিবীর তুলনায় ১.১৪ গুণ",
  moons: 14,
  color: "#4169e1",
  hasRings: true,
  satellites: [
    { name: "ট্রাইটন", size: 0.5, distance: 9, speed: 0.02, color: "#dddddd" },
    { name: "নেরেইড", size: 0.2, distance: 12, speed: 0.015, color: "#cccccc" }
  ]
}

  };

  isPausedRef.current = isPaused;

  const planetNames = [
    "sun",
    "mercury",
    "venus",
    "earth",
    "mars",
    "jupiter",
    "saturn",
    "uranus",
    "neptune"
  ];

  useEffect(() => {
    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(75, window.innerWidth / window.innerHeight, 0.1, 10000);
    camera.position.set(0, 50, 100);

    const renderer = new THREE.WebGLRenderer({ antialias: true });
    renderer.setSize(window.innerWidth, window.innerHeight);
    renderer.setPixelRatio(window.devicePixelRatio);
    mountRef.current.appendChild(renderer.domElement);

    const controls = new OrbitControls(camera, renderer.domElement);
    controls.enableDamping = true;
    controls.dampingFactor = 0.05;
    controls.minDistance = 4;
    controls.maxDistance = 500;

    const sunLight = new THREE.PointLight(0xffffff, 1.5, 1000, 0.1);
    scene.add(sunLight);

    const ambientLight = new THREE.AmbientLight(0x333333);
    scene.add(ambientLight);

    const raycaster = new THREE.Raycaster();
    const mouse = new THREE.Vector2();

    let sun = null;
    const planets = {};
    const clickableObjects = [];

    function createStarfield() {
      const starGeometry = new THREE.BufferGeometry();
      const starVertices = [];
      for (let i = 0; i < 10000; i++) {
        const x = (Math.random() - 0.5) * 2000;
        const y = (Math.random() - 0.5) * 2000;
        const z = (Math.random() - 0.5) * 2000;
        starVertices.push(x, y, z);
      }
      starGeometry.setAttribute('position', new THREE.Float32BufferAttribute(starVertices, 3));
      const starMaterial = new THREE.PointsMaterial({ color: 0xffffff, size: 1 });
      const stars = new THREE.Points(starGeometry, starMaterial);
      scene.add(stars);
    }

    function createSun() {
      const geometry = new THREE.SphereGeometry(10, 32, 32);
      const textureLoader = new THREE.TextureLoader();

      textureLoader.load(
        sunTexture,
        (texture) => {
          const material = new THREE.MeshBasicMaterial({
            map: texture,
            emissive: 0xffff00,
            emissiveIntensity: 0.5
          });
          sun = new THREE.Mesh(geometry, material);
          sun.userData = { planetName: "sun" };
          clickableObjects.push(sun);
          scene.add(sun);
        },
        undefined,
        (error) => {
          console.error('Error loading sun texture:', error);
          const material = new THREE.MeshBasicMaterial({
            color: 0xffcc00,
            emissive: 0xffff00,
            emissiveIntensity: 0.3
          });
          sun = new THREE.Mesh(geometry, material);
          sun.userData = { planetName: "sun" };
          clickableObjects.push(sun);
          scene.add(sun);
        }
      );

      sunLight.position.set(0, 0, 0);
    }

    function createOrbitPath(radius) {
      const points = [];
      for (let i = 0; i <= 64; i++) {
        const angle = (i / 64) * Math.PI * 2;
        points.push(new THREE.Vector3(Math.cos(angle) * radius, 0, Math.sin(angle) * radius));
      }
      const geometry = new THREE.BufferGeometry().setFromPoints(points);
      const material = new THREE.LineBasicMaterial({ color: 0xffffff, opacity: 0.2, transparent: true });
      const orbitPath = new THREE.Line(geometry, material);
      scene.add(orbitPath);
    }

    function createSatelliteLabel(satellite, name) {
      const canvas = document.createElement('canvas');
      const context = canvas.getContext('2d');
      canvas.width = 128;
      canvas.height = 32;
      context.fillStyle = '#000000';
      context.fillRect(0, 0, canvas.width, canvas.height);
      context.font = '12px Arial';
      context.fillStyle = '#ffffff';
      context.textAlign = 'center';
      context.fillText(name, canvas.width / 2, canvas.height / 2);

      const texture = new THREE.CanvasTexture(canvas);
      const labelMaterial = new THREE.SpriteMaterial({ map: texture });
      const label = new THREE.Sprite(labelMaterial);
      label.position.y = 1.5;
      label.scale.set(3, 0.8, 1);
      satellite.add(label);
    }

    function setupPlanet(planet, ringMesh, config) {
      const orbit = new THREE.Object3D();
      orbit.add(planet);

      if (ringMesh) {
        orbit.add(ringMesh);
        ringMesh.userData = { planetName: config.name };
        clickableObjects.push(ringMesh);
      }

      scene.add(orbit);

      const canvas = document.createElement('canvas');
      const context = canvas.getContext('2d');
      canvas.width = 256;
      canvas.height = 64;
      context.fillStyle = '#000000';
      context.fillRect(0, 0, canvas.width, canvas.height);
      context.font = '24px Arial';
      context.fillStyle = '#ffffff';
      context.textAlign = 'center';
      context.fillText(config.name.charAt(0).toUpperCase() + config.name.slice(1), canvas.width / 2, canvas.height / 2);

      const texture = new THREE.CanvasTexture(canvas);
      const labelMaterial = new THREE.SpriteMaterial({ map: texture });
      const label = new THREE.Sprite(labelMaterial);
      label.position.y = config.size + 2;
      label.scale.set(10, 2.5, 1);
      planet.add(label);

      planet.position.x = config.distance;

      planet.userData = { planetName: config.name };
      clickableObjects.push(planet);

      // Create satellites for this planet
      const satellites = [];
      if (planetData[config.name].satellites && planetData[config.name].satellites.length > 0) {
        planetData[config.name].satellites.forEach(satelliteConfig => {
          const satelliteGeometry = new THREE.SphereGeometry(satelliteConfig.size, 16, 16);
          const satelliteMaterial = new THREE.MeshBasicMaterial({ color: satelliteConfig.color });
          const satellite = new THREE.Mesh(satelliteGeometry, satelliteMaterial);
          
          // Position satellite at a distance from the planet
          satellite.position.x = satelliteConfig.distance;
          
          // Add satellite to the planet's orbit group
          orbit.add(satellite);
          
          // Create label for satellite
          createSatelliteLabel(satellite, satelliteConfig.name);
          
          satellites.push({
            mesh: satellite,
            distance: satelliteConfig.distance,
            speed: satelliteConfig.speed,
            angle: Math.random() * Math.PI * 2
          });
        });
      }

      planets[config.name] = {
        mesh: planet,
        ringMesh,
        orbit,
        speed: config.speed,
        distance: config.distance,
        angle: Math.random() * Math.PI * 2,
        data: planetData[config.name],
        satellites: satellites
      };
    }

    function createPlanets() {
      // Increased distances between planets to accommodate satellites
      const planetsConfig = [
        { name: 'mercury', size: 1.0, distance: 25, speed: 0.01, color: planetData.mercury.color, hasRings: planetData.mercury.hasRings },
        { name: 'venus', size: 2.48, distance: 40, speed: 0.007, color: planetData.venus.color, hasRings: planetData.venus.hasRings },
        { name: 'earth', size: 2.61, distance: 55, speed: 0.005, color: planetData.earth.color, hasRings: planetData.earth.hasRings },
        { name: 'mars', size: 1.39, distance: 70, speed: 0.004, color: planetData.mars.color, hasRings: planetData.mars.hasRings },
        { name: 'jupiter', size: 10.64, distance: 95, speed: 0.002, color: planetData.jupiter.color, hasRings: planetData.jupiter.hasRings },
        { name: 'saturn', size: 9.86, distance: 125, speed: 0.0015, color: planetData.saturn.color, hasRings: planetData.saturn.hasRings },
        { name: 'uranus', size: 4.39, distance: 155, speed: 0.001, color: planetData.uranus.color, hasRings: planetData.uranus.hasRings },
        { name: 'neptune', size: 4.09, distance: 185, speed: 0.0008, color: planetData.neptune.color, hasRings: planetData.neptune.hasRings }
      ];

      planetsConfig.forEach(config => {
        createOrbitPath(config.distance);

        const geometry = new THREE.SphereGeometry(config.size, 32, 32);
        const material = new THREE.MeshStandardMaterial({
          color: config.color,
          roughness: 1.0,
          metalness: 0.0
        });

        const planet = new THREE.Mesh(geometry, material);

        let ringMesh = null;
        if (config.hasRings) {
          const ringGeometry = new THREE.RingGeometry(config.size * 1.3, config.size * 1.8, 32);
          const ringMaterial = new THREE.MeshBasicMaterial({
            color: 0xffffff,
            side: THREE.DoubleSide,
            opacity: 0.6,
            transparent: true
          });
          ringMesh = new THREE.Mesh(ringGeometry, ringMaterial);
          ringMesh.rotation.x = Math.PI / 2;
        }

        setupPlanet(planet, ringMesh, config);
      });
    }

    createStarfield();
    createSun();
    createPlanets();

    const handleResize = () => {
      camera.aspect = window.innerWidth / window.innerHeight;
      camera.updateProjectionMatrix();
      renderer.setSize(window.innerWidth, window.innerHeight);
    };

    const handleMouseMove = (event) => {
      mouse.x = (event.clientX / window.innerWidth) * 2 - 1;
      mouse.y = -(event.clientY / window.innerHeight) * 2 + 1;
    };

    const handleClick = () => {
      raycaster.setFromCamera(mouse, camera);
      const intersects = raycaster.intersectObjects(clickableObjects);
      if (intersects.length > 0) {
        const intersected = intersects[0].object;
        const planetName = intersected.userData?.planetName;
        if (planetName) {
          if (planetName === "sun") {
            setPlanetInfo(planetData.sun);
          } else {
            setPlanetInfo(planets[planetName].data);
          }
        }
      }
    };

    window.addEventListener('resize', handleResize);
    window.addEventListener('mousemove', handleMouseMove);
    window.addEventListener('click', handleClick);

    const animate = () => {
      requestAnimationFrame(animate);

      if (!isPausedRef.current) {
        for (const planetName in planets) {
          const planet = planets[planetName];
          
          // Update planet position in its orbit around the sun
          planet.angle += planet.speed;
          const radius = planet.distance;
          planet.mesh.position.x = Math.cos(planet.angle) * radius;
          planet.mesh.position.z = Math.sin(planet.angle) * radius;

          // Update ring position if exists
          if (planet.ringMesh) {
            planet.ringMesh.position.x = planet.mesh.position.x;
            planet.ringMesh.position.z = planet.mesh.position.z;
            planet.ringMesh.rotation.x = Math.PI / 2;
          }

          // Rotate planet on its axis
          planet.mesh.rotation.y += 0.01;

          // Update satellites around their planet
          if (planet.satellites && planet.satellites.length > 0) {
            planet.satellites.forEach(satellite => {
              satellite.angle += satellite.speed;
              satellite.mesh.position.x = Math.cos(satellite.angle) * satellite.distance;
              satellite.mesh.position.z = Math.sin(satellite.angle) * satellite.distance;
              
              // Keep satellites relative to their planet
              satellite.mesh.position.add(planet.mesh.position);
            });
          }
        }
      }

      controls.update();
      renderer.render(scene, camera);
    };

    animate();

    setTimeout(() => {
      setLoading(false);
    }, 2000);

    return () => {
      window.removeEventListener('resize', handleResize);
      window.removeEventListener('mousemove', handleMouseMove);
      window.removeEventListener('click', handleClick);
      if (mountRef.current) {
        mountRef.current.removeChild(renderer.domElement);
      }
    };
  }, []);

  return (
    <div style={{ position: 'relative', width: '100%', height: '100vh', overflow: 'hidden' }}>
      {/* Transparent horizontal button bar at top */}
      <div style={{
        position: 'absolute',
        top: '10px',
        left: '50%',
        transform: 'translateX(-50%)',
        zIndex: 20,
        background: 'rgba(0, 0, 0, 0.3)',
        padding: '8px 12px',
        borderRadius: '12px',
        display: 'flex',
        gap: '8px',
        maxWidth: '90vw',
        overflowX: 'auto',
        whiteSpace: 'nowrap',
        justifyContent: 'center'
      }}>
        {planetNames.map(name => (
          <button
            key={name}
            onClick={() => setPlanetInfo(planetData[name])}
            style={{
              background: 'transparent',
              color: '#eee',
              border: '1px solid #4cc9f0',
              borderRadius: '20px',
              padding: '6px 14px',
              cursor: 'pointer',
              fontWeight: '600',
              textTransform: 'capitalize',
              whiteSpace: 'nowrap',
              transition: 'background-color 0.3s, color 0.3s',
            }}
            onMouseEnter={e => {
              e.currentTarget.style.backgroundColor = '#4cc9f0';
              e.currentTarget.style.color = '#000';
            }}
            onMouseLeave={e => {
              e.currentTarget.style.backgroundColor = 'transparent';
              e.currentTarget.style.color = '#eee';
            }}
          >
            {name}
          </button>
        ))}
      </div>

      {loading && (
        <div style={{
          position: 'absolute', top: 0, left: 0, width: '100%', height: '100%',
          background: '#000', display: 'flex', justifyContent: 'center', alignItems: 'center', zIndex: 100
        }}>
          <div style={{
            width: '50px', height: '50px',
            border: '5px solid rgba(255, 255, 255, 0.2)',
            borderRadius: '50%',
            borderTop: '5px solid #4cc9f0',
            animation: 'spin 1s linear infinite'
          }} />
        </div>
      )}

      <div ref={mountRef} style={{ width: '100%', height: '100%' }} />

      <div style={{
        position: 'absolute', top: '70px', left: '20px', zIndex: 10,
        background: 'rgba(0, 0, 0, 0.7)', padding: '15px', borderRadius: '10px',
        maxWidth: '300px', color: 'white'
      }}>
        <h1 style={{ fontSize: '24px', marginBottom: '15px', color: '#ffcc00' }}>Solar System Explorer</h1>
       
        <button
          style={{
            background: isPaused ? '#4CAF50' : '#f44336',
            color: 'white',
            border: 'none',
            padding: '3px 8px',
            borderRadius: '4px',
            cursor: 'pointer',
            marginTop: '10px'
          }}
          onClick={() => setIsPaused(!isPaused)}
        >
          {isPaused ? 'Resume' : 'Pause'} Animation
        </button>
      </div>

      <div style={{
        position: 'absolute', bottom: '20px', left: '20px', zIndex: 10,
        background: 'rgba(0, 0, 0, 0.7)', padding: '15px', borderRadius: '10px',
        maxWidth: '300px', color: 'white'
      }}>
        <p>Scroll Up/Down: Zoom in/out<br />
          Click and Drag: Rotate view<br />
          Shift + Drag: Pan view<br />
          Mouse Wheel: Zoom</p>
      </div>

      {planetInfo && (
        <div style={{
          position: 'absolute', top: '20px', right: '20px', zIndex: 10,
          background: 'rgba(0, 0, 0, 0.7)', padding: '15px',
          borderRadius: '10px', width: '350px', maxHeight: '80vh', overflowY: 'auto', color: 'white'
        }}>
          <button
            style={{
              position: 'absolute', top: '10px', right: '10px',
              background: 'none', border: 'none', color: 'white',
              fontSize: '18px', cursor: 'pointer'
            }}
            onClick={() => setPlanetInfo(null)}
          >
            &times;
          </button>
          <h2 style={{ color: '#4cc9f0', marginBottom: '10px', fontSize: '22px', textTransform: 'capitalize' }}>{planetInfo.name}</h2>
          <p style={{ marginBottom: '8px' }}><strong>Diameter:</strong> {planetInfo.diameter}</p>
          <p style={{ marginBottom: '8px' }}><strong>Distance from Sun:</strong> {planetInfo.distance}</p>
          <p style={{ marginBottom: '8px' }}><strong>Orbit Period:</strong> {planetInfo.orbit}</p>
          <p style={{ marginBottom: '8px' }}><strong>Day Length:</strong> {planetInfo.day}</p>
          {planetInfo.moons !== undefined && (
            <p style={{ marginBottom: '8px' }}><strong>Number of Moons:</strong> {planetInfo.moons}</p>
          )}
          {planetInfo.composition && (
            <p style={{ marginBottom: '8px' }}><strong>Atmosphere Composition:</strong> {planetInfo.composition}</p>
          )}
          {planetInfo.temperature && (
            <p style={{ marginBottom: '8px' }}><strong>Average Temperature:</strong> {planetInfo.temperature}</p>
          )}
          {planetInfo.gravity && (
            <p style={{ marginBottom: '8px' }}><strong>Surface Gravity:</strong> {planetInfo.gravity}</p>
          )}
          <p style={{ marginBottom: '8px', fontStyle: 'italic' }}>{planetInfo.desc}</p>
        </div>
      )}

      <div style={{
        position: 'absolute', bottom: '20px', right: '20px', zIndex: 10,
        background: 'rgba(0, 0, 0, 0.7)', padding: '10px',
        borderRadius: '10px', textAlign: 'center', color: 'white'
      }}>
        <p>Click on any planet for details</p>
      </div>

      <style>{`
        @keyframes spin {
          0% { transform: rotate(0deg); }
          100% { transform: rotate(360deg); }
        }
      `}</style>
    </div>
  );
};

export default SolarSystem;