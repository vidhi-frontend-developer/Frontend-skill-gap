/**
 * Skill Gap Analyzer - Production-Ready SaaS Application
 * Built with React.js functional components + hooks
 * Styled with Bootstrap 5 + custom CSS
 * Simulates React Router with useState-based routing
 */
import { useContext } from "react";
import { AuthContext } from "./context/AuthContext";
import Login from "./pages/Login";
import Signup from "./pages/Signup";
import { useState, useEffect, useCallback } from "react";
import LeafCanvas from "./component/LeafCanvas";
import { Search, BarChart3, Rocket, Save } from "lucide-react";
import gridDark from "./assets/grid-image-light.jpg";
import gridLight from "./assets/grid-image.jpg";
// ─────────────────────────────────────────────
// MOCK JOB DATABASE (simulates API / JSON server)
// ─────────────────────────────────────────────
const JOB_SKILLS_DB = {
  "frontend developer": [
    "HTML","CSS","JavaScript","React","TypeScript","Redux","Webpack","Git",
    "REST API","Responsive Design","Bootstrap","Tailwind CSS","Jest","Figma",
  ],
  "backend developer": [
    "Node.js","Express","Python","Django","SQL","MongoDB","REST API","GraphQL",
    "Docker","AWS","Redis","Git","Authentication","Microservices","Testing",
  ],
  "fullstack developer": [
    "HTML","CSS","JavaScript","React","Node.js","Express","SQL","MongoDB",
    "Git","REST API","Docker","TypeScript","Redux","Authentication","AWS",
  ],
  "data scientist": [
    "Python","R","Machine Learning","Deep Learning","TensorFlow","Pandas",
    "NumPy","SQL","Data Visualization","Statistics","Jupyter","Scikit-learn",
    "NLP","Computer Vision","Big Data",
  ],
  "devops engineer": [
    "Linux","Docker","Kubernetes","AWS","CI/CD","Terraform","Ansible",
    "Jenkins","Git","Bash","Python","Monitoring","Networking","Security","Helm",
  ],
  "ui/ux designer": [
    "Figma","Adobe XD","Sketch","Prototyping","User Research","Wireframing",
    "Typography","Color Theory","Usability Testing","HTML","CSS","Accessibility",
    "Design Systems","Motion Design","Copywriting",
  ],
  "mobile developer": [
    "React Native","Flutter","Swift","Kotlin","iOS","Android","REST API",
    "Git","Redux","Firebase","Push Notifications","App Store","TypeScript",
    "Performance Optimization","Testing",
  ],
  "product manager": [
    "Roadmapping","User Research","Agile","Scrum","Data Analysis","SQL",
    "Wireframing","Stakeholder Management","A/B Testing","KPIs","Figma",
    "Communication","Market Research","JIRA","Product Strategy",
  ],
};

// ─────────────────────────────────────────────
// UTILITY — Skill Matching Logic
// ─────────────────────────────────────────────

/**
 * Normalizes a skill string (lowercase + trim).
 */
const normalize = (s) => s.toLowerCase().trim();

/**
 * Parses a comma-separated string into a deduplicated skill array.
 */
const parseSkills = (input) =>
  [...new Set(input.split(",").map(normalize).filter(Boolean))];

/**
 * Core skill-gap analysis function.
 * Returns { matched, missing, matchedRaw, missingRaw, percentage }
 */
const analyzeSkills = (userSkills, jobRole) => {
  const jobKey = normalize(jobRole);
  const jobSkillsRaw = JOB_SKILLS_DB[jobKey] || null;
  if (!jobSkillsRaw) return null;

  const jobSkillsNorm = jobSkillsRaw.map(normalize);
  const matched = [];
  const missing = [];

  jobSkillsRaw.forEach((skill, i) => {
    if (userSkills.includes(jobSkillsNorm[i])) matched.push(skill);
    else missing.push(skill);
  });

  const percentage = Math.round((matched.length / jobSkillsRaw.length) * 100);
  return { matched, missing, total: jobSkillsRaw.length, percentage };
};

// ─────────────────────────────────────────────
// DESIGN TOKENS / THEME
// ─────────────────────────────────────────────
const injectGlobalStyles = (dark) => {
  const id = "sga-theme";
  const existing = document.getElementById(id);
  if (existing) existing.remove();
  const style = document.createElement("style");
  style.id = id;
  style.textContent = `
    @import url('https://fonts.googleapis.com/css2?family=Rubik:ital,wght@0,300..900;1,300..900&display=swap');

    :root {
      --primary: #4b5ccb;
      --primary-light: #f63b3b;
      --primary-glow: rgba(255,255,255,0.9);
      --success: #059669;
      --success-light: #10B981;
      --danger: #DC2626;
      --danger-light: #EF4444;
      --bg: ${dark ? "#0e0f32" : "#F8FAFF"};
      --surface: ${dark ? "#0a0a22" : "#FFFFFF"};
      --surface2: ${dark ? "#22263A" : "#EEF2FF"};
      --border: ${dark ? "rgba(255,255,255,0.07)" : "rgba(37,99,235,0.12)"};
      --text: ${dark ? "#E8ECF4" : "#0F172A"};
      --muted: ${dark ? "#fff" : "#121922"};
      --card-shadow: ${dark ? "0 4px 32px rgba(0,0,0,0.45)" : "0 4px 24px rgba(37,99,235,0.08)"};
      --font-display: "Rubik", sans-serif;
      --font-body: "Rubik", sans-serif;
    }

    *, *::before, *::after { box-sizing: border-box; margin: 0; padding: 0; }

    body {
      font-family: var(--font-body);
      background: var(--bg);
      color: var(--text);
      min-height: 100vh;
      transition: background 0.3s, color 0.3s;
      line-height: 1.6;
    }

    /* ── Navbar ── */
    .sga-navbar {
      /*background: ${dark ? "rgba(15,17,23,0.92)" : "rgba(255,255,255,0.92)"};*/
      backdrop-filter: blur(16px);
      border-bottom: 1px solid rgba(255,255,255,0.3);
      padding: 0.85rem 0;
      position: fixed;
      width:100%;
      top: 0;
      z-index: 1000;
    }
    .sga-logo {
      font-family: var(--font-display);
      font-size: 1.35rem;
      font-weight: 800;
      color: var(--primary);
      letter-spacing: -0.5px;
      text-decoration: none;
    }
    .sga-logo span { color: var(--text); }
    .nav-link-custom {
      font-size: 0.875rem;
      font-weight: 500;
      color: var(--muted) !important;
      padding: 0.4rem 0.85rem !important;
      border-radius: 8px;
      transition: background 0.2s, color 0.2s;
      cursor: pointer;
      border: none;
      background: none;
    }
    .nav-link-custom:hover { background: var(--primary-glow); color: #000 !important; }
    .nav-link-active { color: var(--primary-light) !important; background: var(--primary-glow) !important; }

    /* ── Hero ── */
    .hero-section {
      min-height: 100vh;
      display: flex;
      align-items: center;
      position: relative;
      overflow: hidden;
      padding: 8rem 0 4rem;
    }
  #leaf-canvas {
  position: absolute; top: 0; left: 0;
  width: 100%; height: 100%;
  z-index: -1; pointer-events: none;
}
    .hero-bg {
      position: absolute; inset: 0;
      background: ${dark
        ? "radial-gradient(ellipse 70% 60% at 60% 30%, rgba(37,99,235,0.18) 0%, transparent 70%), radial-gradient(ellipse 40% 40% at 20% 80%, rgba(5,150,105,0.1) 0%, transparent 60%)"
        : "radial-gradient(ellipse 70% 60% at 60% 20%, rgba(37,99,235,0.10) 0%, transparent 70%), radial-gradient(ellipse 40% 40% at 10% 80%, rgba(5,150,105,0.07) 0%, transparent 60%)"};
      pointer-events: none;
    }
    .hero-grid {
        position: absolute; inset: 0;
        background-size: cover;
        background-position: center;
        opacity: 0.5;
        pointer-events: none;
        transition: background-image 0.5s ease-in-out;
      }
    .hero-badge {
      display: inline-flex; align-items: center; gap: 0.4rem;
      background: var(--primary-glow);
      border: 1px solid rgba(235,37,37,0.25);
      color: var(--primary-light);
      font-size: 0.78rem;
      font-weight: 600;
      padding: 0.35rem 0.85rem;
      border-radius: 100px;
      letter-spacing: 0.04em;
      text-transform: uppercase;
      margin-bottom: 1.5rem;
      animation: fadeUp 0.6s ease both;
    }
    .hero-title {
      font-family: var(--font-display);
      font-size: clamp(2.2rem, 4vw, 4rem);
      font-weight: 600;
      line-height: 1.1;
      animation: fadeUp 0.6s 0.1s ease both;
    }
      .sga-logo { color: #eb2525; }
    .hero-title .accent { color: #eb2525; }
    .hero-subtitle {
      font-size: 1.1rem;
      color: var(--muted);
      max-width: 540px;
      margin: 1.25rem 0 2.25rem;
      line-height: 1.75;
      animation: fadeUp 0.6s 0.2s ease both;
      font-weight: 400;
    }
    .hero-cta { animation: fadeUp 0.6s 0.3s ease both; }
    .hero-stats {
      display: flex; gap: 2.5rem; flex-wrap: wrap;
      margin-top: 3.5rem;
      animation: fadeUp 0.6s 0.4s ease both;
    }
    .stat-item { display: flex; flex-direction: column; }
    .stat-num {
      font-family: var(--font-display);
      font-size: 2.5rem; font-weight: 800;
      color: var(--text); line-height: 1;
    }
    .stat-label { font-size: 1rem; color: var(--danger); margin-top: 0.2rem; font-weight: 500; }
    .hero-visual {
      animation: fadeRight 0.7s 0.2s ease both;
    }
    .feature-cards-grid {
      display: grid;
      gap: 1rem;
    }
    .feature-mini-card {
     border-radius: 16px;
    padding: 1.25rem 1.5rem;
    display: flex;
    align-items: center;
    gap: 1rem;
    box-shadow: var(--card-shadow);
    transition: transform 0.25s, box-shadow 0.25s;

    border: 1px solid transparent;

    background:
        linear-gradient(rgba(255, 255, 255, 0.3), rgba(255, 255, 255, 0.3)) padding-box,
        linear-gradient(135deg, var(--primary), var(--primary-light)) border-box;
    }
    .feature-mini-card:hover { transform: translateY(-3px); box-shadow: 0 12px 40px rgba(37,99,235,0.15); }
    .feature-icon {
      width: 44px; height: 44px;
      border-radius: 12px;
      display: flex; align-items: center; justify-content: center;
      font-size: 1.3rem;
      flex-shrink: 0;
    }
      .feature-icon svg { stroke:#fff;}
    .feature-mini-card h6 { font-size: 1.2rem; font-weight: 600; margin-bottom: 0.15rem; color:#fff; }
    .feature-mini-card p { font-size: 0.9rem; color: var(--muted); margin: 0; color:#fff; }

    /* ── Cards ── */
    .sga-card {
      background: var(--surface);
      border: 1px solid var(--border);
      border-radius: 20px;
      box-shadow: var(--card-shadow);
      transition: transform 0.25s, box-shadow 0.25s;
    }
    .sga-card:hover { transform: translateY(-2px); box-shadow: 0 12px 40px rgba(37,99,235,0.12); }

    /* ── Form ── */
    .form-label-custom {
      font-size: 0.82rem;
      font-weight: 600;
      color: var(--muted);
      text-transform: uppercase;
      letter-spacing: 0.06em;
      margin-bottom: 0.5rem;
    }
    .form-control-custom, .form-select-custom {
      background: var(--surface2) !important;
      border: 1.5px solid var(--border) !important;
      border-radius: 12px !important;
      color: var(--text) !important;
      font-family: var(--font-body) !important;
      font-size: 0.93rem !important;
      padding: 0.75rem 1rem !important;
      transition: border-color 0.2s, box-shadow 0.2s !important;
    }
    .form-control-custom:focus, .form-select-custom:focus {
      border-color: var(--primary) !important;
      box-shadow: 0 0 0 3px var(--primary-glow) !important;
      outline: none !important;
    }
    .form-control-custom::placeholder { color: var(--muted) !important; opacity: 0.7; }

    /* ── Buttons ── */
    .btn-primary-custom {
      background: linear-gradient(135deg, var(--primary), var(--primary-light));
      border: none;
      color: #fff;
      font-family: var(--font-body);
      font-weight: 600;
      font-size: 0.93rem;
      padding: 0.75rem 2rem;
      border-radius: 12px;
      cursor: pointer;
      transition: transform 0.2s, box-shadow 0.2s, opacity 0.2s;
      display: inline-flex; align-items: center; gap: 0.5rem;
      position: relative;
      overflow: hidden;
    }
    .btn-primary-custom::before {
      content: "";
      position: absolute; inset: 0;
      background: rgba(255,255,255,0.12);
      opacity: 0;
      transition: opacity 0.2s;
    }
    .btn-primary-custom:hover::before { opacity: 1; }
    .btn-primary-custom:hover { transform: translateY(-1px); box-shadow: 0 8px 24px rgba(37,99,235,0.35); }
    .btn-primary-custom:active { transform: scale(0.98); }
    .btn-primary-custom:disabled { opacity: 0.65; cursor: not-allowed; transform: none; }

    .btn-ghost {
      background: var(--primary-glow);
      border: 1.5px solid var(--danger);
      color: var(--primary-light);
      font-family: var(--font-body);
      font-weight: 500;
      font-size: 0.9rem;
      padding: 0.65rem 1.4rem;
      border-radius: 12px;
      cursor: pointer;
      transition: border-color 0.2s, background 0.2s;
      display: inline-flex; align-items: center; gap: 0.45rem;
    }
    .btn-ghost:hover { border-color: #000; background: var(--primary-glow); }

    /* ── Skill Badge ── */
    .skill-badge {
      display: inline-flex; align-items: center; gap: 0.35rem;
      padding: 0.35rem 0.85rem;
      border-radius: 100px;
      font-size: 0.8rem;
      font-weight: 600;
      transition: transform 0.2s, box-shadow 0.2s;
      cursor: default;
    }
    .skill-badge:hover { transform: translateY(-2px); }
    .badge-matched {
      background: rgba(5,150,105,0.12);
      color: var(--success-light);
      border: 1px solid rgba(5,150,105,0.25);
    }
    .badge-matched:hover { box-shadow: 0 4px 16px rgba(5,150,105,0.2); }
    .badge-missing {
      background: rgba(220,38,38,0.1);
      color: var(--danger-light);
      border: 1px solid rgba(220,38,38,0.2);
    }
    .badge-missing:hover { box-shadow: 0 4px 16px rgba(220,38,38,0.18); }

    /* ── Progress ── */
    .sga-progress-track {
      width: 100%;
      height: 8px;
      background: var(--surface2);
      border-radius: 100px;
      overflow: hidden;
    }
    .sga-progress-fill {
      height: 100%;
      border-radius: 100px;
      transition: width 1.2s cubic-bezier(0.16, 1, 0.3, 1);
    }
    .radial-progress {
      position: relative;
      width: 140px; height: 140px;
      display: flex; align-items: center; justify-content: center;
      flex-shrink: 0;
    }
    .radial-progress svg { position: absolute; inset: 0; transform: rotate(-90deg); }
    .radial-progress .rp-text {
      position: relative; text-align: center;
    }
    .rp-num {
      font-family: var(--font-display);
      font-size: 2rem; font-weight: 800; line-height: 1;
    }
    .rp-label { font-size: 0.7rem; color: var(--muted); font-weight: 600; text-transform: uppercase; letter-spacing: 0.04em; }

    /* ── Section titles ── */
    .section-eyebrow {
      font-size: 0.75rem;
      font-weight: 700;
      text-transform: uppercase;
      letter-spacing: 0.1em;
      color: var(--primary-light);
      margin-bottom: 0.5rem;
    }
    .section-title {
      font-family: var(--font-display);
      font-size: clamp(1.6rem, 3vw, 2.2rem);
      font-weight: 800;
      letter-spacing: -1px;
    }
    .section-sub { color: var(--muted); font-size: 1rem; margin-top: 0.5rem; }

    /* ── Spinner ── */
    .sga-spinner {
      width: 40px; height: 40px;
      border: 3px solid var(--border);
      border-top-color: var(--primary);
      border-radius: 50%;
      animation: spin 0.7s linear infinite;
    }

    /* ── Result card sections ── */
    .result-section-title {
      font-family: var(--font-display);
      font-size: 1rem;
      font-weight: 700;
      display: flex; align-items: center; gap: 0.5rem;
      margin-bottom: 1rem;
    }
    .dot { width: 8px; height: 8px; border-radius: 50%; flex-shrink: 0; }

    /* ── Tag cloud wrapper ── */
    .tag-cloud { display: flex; flex-wrap: wrap; gap: 0.5rem; }

    /* ── Alert ── */
    .sga-alert {
      padding: 0.9rem 1.2rem;
      border-radius: 14px;
      font-size: 0.88rem;
      font-weight: 500;
      display: flex; align-items: center; gap: 0.65rem;
      border: 1px solid;
    }
    .alert-danger-custom { background: rgba(220,38,38,0.08); color: var(--danger-light); border-color: rgba(220,38,38,0.2); }
    .alert-warning-custom { background: rgba(245,158,11,0.08); color: #F59E0B; border-color: rgba(245,158,11,0.2); }
    .alert-success-custom { background: rgba(5,150,105,0.08); color: var(--success-light); border-color: rgba(5,150,105,0.2); }

    /* ── Footer ── */
    .sga-footer {
      border-top: 1px solid var(--border);
      padding: 2rem 0;
      font-size: 0.83rem;
      color: var(--muted);
    }

    /* ── Divider ── */
    .sga-divider { height: 1px; background: var(--border); border: none; margin: 2.5rem 0; }

    /* ── Dark toggle ── */
    .dark-toggle {
      background: linear-gradient(135deg, var(--primary), var(--primary-light));
      border: none;
      border-radius: 100px;
      padding: 0.35rem 0.75rem;
      display: flex; align-items: center; gap: 0.4rem;
      cursor: pointer;
      font-size: 0.85rem;
      color: #fff;
      font-family: var(--font-body);
      font-weight: 500;
      transition: border-color 0.2s, background 0.2s;
    }
    .dark-toggle:hover { border-color: none; color: #fff; background-color:#000; background-image:none;}

    /* ── Animations ── */
    @keyframes fadeUp {
      from { opacity: 0; transform: translateY(22px); }
      to { opacity: 1; transform: translateY(0); }
    }
    @keyframes fadeRight {
      from { opacity: 0; transform: translateX(30px); }
      to { opacity: 1; transform: translateX(0); }
    }
    @keyframes fadeIn {
      from { opacity: 0; }
      to { opacity: 1; }
    }
    @keyframes spin {
      to { transform: rotate(360deg); }
    }
    .fade-in { animation: fadeIn 0.5s ease both; }
    .fade-up { animation: fadeUp 0.5s ease both; }
    .stagger-1 { animation-delay: 0.05s; }
    .stagger-2 { animation-delay: 0.1s; }
    .stagger-3 { animation-delay: 0.15s; }
    .stagger-4 { animation-delay: 0.2s; }

    /* ── How it works ── */
    .step-card {
      background: var(--surface);
      border: 1px solid var(--border);
      border-radius: 20px;
      padding: 2rem;
      transition: transform 0.25s, box-shadow 0.25s;
      height: 100%;
    }
    .step-card:hover { transform: translateY(-4px); box-shadow: var(--card-shadow); }
    .step-num {
      font-family: var(--font-display);
      font-size: 3rem;
      font-weight: 800;
      color: var(--primary-glow);
      line-height: 1;
      margin-bottom: 0.75rem;
      -webkit-text-stroke: 2px var(--primary);
      color: transparent;
    }

    /* ── Responsive ── */
    @media (max-width: 767px) {
      .hero-section { padding: 7rem 0 3rem; min-height: auto; }
      .hero-stats { gap: 1.5rem; }
      .hero-title { letter-spacing: -1px; }
      .radial-progress { width: 110px; height: 110px; }
      .rp-num { font-size: 1.6rem; }
    }

    /* ── Skill input tags ── */
    .input-tag-preview { display: flex; flex-wrap: wrap; gap: 0.4rem; margin-top: 0.65rem; }
    .input-tag {
      display: inline-flex; align-items: center; gap: 0.3rem;
      background: var(--primary-glow);
      color: var(--primary-light);
      border: 1px solid rgba(37,99,235,0.2);
      padding: 0.25rem 0.65rem;
      border-radius: 100px;
      font-size: 0.75rem;
      font-weight: 600;
    }

    /* ── Score colors ── */
    .score-high { color: var(--success-light); }
    .score-mid { color: #F59E0B; }
    .score-low { color: var(--danger-light); }
    .fill-high { background: linear-gradient(90deg, var(--success), var(--success-light)); }
    .fill-mid { background: linear-gradient(90deg, #D97706, #F59E0B); }
    .fill-low { background: linear-gradient(90deg, var(--danger), var(--danger-light)); }
  `;
  document.head.appendChild(style);
};

// ─────────────────────────────────────────────
// COMPONENTS
// ─────────────────────────────────────────────

/** Navbar */
function Navbar({ page, setPage, dark, toggleDark, logout }) {
  const links = [
    { id: "home", label: "Home" },
    { id: "dashboard", label: "Analyzer" },
    { id: "results", label: "Results" },
  ];
  return (
    <nav className="sga-navbar">
      <div className="container d-flex align-items-center justify-content-between">
        <button
          className="sga-logo border-0 bg-transparent p-0"
          onClick={() => setPage("home")}
          style={{ cursor: "pointer" }}
        >
          Skill<span>Gap</span>
        </button>

        <div className="d-flex align-items-center gap-1">
          {links.map((l) => (
            <button
              key={l.id}
              className={`nav-link-custom ${page === l.id ? "nav-link-active" : ""}`}
              onClick={() => setPage(l.id)}
            >
              {l.label}
            </button>
          ))}
          <button className="dark-toggle ms-2" onClick={toggleDark}>
            {dark ? "☀️" : "🌙"} {dark ? "Light" : "Dark"}
          </button>
          <button className="btn-ghost ms-2" onClick={logout}>
            Logout
          </button>
        </div>
      </div>
    </nav>
  );
}

/** Footer */
function Footer({ setPage }) {
  return (
    <footer className="sga-footer">
      <div className="container d-flex flex-column flex-md-row align-items-center justify-content-between gap-2">
        <span>
          © 2026{" "}
          <strong style={{ fontFamily: "var(--font-display)", color: "var(--primary-light)" }}>
            SkillGap
          </strong>{" "}
          — Bridge your career gap.
        </span>
        <div className="d-flex gap-3">
          {["home", "dashboard", "results"].map((p) => (
            <button
              key={p}
              onClick={() => setPage(p)}
              className="border-0 bg-transparent p-0"
              style={{ color: "var(--muted)", fontSize: "0.83rem", cursor: "pointer", textTransform: "capitalize" }}
            >
              {p === "dashboard" ? "Analyzer" : p.charAt(0).toUpperCase() + p.slice(1)}
            </button>
          ))}
        </div>
      </div>
    </footer>
  );
}

/** Radial progress ring */
function RadialProgress({ pct }) {
  const r = 54;
  const circ = 2 * Math.PI * r;
  const offset = circ - (pct / 100) * circ;
  const color = pct >= 70 ? "var(--success-light)" : pct >= 40 ? "#F59E0B" : "var(--danger-light)";
  return (
    <div className="radial-progress">
      <svg viewBox="0 0 120 120" width="140" height="140">
        <circle cx="60" cy="60" r={r} fill="none" stroke="var(--surface2)" strokeWidth="10" />
        <circle
          cx="60" cy="60" r={r} fill="none"
          stroke={color} strokeWidth="10"
          strokeLinecap="round"
          strokeDasharray={circ}
          strokeDashoffset={offset}
          style={{ transition: "stroke-dashoffset 1.2s cubic-bezier(0.16,1,0.3,1)" }}
        />
      </svg>
      <div className="rp-text">
        <div className="rp-num" style={{ color }}>{pct}%</div>
        <div className="rp-label">Match</div>
      </div>
    </div>
  );
}

/** Reusable ResultCard */
function ResultCard({ title, skills, type, delay = 0 }) {
  const isMatched = type === "matched";
  const dotColor = isMatched ? "var(--success-light)" : "var(--danger-light)";
  const icon = isMatched ? "✓" : "✕";
  return (
    <div
      className="sga-card fade-up h-100"
      style={{ padding: "1.5rem 1.75rem", animationDelay: `${delay}s` }}
    >
      <div className="result-section-title">
        <span className="dot" style={{ background: dotColor }} />
        {title}
        <span
          style={{
            marginLeft: "auto",
            background: isMatched ? "rgba(5,150,105,0.12)" : "rgba(220,38,38,0.1)",
            color: isMatched ? "var(--success-light)" : "var(--danger-light)",
            fontSize: "0.75rem",
            fontWeight: 700,
            padding: "0.2rem 0.65rem",
            borderRadius: "100px",
            border: `1px solid ${isMatched ? "rgba(5,150,105,0.2)" : "rgba(220,38,38,0.18)"}`,
          }}
        >
          {skills.length}
        </span>
      </div>
      {skills.length === 0 ? (
        <p style={{ color: "var(--muted)", fontSize: "0.88rem" }}>
          {isMatched ? "No matching skills found." : "🎉 You have all required skills!"}
        </p>
      ) : (
        <div className="tag-cloud">
          {skills.map((s, i) => (
            <span
              key={s}
              className={`skill-badge ${isMatched ? "badge-matched" : "badge-missing"} fade-in`}
              style={{ animationDelay: `${0.05 * i}s` }}
            >
              {icon} {s}
            </span>
          ))}
        </div>
      )}
    </div>
  );
}

// ─────────────────────────────────────────────
// PAGE: HOME
// ─────────────────────────────────────────────
function HomePage({ setPage, dark }) {
  const features = [
  {
    icon: Search,
    bg: "rgba(114, 29, 191, 0.9)",
    title: "Smart Analysis",
    desc: "AI-powered skill matching against 8+ job roles"
  },
  {
    icon: BarChart3,
    bg: "rgba(114, 29, 191, 0.9)",
    title: "Gap Report",
    desc: "Clear breakdown of matched vs missing skills"
  },
  {
    icon: Rocket,
    bg: "rgba(114, 29, 191, 0.9)",
    title: "Instant Results",
    desc: "Get actionable insights in seconds"
  },
  {
    icon: Save,
    bg: "rgba(114, 29, 191, 0.9)",
    title: "Saved Progress",
    desc: "Profiles saved to localStorage"
  }
];
  const steps = [
    { n: "01", title: "Enter Your Skills", desc: "List all your current technical and soft skills separated by commas." },
    { n: "02", title: "Pick a Job Role", desc: "Choose from 8+ curated roles like Frontend, Backend, Data Science & more." },
    { n: "03", title: "See Your Gap Report", desc: "Instantly view matched skills, missing skills & your match percentage." },
  ];
  const heroImage = dark
  ? "https://images.unsplash.com/photo-1614851099511-773084f6911d?q=80&w=870"
  : "https://images.unsplash.com/photo-1710162734239-f2368bc6fae1?q=80&w=1032";
  return (
    <>
      {/* Hero */}
      <section className="hero-section">
        <div className="hero-bg" />
        <div
          className="hero-grid"
          style={{
            backgroundImage: `url(${heroImage})`
          }}
        />
        <div className="container position-relative">
          <div className="row align-items-center gy-5">
            <div className="col-lg-6">
              <div className="hero-badge">
                <span>✦</span> Career Intelligence Platform
              </div>
              <h1 className="hero-title">
                Know Exactly What <br />
                Skills You're <span className="accent">Missing</span>
              </h1>
              <p className="hero-subtitle">
                SkillGap Analyzer compares your current skills against real job requirements
                and delivers a precise gap report — so you know exactly what to learn next.
              </p>
              <div className="hero-cta d-flex flex-wrap gap-3">
                <button className="btn-primary-custom" onClick={() => setPage("dashboard")}>
                  Analyze My Skills →
                </button>
                <button className="btn-ghost" onClick={() => document.getElementById("how-it-works").scrollIntoView({ behavior: "smooth" })}>
                  How it works
                </button>
              </div>
              <div className="hero-stats">
                <div className="stat-item">
                  <span className="stat-num">8+</span>
                  <span className="stat-label">Job Roles</span>
                </div>
                <div className="stat-item">
                  <span className="stat-num">100+</span>
                  <span className="stat-label">Skills Tracked</span>
                </div>
                <div className="stat-item">
                  <span className="stat-num">Free</span>
                  <span className="stat-label">Forever</span>
                </div>
              </div>
            </div>
            <div className="col-lg-5 offset-lg-1 hero-visual">
              <div className="feature-cards-grid">
                {features.map((f, i) => {
                  const Icon = f.icon; // get the component

                  return (
                    <div key={i} className="feature-mini-card">
                      <div className="feature-icon" style={{ background: f.bg }}>
                        <Icon size={20} />
                      </div>
                      <div>
                        <h6>{f.title}</h6>
                        <p>{f.desc}</p>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          </div>
        </div>
      </section>
      {/* How It Works */}
      <section id="how-it-works" style={{
    padding: "5rem 0",
    backgroundImage: `url(${dark ? gridDark : gridLight})`,
    backgroundSize: "cover",
    backgroundPosition: "center"
  }}>
        <div className="container">
          <div className="text-center mb-5">
            <div className="section-eyebrow">Simple Process</div>
            <h2 className="section-title">How It Works</h2>
            <p className="section-sub">Three steps to your personalized career gap report</p>
          </div>
          <div className="row gy-4">
            {steps.map((s, i) => (
              <div key={i} className="col-md-4">
                <div className={`step-card fade-up stagger-${i + 1}`}>
                  <div className="step-num">{s.n}</div>
                  <h5 style={{ fontFamily: "var(--font-display)", fontWeight: 700, marginBottom: "0.5rem" }}>{s.title}</h5>
                  <p style={{ color: "var(--muted)", fontSize: "0.92rem", margin: 0 }}>{s.desc}</p>
                </div>
              </div>
            ))}
          </div>
          <div className="text-center mt-5">
            <button className="btn-primary-custom" onClick={() => setPage("dashboard")}>
              Start Analysis →
            </button>
          </div>
        </div>
      </section>
    </>
  );
}

// ─────────────────────────────────────────────
// PAGE: DASHBOARD
// ─────────────────────────────────────────────
function DashboardPage({ setPage, setResults }) {
  const [skillInput, setSkillInput] = useState("");
  const [jobRole, setJobRole] = useState("");
  const [errors, setErrors] = useState({});
  const [loading, setLoading] = useState(false);

  // Pre-fill from localStorage
  useEffect(() => {
    const saved = localStorage.getItem("sga_last");
    if (saved) {
      const { skillInput: s, jobRole: j } = JSON.parse(saved);
      if (s) setSkillInput(s);
      if (j) setJobRole(j);
    }
  }, []);

  const previewTags = skillInput
    .split(",")
    .map((s) => s.trim())
    .filter(Boolean);

  const validate = () => {
    const e = {};
    if (!skillInput.trim()) e.skills = "Please enter at least one skill.";
    if (!jobRole) e.role = "Please select a target job role.";
    return e;
  };

  const handleAnalyze = () => {
    const e = validate();
    if (Object.keys(e).length) { setErrors(e); return; }
    setErrors({});
    setLoading(true);

    // Simulate API fetch delay
    setTimeout(() => {
      const userSkills = parseSkills(skillInput);
      const result = analyzeSkills(userSkills, jobRole);
      if (!result) { setErrors({ general: "Job role not found in database." }); setLoading(false); return; }

      // Persist to localStorage
      localStorage.setItem("sga_last", JSON.stringify({ skillInput, jobRole }));
      localStorage.setItem("sga_results", JSON.stringify({ ...result, jobRole }));

      setResults({ ...result, jobRole });
      setLoading(false);
      setPage("results");
    }, 1200);
  };

  const jobOptions = Object.keys(JOB_SKILLS_DB).map((k) => ({
    value: k,
    label: k.replace(/\b\w/g, (c) => c.toUpperCase()),
  }));

  return (
    <div style={{ padding: "5rem 0" }}>
      <div className="container">
        <div className="row justify-content-center">
          <div className="col-lg-7">
            {/* Header */}
            <div className="text-center mb-5 fade-up">
              <div className="section-eyebrow">Step 1 of 1</div>
              <h2 className="section-title">Skill Gap Analyzer</h2>
              <p className="section-sub">Enter your current skills and target role to see your gap report.</p>
            </div>

            {/* Form card */}
            <div className="sga-card fade-up stagger-1" style={{ padding: "2.5rem" }}>
              {/* General error */}
              {errors.general && (
                <div className="sga-alert alert-danger-custom mb-4">
                  ⚠️ {errors.general}
                </div>
              )}

              {/* Skills input */}
              <div className="mb-4">
                <label className="form-label-custom">Your Current Skills</label>
                <textarea
                  className="form-control-custom"
                  rows={3}
                  placeholder="e.g. React, JavaScript, CSS, Node.js, Git..."
                  value={skillInput}
                  onChange={(e) => { setSkillInput(e.target.value); if (errors.skills) setErrors((p) => ({ ...p, skills: null })); }}
                  style={{ resize: "none", width: "100%" }}
                />
                {errors.skills && (
                  <div className="sga-alert alert-danger-custom mt-2" style={{ padding: "0.6rem 1rem" }}>
                    ⚠️ {errors.skills}
                  </div>
                )}
                {previewTags.length > 0 && (
                  <div className="input-tag-preview">
                    {previewTags.map((t, i) => (
                      <span key={i} className="input-tag">✦ {t}</span>
                    ))}
                  </div>
                )}
              </div>

              {/* Role selector */}
              <div className="mb-5">
                <label className="form-label-custom">Target Job Role</label>
                <select
                  className="form-select-custom"
                  value={jobRole}
                  onChange={(e) => { setJobRole(e.target.value); if (errors.role) setErrors((p) => ({ ...p, role: null })); }}
                  style={{ width: "100%" }}
                >
                  <option value="">— Select a role —</option>
                  {jobOptions.map((o) => (
                    <option key={o.value} value={o.value}>{o.label}</option>
                  ))}
                </select>
                {errors.role && (
                  <div className="sga-alert alert-danger-custom mt-2" style={{ padding: "0.6rem 1rem" }}>
                    ⚠️ {errors.role}
                  </div>
                )}
              </div>

              {/* Submit */}
              <div className="d-flex align-items-center justify-content-between flex-wrap gap-3">
                <p style={{ color: "var(--muted)", fontSize: "0.82rem", margin: 0 }}>
                  Skills are saved to localStorage for next time.
                </p>
                <button
                  className="btn-primary-custom"
                  onClick={handleAnalyze}
                  disabled={loading}
                >
                  {loading ? (
                    <>
                      <div
                        style={{
                          width: 16, height: 16,
                          border: "2px solid rgba(255,255,255,0.3)",
                          borderTop: "2px solid #fff",
                          borderRadius: "50%",
                          animation: "spin 0.7s linear infinite",
                        }}
                      />
                      Analyzing…
                    </>
                  ) : (
                    "Analyze Skills →"
                  )}
                </button>
              </div>
            </div>

            {/* Available roles */}
            <div className="sga-card fade-up stagger-2 mt-4" style={{ padding: "1.5rem 1.75rem" }}>
              <p className="form-label-custom mb-2">Available Job Roles</p>
              <div className="tag-cloud">
                {jobOptions.map((o) => (
                  <button
                    key={o.value}
                    onClick={() => { setJobRole(o.value); if (errors.role) setErrors((p) => ({ ...p, role: null })); }}
                    style={{
                      background: jobRole === o.value ? "var(--primary-glow)" : "var(--surface2)",
                      border: `1px solid ${jobRole === o.value ? "rgba(37,99,235,0.3)" : "var(--border)"}`,
                      color: jobRole === o.value ? "var(--primary-light)" : "var(--muted)",
                      padding: "0.3rem 0.75rem",
                      borderRadius: "100px",
                      fontSize: "0.78rem",
                      fontWeight: 600,
                      cursor: "pointer",
                      fontFamily: "var(--font-body)",
                      transition: "all 0.2s",
                    }}
                  >
                    {o.label}
                  </button>
                ))}
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

// ─────────────────────────────────────────────
// PAGE: RESULTS
// ─────────────────────────────────────────────
function ResultsPage({ results, setPage }) {
  const [animated, setAnimated] = useState(false);

  useEffect(() => {
    const t = setTimeout(() => setAnimated(true), 100);
    return () => clearTimeout(t);
  }, []);

  // Try loading from localStorage if no prop
  const data = results || (() => {
    try { return JSON.parse(localStorage.getItem("sga_results")); } catch { return null; }
  })();

  if (!data) {
    return (
      <div style={{ padding: "6rem 0" }}>
        <div className="container text-center">
          <div style={{ fontSize: "4rem", marginBottom: "1rem" }}>📋</div>
          <h3 style={{ fontFamily: "var(--font-display)", fontWeight: 800 }}>No Results Yet</h3>
          <p style={{ color: "var(--muted)", marginBottom: "2rem" }}>
            Run an analysis first to see your skill gap report.
          </p>
          <button className="btn-primary-custom" onClick={() => setPage("dashboard")}>
            Go to Analyzer →
          </button>
        </div>
      </div>
    );
  }

  const { matched, missing, total, percentage, jobRole } = data;
  const scoreClass = percentage >= 70 ? "score-high" : percentage >= 40 ? "score-mid" : "score-low";
  const fillClass = percentage >= 70 ? "fill-high" : percentage >= 40 ? "fill-mid" : "fill-low";
  const scoreMsgMap = {
    high: { icon: "🎉", msg: "Excellent match! You're well-qualified for this role.", cls: "alert-success-custom" },
    mid: { icon: "📈", msg: "Good foundation. Focus on the missing skills to get job-ready.", cls: "alert-warning-custom" },
    low: { icon: "🎯", msg: "You have a gap to close. Upskill the listed areas to qualify.", cls: "alert-danger-custom" },
  };
  const level = percentage >= 70 ? "high" : percentage >= 40 ? "mid" : "low";
  const msg = scoreMsgMap[level];
  const roleLabel = jobRole.replace(/\b\w/g, (c) => c.toUpperCase());

  return (
    <div style={{ padding: "4rem 0 6rem" }}>
      <div className="container">
        {/* Back */}
        <button className="btn-ghost mb-4 fade-in" onClick={() => setPage("dashboard")}>
          ← Back to Analyzer
        </button>

        {/* Summary card */}
        <div className="sga-card mb-4 fade-up" style={{ padding: "2rem 2.5rem" }}>
          <div className="d-flex flex-wrap align-items-center gap-4 justify-content-between">
            <div className="flex-grow-1">
              <div className="section-eyebrow mb-1">Analysis Complete</div>
              <h2 className="section-title mb-1">{roleLabel}</h2>
              <p style={{ color: "var(--muted)", fontSize: "0.92rem", marginBottom: "1.5rem" }}>
                {matched.length} of {total} skills matched
              </p>

              {/* Progress bar */}
              <div className="sga-progress-track mb-2">
                <div
                  className={`sga-progress-fill ${fillClass}`}
                  style={{ width: animated ? `${percentage}%` : "0%" }}
                />
              </div>
              <div className="d-flex justify-content-between" style={{ fontSize: "0.78rem", color: "var(--muted)", fontWeight: 600 }}>
                <span>0%</span>
                <span className={scoreClass}>{percentage}% Match</span>
                <span>100%</span>
              </div>

              <div className={`sga-alert ${msg.cls} mt-3`}>
                {msg.icon} {msg.msg}
              </div>
            </div>
            <RadialProgress pct={animated ? percentage : 0} />
          </div>
        </div>

        {/* Skill stats row */}
        <div className="row gy-3 mb-4">
          {[
            { label: "Total Required", val: total, icon: "📋", color: "var(--primary-light)" },
            { label: "Matched Skills", val: matched.length, icon: "✅", color: "var(--success-light)" },
            { label: "Missing Skills", val: missing.length, icon: "❌", color: "var(--danger-light)" },
            { label: "Match Score", val: `${percentage}%`, icon: "🎯", color: percentage >= 70 ? "var(--success-light)" : percentage >= 40 ? "#F59E0B" : "var(--danger-light)" },
          ].map((stat, i) => (
            <div key={i} className="col-6 col-md-3">
              <div className={`sga-card fade-up stagger-${i + 1}`} style={{ padding: "1.25rem 1.5rem" }}>
                <div style={{ fontSize: "1.5rem", marginBottom: "0.4rem" }}>{stat.icon}</div>
                <div style={{ fontFamily: "var(--font-display)", fontSize: "1.6rem", fontWeight: 800, color: stat.color, lineHeight: 1 }}>{stat.val}</div>
                <div style={{ fontSize: "0.75rem", color: "var(--muted)", fontWeight: 600, marginTop: "0.25rem", textTransform: "uppercase", letterSpacing: "0.05em" }}>{stat.label}</div>
              </div>
            </div>
          ))}
        </div>

        {/* Result cards */}
        <div className="row gy-4">
          <div className="col-md-6 fade-up stagger-1">
            <ResultCard
              title="Matched Skills"
              skills={matched}
              type="matched"
              delay={0}
            />
          </div>
          <div className="col-md-6 fade-up stagger-2">
            <ResultCard
              title="Missing Skills"
              skills={missing}
              type="missing"
              delay={0.05}
            />
          </div>
        </div>

        {/* CTA */}
        <div className="text-center mt-5 fade-up">
          <p style={{ color: "var(--muted)", marginBottom: "1rem", fontSize: "0.92rem" }}>
            Want to try a different role or update your skills?
          </p>
          <button className="btn-primary-custom" onClick={() => setPage("dashboard")}>
            Run Another Analysis →
          </button>
        </div>
      </div>
    </div>
  );
}

// ─────────────────────────────────────────────
// ROOT APP
// ─────────────────────────────────────────────
export default function App() {
  const { user } = useContext(AuthContext);
  const [page, setPage] = useState("home");
  const [dark, setDark] = useState(false);
  const [results, setResults] = useState(null);

  // Init theme
  useEffect(() => {
    const savedDark = localStorage.getItem("sga_dark") === "true";
    setDark(savedDark);
  }, []);

  // Apply styles on theme change
  useEffect(() => {
    injectGlobalStyles(dark);
    localStorage.setItem("sga_dark", dark);
  }, [dark]);

  const toggleDark = useCallback(() => setDark((d) => !d), []);
  if (!user) {
  if (page === "signup") return <Signup setPage={setPage} />;
  return <Login setPage={setPage} />;
}
  return (
    <div style={{ minHeight: "100vh", display: "flex", flexDirection: "column" }}>
      <LeafCanvas />
      <Navbar page={page} setPage={setPage} dark={dark} toggleDark={toggleDark} />
      <main style={{ flex: 1 }}>
        {page === "home" && <HomePage setPage={setPage} dark={dark} />}
        {page === "dashboard" && <DashboardPage setPage={setPage} setResults={setResults} />}
        {page === "results" && <ResultsPage results={results} setPage={setPage} />}
      </main>
      <Footer setPage={setPage} />
    </div>
  );
}
