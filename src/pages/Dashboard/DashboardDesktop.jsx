import React, { useEffect, useState, useRef } from "react";
import Sidebar from "../../components/Sidebar";
import { useUser } from "../../context/UserContext";

// ==========================
// ✅ Donut Chart
// ==========================
const DonutChart = ({ percent }) => {
  const [anim, setAnim] = useState(0);

  useEffect(() => {
    let start = null;

    const animate = (t) => {
      if (!start) start = t;
      const p = Math.min((t - start) / 800, 1);
      const eased = 1 - Math.pow(1 - p, 3);

      setAnim(Math.round(eased * percent));

      if (p < 1) requestAnimationFrame(animate);
    };

    requestAnimationFrame(animate);
  }, [percent]);

  const r = 40;
  const circ = 2 * Math.PI * r;
  const filled = (anim / 100) * circ;

  return (
    <svg width="100" height="100">
      <circle cx="50" cy="50" r={r} stroke="#E5E7EB" strokeWidth="10" fill="none" />
      <circle
        cx="50"
        cy="50"
        r={r}
        stroke="#34D399"
        strokeWidth="10"
        fill="none"
        strokeDasharray={`${filled} ${circ}`}
        transform="rotate(-90 50 50)"
        strokeLinecap="round"
      />
      <text x="50" y="50" textAnchor="middle" dy="5" fontSize="14" fontWeight="bold">
        {anim}%
      </text>
    </svg>
  );
};

// ==========================
// ✅ Progress Bar
// ==========================
const ProgressBar = ({ percent }) => {
  const [width, setWidth] = useState(0);

  useEffect(() => {
    let start = null;

    const animate = (t) => {
      if (!start) start = t;
      const p = Math.min((t - start) / 700, 1);
      const eased = 1 - Math.pow(1 - p, 3);

      setWidth(Math.round(eased * percent));

      if (p < 1) requestAnimationFrame(animate);
    };

    requestAnimationFrame(animate);
  }, [percent]);

  return (
    <div style={{ height: 6, background: "#E5E7EB", borderRadius: 99 }}>
      <div
        style={{
          width: `${width}%`,
          height: 6,
          background: "#34D399",
          borderRadius: 99,
        }}
      />
    </div>
  );
};

// ==========================
// ✅ Ambil Progress dari LocalStorage
// ==========================
function getModuleProgress(modulId, totalSlides) {
  try {
    const data = JSON.parse(localStorage.getItem(`modul_${modulId}`));

    if (!data || !data.completed) return 0;

    return Math.round((data.completed.length / totalSlides) * 100);
  } catch {
    return 0;
  }
}

// ==========================
// ✅ MAIN DASHBOARD
// ==========================
export default function DashboardDesktop() {
  const { user } = useUser();
  const displayName = user?.name || "Pengguna";

  const [refresh, setRefresh] = useState(0);

  // 🔥 auto refresh kalau balik dari modul
  useEffect(() => {
    const interval = setInterval(() => {
      setRefresh((prev) => prev + 1);
    }, 1000);

    return () => clearInterval(interval);
  }, []);

  // ==========================
  // ✅ DATA MODULE
  // ==========================
  const modules = [
    {
      id: 1,
      title: "Manajemen Utang",
      totalSlides: 3,
    },
    {
      id: 2,
      title: "Dasar Investasi",
      totalSlides: 3,
    },
    {
      id: 3,
      title: "Dasar Penganggaran",
      totalSlides: 2,
    },
  ];

  // ==========================
  // ✅ HITUNG GLOBAL PROGRESS
  // ==========================
  const progresses = modules.map((m) =>
    getModuleProgress(m.id, m.totalSlides)
  );

  const totalProgress =
    progresses.reduce((a, b) => a + b, 0) / modules.length;

  return (
    <div style={{ display: "flex", minHeight: "100vh", background: "#F9FAFB" }}>
      <Sidebar />

      <div style={{ flex: 1, padding: 24 }}>

        {/* HEADER */}
        <h1 style={{ fontSize: 28, fontWeight: "bold", marginBottom: 20 }}>
          Selamat Datang, {displayName}!
        </h1>

        {/* ====================== */}
        {/* GLOBAL PROGRESS */}
        {/* ====================== */}
        <div style={{
          background: "#fff",
          padding: 20,
          borderRadius: 16,
          marginBottom: 20
        }}>
          <h3>Progres Belajar</h3>

          <div style={{ display: "flex", gap: 20, alignItems: "center" }}>
            <DonutChart percent={Math.round(totalProgress)} />

            <div style={{ flex: 1 }}>
              <ProgressBar percent={Math.round(totalProgress)} />
              <p style={{ fontSize: 12, marginTop: 6 }}>
                Total Progress: {Math.round(totalProgress)}%
              </p>
            </div>
          </div>
        </div>

        {/* ====================== */}
        {/* MODULE LIST */}
        {/* ====================== */}
        <h3 style={{ marginBottom: 10 }}>Module</h3>

        <div style={{ display: "flex", gap: 12 }}>
          {modules.map((mod) => {
            const progress = getModuleProgress(mod.id, mod.totalSlides);

            return (
              <div
                key={mod.id}
                style={{
                  flex: 1,
                  background: "#fff",
                  padding: 16,
                  borderRadius: 16,
                }}
              >
                <h4>{mod.title}</h4>

                <p style={{ fontSize: 12, color: "#6B7280" }}>
                  {progress === 100
                    ? "Selesai"
                    : progress === 0
                    ? "Belum dimulai"
                    : "Sedang berjalan"}
                </p>

                <div style={{ display: "flex", justifyContent: "space-between", fontSize: 12 }}>
                  <span>Progress</span>
                  <span>{progress}%</span>
                </div>

                <ProgressBar percent={progress} />
              </div>
            );
          })}
        </div>

      </div>
    </div>
  );
}