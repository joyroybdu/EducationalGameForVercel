import Navbar from "../shared/Navbar";
import aboutImage from "./aboutgame.png"; // add your image in assets folder


  import React from 'react'
  
  const About = () => {
    return (
      <>
      <Navbar />
      <div className="about-root">
      <style>{`
        :root{
          --bg:#0f1117;          /* dark background */
          --bg2:#131722;         /* darker panel */
          --text:#f1f5f9;        /* light gray */
          --muted:#94a3b8;       /* muted text */
          --accent:#38bdf8;      /* sky blue */
          --accent-2:#6366f1;    /* indigo */
          --card:#1e293b;        /* slate */
          --success:#4ade80;     /* green */
          --warning:#fbbf24;     /* amber */
        }
        *{box-sizing:border-box}
        .about-root{
          min-height:100vh;display:flex;align-items:center;justify-content:center;padding:24px;background:linear-gradient(135deg, var(--bg), var(--bg2));color:var(--text);font-family:system-ui, sans-serif;
        }
        .about-wrap{width:clamp(320px, 90vw, 1200px);display:grid;gap:30px;grid-template-columns:1fr 1fr;align-items:center}
        .about-text{display:flex;flex-direction:column;gap:20px}
        .kicker{letter-spacing:.2em;text-transform:uppercase;color:var(--accent);font-weight:700;font-size:.85rem}
        .title{font-size:clamp(2rem, 3vw + 1rem, 3rem);line-height:1.1;font-weight:900;background:linear-gradient(90deg, var(--accent), var(--accent-2));-webkit-background-clip:text;background-clip:text;color:transparent}
        .subtitle{color:var(--muted);font-size:1.1rem}
        .card{background:var(--card);border-radius:18px;padding:20px;box-shadow:0 6px 20px rgba(0,0,0,.4)}
        .card h3{margin:0 0 10px;color:#fff;font-size:1.2rem}
        .card p{margin:0;color:var(--muted);line-height:1.6}
        .list{display:grid;gap:10px;margin:0;padding:0}
        .list li{list-style:none;display:flex;gap:10px;align-items:flex-start;color:var(--text);background:rgba(255,255,255,.05);padding:10px 12px;border-radius:12px}
        .badge{font-size:.75rem;padding:2px 8px;border-radius:999px;background:rgba(56,189,248,.15);border:1px solid rgba(56,189,248,.4);color:var(--accent);font-weight:600}
        .cta{display:flex;gap:12px;align-items:center;flex-wrap:wrap;margin-top:20px}
        .btn{appearance:none;border:none;cursor:pointer;font-weight:700;border-radius:12px;padding:12px 16px}
        .btn-primary{background:linear-gradient(90deg, var(--accent), var(--accent-2));color:#fff}
        .btn-ghost{background:transparent;border:1px solid rgba(255,255,255,.2);color:var(--text)}
        .about-image img{width:100%;border-radius:20px;box-shadow:0 8px 24px rgba(0,0,0,.5);object-fit:cover}
        @media(max-width:900px){.about-wrap{grid-template-columns:1fr}.about-image{order:-1}}
      `}</style>

      <main className="about-wrap">
        <section className="about-text">
          <span className="kicker">About</span>
          <h1 className="title">GameHouse  — Play to Learn</h1>
          <p className="subtitle">
            GameHouse is a <strong>child‑friendly gaming website</strong> that helps kids build
            <strong> vocabulary</strong>, form better <strong>sentences</strong>, and enjoy early
            <strong> reading</strong> and <strong> spelling</strong> through playful mini‑games.
          </p>

          <article className="card">
            <h3>Future Scope & AI Integration</h3>
            <ul className="list">
              <li><span className="badge">Personalized Paths</span> Adaptive learning tuned to each child’s strengths.</li>
              <li><span className="badge">NLP Assistant</span> AI to evaluate free‑form sentences and explain grammar.</li>
              <li><span className="badge">Speech AI</span> Pronunciation feedback and read‑aloud activities.</li>
              <li><span className="badge">Parent Dashboard</span> Weekly reports with gentle practice suggestions.</li>
              <li><span className="badge">Multilingual</span> Bangla↔English learning modes.</li>
            </ul>
          </article>

          <div className="cta">
            <button className="btn btn-primary" onClick={() => window.location.href = '/home'}>Explore Games</button>
           
          </div>
        </section>

        <section className="about-image">
          <img src={aboutImage} alt="Kids playing and learning through games" />
        </section>
      </main>
    </div>
    </>
  )
}

export default About; 
