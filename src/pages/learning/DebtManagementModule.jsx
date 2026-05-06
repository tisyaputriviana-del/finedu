import React, { useState, useEffect, useRef } from "react";

const API_URL = "http://localhost/finedu-api/selesai_modul.php";
const SLIDE_URL = "http://localhost/finedu-api/simpan_slide.php";
const MODUL_ID = 1;
const TOTAL_SLIDES = 3;

const slides = [
  {
    id: 1,
    title: "Understanding Debt",
    subtitle: "Dasar Utang",
    content: {
      intro:
        "Utang adalah kewajiban finansial ketika seseorang meminjam uang dan wajib mengembalikannya di masa depan. Jika digunakan dengan benar, utang bisa menjadi alat untuk mempercepat tujuan keuangan.",
      items: [
        "Utang bisa membantu pembelian aset seperti rumah atau pendidikan.",
        "Namun bisa menjadi beban jika tidak dikelola dengan baik.",
        "Penting memahami perbedaan utang produktif dan konsumtif.",
        "Manajemen utang yang baik menentukan stabilitas finansial.",
      ],
    },
  },
  {
    id: 2,
    title: "Debt Strategy",
    subtitle: "Metode Pelunasan",
    content: {
      intro:
        "Ada beberapa strategi dalam melunasi utang agar lebih efektif dan tidak memberatkan keuangan pribadi.",
      items: [
        "Avalanche: fokus pada bunga tertinggi terlebih dahulu.",
        "Snowball: fokus pada utang terkecil untuk motivasi.",
        "Pilih metode sesuai kondisi finansial dan psikologis.",
      ],
    },
  },
  {
    id: 3,
    title: "Negotiation",
    subtitle: "Komunikasi dengan Kreditur",
    content: {
      intro:
        "Negosiasi dengan kreditur sangat penting saat mengalami kesulitan pembayaran.",
      items: [
        "Hubungi kreditur sebelum jatuh tempo.",
        "Siapkan data keuangan lengkap.",
        "Ajukan restrukturisasi atau keringanan cicilan.",
        "Pastikan semua kesepakatan tertulis.",
      ],
    },
  },
];

// Progress Bar
function AnimatedProgressBar({ percent, completedCount }) {
  const [display, setDisplay] = useState(0);
  const raf = useRef(null);
  const prev = useRef(0);

  useEffect(() => {
    const from = prev.current;
    const to = percent;
    prev.current = percent;

    let start = null;
    const duration = 600;

    const animate = (t) => {
      if (!start) start = t;
      const p = Math.min((t - start) / duration, 1);
      const eased = 1 - Math.pow(1 - p, 3);

      setDisplay(Math.round(from + (to - from) * eased));

      if (p < 1) raf.current = requestAnimationFrame(animate);
    };

    raf.current = requestAnimationFrame(animate);
    return () => cancelAnimationFrame(raf.current);
  }, [percent]);

  return (
    <>
      <div style={{ background: "#E5E7EB", height: 8, borderRadius: 99 }}>
        <div
          style={{
            width: `${display}%`,
            height: 8,
            background: "#34D399",
            borderRadius: 99,
          }}
        />
      </div>

      <div style={{ display: "flex", justifyContent: "space-between", marginTop: 6 }}>
        <span style={{ fontSize: 12 }}>
          {completedCount}/{TOTAL_SLIDES} selesai
        </span>
        <span style={{ fontSize: 12, fontWeight: 700 }}>{display}%</span>
      </div>
    </>
  );
}

export default function DebtManagementModule({ onBack }) {
  const [currentSlide, setCurrentSlide] = useState(0);
  const [completedSlides, setCompletedSlides] = useState([]);
  const [isLocked, setIsLocked] = useState(false);
  const [showCelebration, setShowCelebration] = useState(false);
  const [userId, setUserId] = useState(null);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    const id = localStorage.getItem("user_id");
    if (id) setUserId(id);

    const saved = JSON.parse(localStorage.getItem(`modul_${MODUL_ID}`));
    if (saved) {
      setCompletedSlides(saved.completed || []);
      setCurrentSlide(saved.current || 0);

      if ((saved.completed || []).length === TOTAL_SLIDES) {
        setIsLocked(true);
      }
    }
  }, []);

  const saveLocal = (completed, current) => {
    localStorage.setItem(
      `modul_${MODUL_ID}`,
      JSON.stringify({ completed, current })
    );
  };

  const simpanSlide = async (slideId) => {
    if (!userId) return;
    await fetch(SLIDE_URL, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        user_id: parseInt(userId),
        modul_id: MODUL_ID,
        slide_id: slideId,
      }),
    });
  };

  const kirimSelesai = async () => {
    if (!userId) return;

    setLoading(true);
    try {
      await fetch(API_URL, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          user_id: parseInt(userId),
          modul_id: MODUL_ID,
        }),
      });

      setShowCelebration(true);

      setTimeout(() => {
        setShowCelebration(false);
        setIsLocked(true);
      }, 2500);
    } finally {
      setLoading(false);
    }
  };

  const slide = slides[currentSlide];
  const isLast = currentSlide === TOTAL_SLIDES - 1;
  const isFirst = currentSlide === 0;
  const isCompleted = completedSlides.includes(slide.id);

  const progressPercent = Math.round(
    (completedSlides.length / TOTAL_SLIDES) * 100
  );

  const handleNext = async () => {
    let updated = completedSlides;

    if (!isCompleted) {
      updated = [...completedSlides, slide.id];
      setCompletedSlides(updated);
      await simpanSlide(slide.id);
    }

    if (isLast && updated.length === TOTAL_SLIDES) {
      saveLocal(updated, currentSlide);
      await kirimSelesai();
      return;
    }

    const next = currentSlide + 1;
    setCurrentSlide(next);
    saveLocal(updated, next);
  };

  // 🔒 LOCK SCREEN (SUDAH SESUAI PERMINTAAN KAMU)
  if (isLocked) {
    return (
      <div
        style={{
          minHeight: "100vh",
          background: "#F9FAFB",
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          fontFamily: "sans-serif",
        }}
      >
        <div
          style={{
            textAlign: "center",
            padding: 40,
            background: "#fff",
            borderRadius: 16,
            maxWidth: 360,
            width: "100%",
            boxShadow: "0 4px 20px rgba(0,0,0,0.08)",
          }}
        >
          <div style={{ fontSize: 56 }}>🏆</div>

          <h2 style={{ margin: "10px 0" }}>Modul Selesai!</h2>

          <p
            style={{
              fontSize: 13,
              color: "#6B7280",
              lineHeight: 1.6,
              marginBottom: 14,
            }}
          >
            Anda telah menyelesaikan <b>Dasar Penganggaran (100%)</b>. Modul ini
            terkunci karena sudah diselesaikan.
          </p>

          <div
            style={{
              backgroundColor: "#D1FAE5",
              borderRadius: 8,
              padding: "10px",
              marginBottom: 18,
            }}
          >
            <span style={{ fontSize: 12, color: "#059669", fontWeight: 600 }}>
              ✓ Progress tersimpan
            </span>
          </div>

          <button
            onClick={onBack}
            style={{
              width: "100%",
              padding: 12,
              borderRadius: 99,
              border: "none",
              background: "#34D399",
              color: "#fff",
              fontWeight: "bold",
              cursor: "pointer",
            }}
          >
            Kembali ke Modul
          </button>
        </div>
      </div>
    );
  }

  return (
    <div style={{ maxWidth: 640, margin: "0 auto", padding: 16, fontFamily: "sans-serif" }}>

      {/* 🎉 CELEBRATION */}
      {showCelebration && (
        <div
          style={{
            position: "fixed",
            inset: 0,
            background: "rgba(0,0,0,0.75)",
            display: "flex",
            flexDirection: "column",
            alignItems: "center",
            justifyContent: "center",
            color: "#fff",
            zIndex: 9999,
          }}
        >
          <div style={{ fontSize: 80 }}>🎉</div>
          <h2>Modul Selesai!</h2>
          <p style={{ color: "#34D399" }}>100% Complete</p>
        </div>
      )}

      {/* HEADER */}
      <div style={{ background: "#fff", padding: 16, borderRadius: 12, marginBottom: 16 }}>
        <h2>Debt Management</h2>
        <AnimatedProgressBar percent={progressPercent} completedCount={completedSlides.length} />
      </div>

      {/* CONTENT */}
      <div style={{ background: "#fff", padding: 24, borderRadius: 12 }}>
        <span style={{ fontSize: 12, color: "#34D399" }}>
          Slide {slide.id}/{TOTAL_SLIDES}
        </span>

        <h2>{slide.title}</h2>
        <p style={{ color: "#6B7280" }}>{slide.subtitle}</p>

        <p>{slide.content.intro}</p>

        <ul>
          {slide.content.items.map((item, i) => (
            <li key={i}>{item}</li>
          ))}
        </ul>

        <div style={{ display: "flex", justifyContent: "space-between", marginTop: 24 }}>
          <button disabled={isFirst} onClick={() => setCurrentSlide((p) => p - 1)}>
            Sebelumnya
          </button>

          <button onClick={handleNext} disabled={loading}>
            {isLast ? "Selesai" : "Lanjut"}
          </button>
        </div>
      </div>
    </div>
  );
}