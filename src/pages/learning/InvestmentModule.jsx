import React, { useState, useEffect, useRef } from "react";

const API_URL      = "http://localhost/finedu-api/selesai_modul.php";
const SLIDE_URL    = "http://localhost/finedu-api/simpan_slide.php";
const MODUL_ID     = 2;
const TOTAL_SLIDES = 3;

const slides = [
  {
    id: 1,
    title: "What is Investment?",
    subtitle: "Apa itu Investasi",
    content: {
      intro:
        "Investasi adalah cara untuk mengalokasikan uang dengan tujuan mendapatkan keuntungan di masa depan. Dengan berinvestasi, uang Anda bekerja untuk Anda — bukan sebaliknya. Semakin dini Anda mulai berinvestasi, semakin besar manfaat compounding yang akan Anda rasakan.",
      sectionTitle: "Prinsip dasar investasi:",
      items: [
        "Diversifikasi — Jangan menaruh semua telur dalam satu keranjang. Sebar investasi ke berbagai aset untuk mengurangi risiko.",
        "Time in market beats timing the market — Konsistensi lebih penting daripada mencoba memprediksi kapan harga naik atau turun.",
        "Risk vs Return — Makin tinggi potensi keuntungan, makin besar risikonya. Kenali toleransi risiko Anda sebelum berinvestasi.",
        "Pahami produk sebelum berinvestasi — Jangan ikut-ikutan tren tanpa memahami cara kerja instrumen investasi tersebut.",
      ],
      closing:
        "Mulailah berinvestasi sedini mungkin agar manfaat compounding terasa lebih besar dalam jangka panjang.",
    },
  },
  {
    id: 2,
    title: "Types of Investment",
    subtitle: "Jenis-jenis Investasi",
    content: {
      intro:
        "Terdapat berbagai jenis investasi yang bisa Anda pilih sesuai dengan profil risiko, tujuan keuangan, dan jangka waktu investasi Anda. Tidak ada satu jenis investasi yang cocok untuk semua orang — yang terpenting adalah memilih yang sesuai dengan kondisi keuangan Anda saat ini.",
      sectionTitle: "Instrumen investasi yang umum di Indonesia:",
      items: [
        "Saham — Kepemilikan sebagian kecil perusahaan publik. Potensi keuntungan tinggi namun volatilitas juga tinggi.",
        "Reksa Dana — Kumpulan dana dari banyak investor yang dikelola oleh manajer investasi profesional. Cocok untuk pemula.",
        "Obligasi — Surat utang yang diterbitkan pemerintah atau perusahaan. Lebih stabil dibanding saham dengan imbal hasil tetap.",
        "Properti — Investasi dalam bentuk tanah atau bangunan. Nilai cenderung naik jangka panjang namun membutuhkan modal besar.",
        "Emas — Aset lindung nilai (hedging) terhadap inflasi. Likuid dan mudah diperjualbelikan.",
      ],
      closing:
        "Pilihlah instrumen investasi yang sesuai dengan tujuan keuangan dan profil risiko Anda. Diversifikasi ke beberapa instrumen adalah strategi yang bijak.",
    },
  },
  {
    id: 3,
    title: "Investment Strategy",
    subtitle: "Strategi Investasi yang Efektif",
    content: {
      intro:
        "Strategi investasi yang baik adalah strategi yang mempertimbangkan tujuan finansial, jangka waktu, dan toleransi risiko Anda secara bersamaan. Tanpa strategi yang jelas, investasi bisa berakhir dengan kerugian yang tidak perlu.",
      sectionTitle: "Langkah membangun strategi investasi:",
      items: [
        "Tentukan tujuan investasi — Apakah untuk dana pensiun, beli rumah, atau pendidikan anak? Tujuan menentukan jangka waktu dan instrumen yang tepat.",
        "Kenali profil risiko diri sendiri — Apakah Anda konservatif, moderat, atau agresif? Ini menentukan komposisi portofolio Anda.",
        "Alokasi aset sesuai toleransi risiko — Misalnya 60% saham, 30% obligasi, 10% emas untuk profil moderat.",
        "Dollar Cost Averaging (DCA) — Investasi rutin dengan jumlah tetap setiap bulan tanpa memandang kondisi pasar.",
        "Review portofolio secara berkala — Minimal setiap 6 bulan sekali untuk memastikan alokasi aset masih sesuai tujuan.",
      ],
      closing:
        "Mulai dari jumlah kecil dan konsisten jauh lebih baik daripada menunggu 'waktu yang sempurna' yang mungkin tidak pernah datang.",
    },
  },
];

const ACCENT      = "#34D399";
const ACCENT_DARK = "#059669";

// Animated progress bar di top bar
function AnimatedTopBar({ percent }) {
  const [displayPct, setDisplayPct] = useState(0);
  const rafRef  = useRef(null);
  const prevPct = useRef(0);

  useEffect(() => {
    const from = prevPct.current;
    const to   = percent;
    prevPct.current = percent;
    let startTime = null;
    const duration = 700;

    const animate = (timestamp) => {
      if (!startTime) startTime = timestamp;
      const t     = Math.min((timestamp - startTime) / duration, 1);
      const eased = 1 - Math.pow(1 - t, 3);
      setDisplayPct(Math.round(from + (to - from) * eased));
      if (t < 1) rafRef.current = requestAnimationFrame(animate);
    };
    rafRef.current = requestAnimationFrame(animate);
    return () => { if (rafRef.current) cancelAnimationFrame(rafRef.current); };
  }, [percent]);

  return (
    <div style={{ flex: 1, display: "flex", alignItems: "center", gap: 12, maxWidth: 400, margin: "0 auto" }}>
      <div style={{ flex: 1, height: 6, background: "#E8ECF0", borderRadius: 99, overflow: "hidden" }}>
        <div style={{
          height: "100%", width: `${displayPct}%`,
          background: displayPct === 100 ? `linear-gradient(90deg, ${ACCENT}, ${ACCENT_DARK})` : ACCENT,
          transition: "none", borderRadius: 99,
        }} />
      </div>
      <span style={{ fontSize: 12, fontWeight: 700, color: displayPct === 100 ? ACCENT_DARK : "#6B7280", minWidth: 36, transition: "color 0.4s" }}>
        {displayPct}%
      </span>
    </div>
  );
}

export default function InvestmentModule({ onBack }) {
  const [currentSlide, setCurrentSlide]       = useState(0);
  const [completedSlides, setCompletedSlides] = useState([]);
  const [isLocked, setIsLocked]               = useState(false);
  const [loading, setLoading]                 = useState(false);
  const [showCelebration, setShowCelebration] = useState(false);
  const [userId, setUserId]                   = useState(null);

  useEffect(() => {
    const id = localStorage.getItem("user_id");
    if (id) setUserId(id);

    try {
      const saved = JSON.parse(localStorage.getItem(`modul_${MODUL_ID}`));
      if (saved) {
        setCompletedSlides(saved.completed || []);
        setCurrentSlide(saved.current || 0);
        if ((saved.completed || []).length === slides.length) setIsLocked(true);
      }
    } catch (e) {
      console.error("Gagal baca localStorage:", e);
    }
  }, []);

  const saveLocal = (completed, current) => {
    try {
      localStorage.setItem(`modul_${MODUL_ID}`, JSON.stringify({ completed, current }));
    } catch (e) {
      console.error("Gagal simpan localStorage:", e);
    }
  };

  const simpanSlide = async (slideId) => {
    if (!userId) return;
    try {
      await fetch(SLIDE_URL, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ user_id: parseInt(userId), modul_id: MODUL_ID, slide_id: slideId }),
      });
    } catch (e) { console.error("Gagal simpan slide:", e); }
  };

  const kirimSelesai = async () => {
    if (!userId) return;
    setLoading(true);
    try {
      const res    = await fetch(API_URL, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ user_id: parseInt(userId), modul_id: MODUL_ID }),
      });
      const result = await res.json();
      if (result.status === "success") {
        setShowCelebration(true);
        setTimeout(() => {
          setShowCelebration(false);
          setIsLocked(true);
        }, 3000);
      } else {
        alert("Gagal menyimpan progress: " + result.message);
      }
    } catch (e) {
      console.error(e);
      alert("Terjadi kesalahan koneksi. Pastikan XAMPP berjalan.");
    } finally {
      setLoading(false);
    }
  };

  const slide           = slides[currentSlide];
  const isCompleted     = completedSlides.includes(slide.id);
  const isFirst         = currentSlide === 0;
  const isLast          = currentSlide === slides.length - 1;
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
          <p style={{ fontSize: "13px", color: "#6B7280", marginBottom: "24px" }}>Anda telah menyelesaikan Dasar Investasi (100%). Modul ini terkunci karena sudah diselesaikan.</p>
          <div style={{ backgroundColor: "#D1FAE5", borderRadius: "8px", padding: "10px", marginBottom: "20px" }}>
            <span style={{ fontSize: "12px", color: "#059669", fontWeight: 600 }}>✓ Progress tersimpan</span>
          </div>
          <button
            onClick={onBack}
            style={{ width: "100%", padding: "12px", borderRadius: "99px", border: "none", backgroundColor: ACCENT, color: "#fff", fontWeight: "bold", fontSize: "14px", cursor: "pointer" }}
          >
            Kembali ke Modul
          </button>
        </div>
      </div>
    );
  }

  return (
    <div style={{ minHeight: "100vh", background: "#FBF9F9", color: "#1A1A2E", fontFamily: "sans-serif" }}>

      {/* 🎉 Celebration Overlay */}
      {showCelebration && (
        <div style={{ position: "fixed", inset: 0, backgroundColor: "rgba(0,0,0,0.72)", display: "flex", alignItems: "center", justifyContent: "center", zIndex: 9999, flexDirection: "column", gap: "16px" }}>
          <div style={{ fontSize: "80px", animation: "celebBounce 0.5s infinite alternate" }}>🎉</div>
          <h2 style={{ color: "#fff", fontSize: "28px", fontWeight: "bold", margin: 0 }}>Modul Selesai!</h2>
          <p style={{ color: ACCENT, fontSize: "16px", margin: 0, fontWeight: 600 }}>100% — Dasar Investasi Dikuasai</p>
          <p style={{ color: "#aaa", fontSize: "13px" }}>Menyimpan progress...</p>
          <style>{`@keyframes celebBounce { from { transform: scale(1) rotate(-5deg); } to { transform: scale(1.25) rotate(5deg); } }`}</style>
        </div>
      )}

      {/* Top Bar */}
      <div style={{ background: "#fff", borderBottom: "1px solid #E8ECF0", padding: "0 2rem", display: "flex", alignItems: "center", height: 60, position: "sticky", top: 0, zIndex: 100, gap: 16 }}>
        <button onClick={onBack} style={{ background: "none", border: "none", cursor: "pointer", color: "#6B7280", fontSize: 14, whiteSpace: "nowrap" }}>
          ← Kembali
        </button>
        <span style={{ fontWeight: 600, fontSize: 15, whiteSpace: "nowrap" }}>Dasar Investasi</span>
        <AnimatedTopBar percent={progressPercent} />
        <span style={{ fontSize: 12, color: "#6B7280", whiteSpace: "nowrap" }}>{completedSlides.length}/{slides.length}</span>
      </div>

      {/* Main Content */}
      <div style={{ maxWidth: 800, margin: "2rem auto", padding: "0 1rem" }}>
        <div style={{ background: "#fff", borderRadius: 12, padding: "2rem", border: "1px solid #E8ECF0" }}>
          <span style={{ color: "#9CA3AF", fontSize: 12, fontWeight: 600 }}>
            PELAJARAN {slide.id} DARI {slides.length}
          </span>
          <h1 style={{ fontSize: 24, margin: "8px 0 4px", fontWeight: 700 }}>{slide.title}</h1>
          <p style={{ color: "#6B7280", marginBottom: "1.5rem", marginTop: 0 }}>{slide.subtitle}</p>

          <div style={{ lineHeight: 1.8, fontSize: 15 }}>
            <p style={{ marginTop: 0 }}>{slide.content.intro}</p>
            <h4 style={{ margin: "1rem 0 0.5rem", color: ACCENT_DARK }}>{slide.content.sectionTitle}</h4>
            <ul style={{ paddingLeft: "1.2rem", marginBottom: "1rem" }}>
              {slide.content.items.map((item, i) => (
                <li key={i} style={{ marginBottom: 8 }}>{item}</li>
              ))}
            </ul>
            <p style={{ marginTop: "1rem", fontStyle: "italic", color: "#6B7280", borderLeft: `3px solid ${ACCENT}`, paddingLeft: "0.75rem" }}>
              {slide.content.closing}
            </p>
          </div>

          {/* Navigation */}
          <div style={{ marginTop: "2rem", display: "flex", justifyContent: "space-between", alignItems: "center", borderTop: "1px solid #eee", paddingTop: "1.5rem" }}>
            <button
              onClick={() => setCurrentSlide((prev) => prev - 1)}
              disabled={isFirst}
              style={{ padding: "8px 16px", borderRadius: 8, border: "1px solid #E8ECF0", background: "#fff", cursor: isFirst ? "default" : "pointer", opacity: isFirst ? 0.4 : 1 }}
            >
              Sebelumnya
            </button>

            <button
              onClick={handleNext}
              disabled={loading}
              style={{
                background: isCompleted ? "#E8ECF0" : ACCENT,
                color: isCompleted ? "#6B7280" : "#fff",
                padding: "10px 24px", borderRadius: "20px", border: "none",
                fontWeight: "bold", fontSize: 14,
                cursor: loading ? "not-allowed" : "pointer",
                opacity: loading ? 0.7 : 1, transition: "background 0.2s",
              }}
            >
              {loading ? "Menyimpan..." : isCompleted ? "✓ Selesai" : isLast ? "Selesaikan Modul" : "Tandai Selesai"}
            </button>

            <button
              onClick={() => setCurrentSlide((prev) => prev + 1)}
              disabled={isLast}
              style={{ padding: "8px 16px", borderRadius: 8, border: "1px solid #E8ECF0", background: "#fff", cursor: isLast ? "default" : "pointer", opacity: isLast ? 0.4 : 1 }}
            >
              Selanjutnya
            </button>
          </div>
        </div>

        {/* Slide Dots */}
        <div style={{ display: "flex", justifyContent: "center", gap: 8, marginTop: "1rem" }}>
          {slides.map((s, idx) => (
            <button
              key={s.id}
              onClick={() => setCurrentSlide(idx)}
              style={{
                width: currentSlide === idx ? 24 : 8, height: 8,
                borderRadius: 99, border: "none",
                background: completedSlides.includes(s.id) ? ACCENT_DARK : currentSlide === idx ? ACCENT : "#E8ECF0",
                cursor: "pointer", transition: "all 0.3s",
              }}
            />
          ))}
        </div>
      </div>
    </div>
  );
}