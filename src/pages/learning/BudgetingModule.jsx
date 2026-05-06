import React, { useState, useEffect, useRef } from "react";

const API_URL      = "http://localhost/finedu-api/selesai_modul.php";
const SLIDE_URL    = "http://localhost/finedu-api/simpan_slide.php";
const MODUL_ID     = 3;
const TOTAL_SLIDES = 2;

const slides = [
  {
    id: 1,
    title: "Apa itu Budgeting?",
    subtitle: "Penganggaran Dasar",
    content: {
      intro:
        "Penganggaran (budgeting) adalah proses merencanakan pendapatan dan pengeluaran Anda dalam periode tertentu. Dengan membuat anggaran, Anda dapat memastikan bahwa uang yang Anda miliki digunakan secara optimal untuk memenuhi kebutuhan, keinginan, dan tujuan keuangan jangka panjang.",
      items: [
        "Kontrol penuh terhadap pengeluaran bulanan — Anda tahu ke mana setiap rupiah pergi.",
        "Membantu mencapai tujuan keuangan seperti membeli rumah, menabung dana darurat, atau merencanakan pensiun.",
        "Mengurangi stres finansial karena Anda memiliki rencana yang jelas dan terstruktur.",
        "Mencegah pengeluaran impulsif yang sering menjadi penyebab utama defisit keuangan.",
      ],
    },
  },
  {
    id: 2,
    title: "Metode 50/30/20",
    subtitle: "Strategi Penganggaran Populer",
    content: {
      intro:
        "Metode 50/30/20 adalah salah satu strategi penganggaran paling populer yang dikembangkan oleh Senator Elizabeth Warren. Metode ini membagi pendapatan bersih Anda menjadi tiga kategori utama secara proporsional, sehingga mudah diterapkan tanpa perlu melacak setiap pengeluaran secara detail.",
      items: [],
    },
    methods: [
      {
        percent: "50%",
        label: "Kebutuhan",
        colorHex: "#10B981",
        lightHex: "#ECFDF5",
        desc: "Biaya hidup pokok yang wajib dibayar: sewa/cicilan rumah, listrik, air, makan, transportasi ke tempat kerja, dan asuransi kesehatan.",
      },
      {
        percent: "30%",
        label: "Keinginan",
        colorHex: "#3B82F6",
        lightHex: "#EFF6FF",
        desc: "Pengeluaran untuk gaya hidup dan hiburan: makan di restoran, langganan streaming, liburan, belanja pakaian non-esensial, dan hobi.",
      },
      {
        percent: "20%",
        label: "Tabungan & Investasi",
        colorHex: "#8B5CF6",
        lightHex: "#F5F3FF",
        desc: "Dana untuk masa depan: tabungan darurat (minimal 3–6 bulan pengeluaran), investasi reksa dana/saham, dan pelunasan utang berbunga tinggi.",
      },
    ],
  },
];

// Animated progress bar
function AnimatedProgressBar({ percent, completedCount }) {
  const [displayPct, setDisplayPct] = useState(0);
  const rafRef = useRef(null);
  const prevPct = useRef(0);

  useEffect(() => {
    const from = prevPct.current;
    const to   = percent;
    prevPct.current = percent;
    let startTime = null;
    const duration = 700;

    const animate = (timestamp) => {
      if (!startTime) startTime = timestamp;
      const elapsed = timestamp - startTime;
      const t = Math.min(elapsed / duration, 1);
      const eased = 1 - Math.pow(1 - t, 3);
      setDisplayPct(Math.round(from + (to - from) * eased));
      if (t < 1) rafRef.current = requestAnimationFrame(animate);
    };
    rafRef.current = requestAnimationFrame(animate);
    return () => { if (rafRef.current) cancelAnimationFrame(rafRef.current); };
  }, [percent]);

  return (
    <>
      <div style={{ width: "100%", backgroundColor: "#dcd1fa", height: "8px", borderRadius: "99px", overflow: "hidden" }}>
        <div style={{
          backgroundColor: displayPct === 100 ? "#059669" : "#34D399",
          height: "8px", borderRadius: "99px",
          width: `${displayPct}%`, transition: "none",
        }} />
      </div>
      <div style={{ display: "flex", justifyContent: "space-between", marginTop: "6px" }}>
        <span style={{ fontSize: "12px", color: "#6B7280" }}>{completedCount} / {TOTAL_SLIDES} slide selesai</span>
        <span style={{ fontSize: "12px", fontWeight: 700, color: displayPct === 100 ? "#059669" : "#374151" }}>{displayPct}%</span>
      </div>
    </>
  );
}

export default function BudgetingModule({ onBack }) {
  const [currentSlide, setCurrentSlide]       = useState(0);
  const [completedSlides, setCompletedSlides] = useState([]);
  const [isLocked, setIsLocked]               = useState(false);
  const [loading, setLoading]                 = useState(false);
  const [showCelebration, setShowCelebration] = useState(false);
  const [userId, setUserId]                   = useState(null);

  useEffect(() => {
    const id = localStorage.getItem("user_id");
    if (id) setUserId(id);

    const saved = JSON.parse(localStorage.getItem(`modul_${MODUL_ID}`));
    if (saved) {
      setCompletedSlides(saved.completed || []);
      setCurrentSlide(saved.current || 0);
      if ((saved.completed || []).length === slides.length) setIsLocked(true);
    }
  }, []);

  const saveLocal = (completed, current) => {
    localStorage.setItem(`modul_${MODUL_ID}`, JSON.stringify({ completed, current }));
  };

  const simpanSlide = async (slideId) => {
    if (!userId) return;
    try {
      await fetch(SLIDE_URL, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ user_id: parseInt(userId), modul_id: MODUL_ID, slide_id: slideId }),
      });
    } catch (e) { console.error("Gagal simpan slide", e); }
  };

  const kirimSelesai = async () => {
    if (!userId) return;
    setLoading(true);
    try {
      const res  = await fetch(API_URL, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ user_id: parseInt(userId), modul_id: MODUL_ID }),
      });
      const json = await res.json();
      if (json.status === "success") {
        setShowCelebration(true);
        setTimeout(() => {
          setShowCelebration(false);
          setIsLocked(true);
        }, 3000);
      } else {
        alert(json.message || "Gagal menyimpan progress.");
      }
    } catch (e) {
      console.error("Gagal kirim selesai", e);
      alert("Tidak dapat terhubung ke server PHP. Pastikan XAMPP berjalan.");
    } finally {
      setLoading(false);
    }
  };

  const slide       = slides[currentSlide];
  const isLast      = currentSlide === slides.length - 1;
  const isFirst     = currentSlide === 0;
  const isCompleted = completedSlides.includes(slide.id);
  const progressPercent = Math.round((completedSlides.length / slides.length) * 100);

  const handleNext = async () => {
    let updated = completedSlides;
    if (!isCompleted) {
      updated = [...completedSlides, slide.id];
      setCompletedSlides(updated);
      await simpanSlide(slide.id);
    }

    if (isLast && updated.length === slides.length) {
      saveLocal(updated, currentSlide);
      await kirimSelesai();
      return;
    }

    const next = currentSlide + 1;
    setCurrentSlide(next);
    saveLocal(updated, next);
  };

  // 🔒 Lock screen
  if (isLocked) {
    return (
      <div style={{ minHeight: "100vh", backgroundColor: "#F9FAFB", display: "flex", alignItems: "center", justifyContent: "center", fontFamily: "sans-serif" }}>
        <div style={{ textAlign: "center", padding: "40px", backgroundColor: "#fff", borderRadius: "16px", boxShadow: "0 4px 20px rgba(0,0,0,0.08)", maxWidth: "360px", width: "100%" }}>
          <div style={{ fontSize: "56px", marginBottom: "16px" }}>🏆</div>
          <h2 style={{ fontSize: "20px", fontWeight: "bold", color: "#111827", margin: "0 0 8px" }}>Modul Selesai!</h2>
          <p style={{ fontSize: "13px", color: "#6B7280", marginBottom: "24px" }}>Anda telah menyelesaikan Dasar Penganggaran (100%). Modul ini terkunci karena sudah diselesaikan.</p>
          <div style={{ backgroundColor: "#D1FAE5", borderRadius: "8px", padding: "10px", marginBottom: "20px" }}>
            <span style={{ fontSize: "12px", color: "#059669", fontWeight: 600 }}>✓ Progress tersimpan</span>
          </div>
          <button
            onClick={onBack}
            style={{ width: "100%", padding: "12px", borderRadius: "99px", border: "none", backgroundColor: "#34D399", color: "#fff", fontWeight: "bold", fontSize: "14px", cursor: "pointer" }}
          >
            Kembali ke Modul
          </button>
        </div>
      </div>
    );
  }

  return (
    <div style={{ maxWidth: "640px", margin: "0 auto", padding: "16px", backgroundColor: "#F9FAFB", minHeight: "100vh", fontFamily: "sans-serif" }}>

      {/* 🎉 Celebration Overlay */}
      {showCelebration && (
        <div style={{ position: "fixed", inset: 0, backgroundColor: "rgba(0,0,0,0.72)", display: "flex", alignItems: "center", justifyContent: "center", zIndex: 9999, flexDirection: "column", gap: "16px" }}>
          <div style={{ fontSize: "80px", animation: "celebBounce2 0.5s infinite alternate" }}>🎉</div>
          <h2 style={{ color: "#fff", fontSize: "28px", fontWeight: "bold", margin: 0 }}>Modul Selesai!</h2>
          <p style={{ color: "#34D399", fontSize: "16px", margin: 0, fontWeight: 600 }}>100% — Dasar Penganggaran Dikuasai</p>
          <p style={{ color: "#aaa", fontSize: "13px" }}>Menyimpan progress...</p>
          <style>{`@keyframes celebBounce2 { from { transform: scale(1) rotate(-5deg); } to { transform: scale(1.25) rotate(5deg); } }`}</style>
        </div>
      )}

      {/* Header */}
      <div style={{ backgroundColor: "#fff", padding: "16px", borderRadius: "12px", boxShadow: "0 1px 4px rgba(0,0,0,0.06)", border: "1px solid #E5E7EB", marginBottom: "16px" }}>
        <button onClick={onBack} style={{ background: "none", border: "none", color: "#6B7280", fontSize: "13px", cursor: "pointer", marginBottom: "8px", padding: 0 }}>
          ← Kembali
        </button>
        <h1 style={{ fontSize: "20px", fontWeight: "bold", color: "#111827", margin: "0 0 12px" }}>Dasar Penganggaran</h1>
        <AnimatedProgressBar percent={progressPercent} completedCount={completedSlides.length} />
      </div>

      {/* Slide Content */}
      <div style={{ backgroundColor: "#fff", padding: "24px", borderRadius: "12px", boxShadow: "0 1px 4px rgba(0,0,0,0.06)", border: "1px solid #E5E7EB", minHeight: "300px" }}>
        <span style={{ fontSize: "11px", fontWeight: "700", color: "#34D399", textTransform: "uppercase", letterSpacing: "1px" }}>
          Pelajaran {slide.id} dari {slides.length}
        </span>
        <h2 style={{ fontSize: "22px", fontWeight: "bold", margin: "6px 0 4px", color: "#111827" }}>{slide.title}</h2>
        <p style={{ color: "#9CA3AF", fontSize: "13px", marginBottom: "20px", marginTop: 0 }}>{slide.subtitle}</p>

        <div style={{ color: "#374151", lineHeight: 1.8, fontSize: "14px" }}>
          {slide.content?.intro && (
            <p style={{ marginBottom: "16px", marginTop: 0 }}>{slide.content.intro}</p>
          )}

          {slide.content?.items?.length > 0 && (
            <ul style={{ listStyle: "none", padding: 0, margin: "0 0 16px" }}>
              {slide.content.items.map((item, i) => (
                <li key={i} style={{ display: "flex", alignItems: "flex-start", gap: "8px", marginBottom: "10px" }}>
                  <span style={{ color: "#34D399", fontWeight: 700, fontSize: "16px", lineHeight: 1.4, flexShrink: 0 }}>•</span>
                  <span>{item}</span>
                </li>
              ))}
            </ul>
          )}

          {slide.methods && (
            <div style={{ display: "flex", flexDirection: "column", gap: "12px" }}>
              {slide.methods.map((m, i) => (
                <div key={i} style={{ backgroundColor: m.lightHex, padding: "14px 16px", borderRadius: "10px", display: "flex", alignItems: "flex-start", gap: "16px", border: `1px solid ${m.colorHex}33` }}>
                  <div style={{ backgroundColor: m.colorHex, color: "#fff", fontWeight: "bold", padding: "8px 10px", borderRadius: "8px", width: "52px", textAlign: "center", fontSize: "14px", flexShrink: 0 }}>
                    {m.percent}
                  </div>
                  <div>
                    <p style={{ fontWeight: "bold", fontSize: "13px", margin: "0 0 4px", color: "#111827" }}>{m.label}</p>
                    <p style={{ fontSize: "12px", color: "#6B7280", margin: 0, lineHeight: 1.6 }}>{m.desc}</p>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Navigation */}
        <div style={{ marginTop: "32px", display: "flex", justifyContent: "space-between", alignItems: "center", borderTop: "1px solid #F3F4F6", paddingTop: "20px" }}>
          <button
            disabled={isFirst}
            onClick={() => setCurrentSlide((prev) => prev - 1)}
            style={{ padding: "8px 16px", borderRadius: "8px", border: "1px solid #E5E7EB", background: "#fff", color: "#6B7280", fontSize: "13px", cursor: isFirst ? "default" : "pointer", opacity: isFirst ? 0.35 : 1 }}
          >
            Sebelumnya
          </button>

          <button
            onClick={handleNext}
            disabled={loading}
            style={{
              backgroundColor: loading ? "#6EE7B7" : isCompleted && isLast ? "#E5E7EB" : "#34D399",
              color: isCompleted && isLast ? "#6B7280" : "#fff",
              padding: "10px 28px", borderRadius: "99px", border: "none",
              fontWeight: "bold", fontSize: "14px",
              cursor: loading ? "not-allowed" : "pointer", transition: "background 0.2s",
            }}
          >
            {loading ? "Menyimpan..." : isCompleted && isLast ? "✓ Selesai" : isLast ? "Selesaikan Modul" : "Selanjutnya →"}
          </button>
        </div>
      </div>
    </div>
  );
}