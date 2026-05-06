import React, { useState } from "react";
import { useNavigate } from "react-router-dom";
import { useUser } from "../../context/UserContext";

const EyeIcon = () => (
  <svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24"
    fill="none" stroke="#9CA3AF" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z"/>
    <circle cx="12" cy="12" r="3"/>
  </svg>
);

const EyeOffIcon = () => (
  <svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24"
    fill="none" stroke="#9CA3AF" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <path d="M17.94 17.94A10.07 10.07 0 0 1 12 20c-7 0-11-8-11-8a18.45 18.45 0 0 1 5.06-5.94"/>
    <path d="M9.9 4.24A9.12 9.12 0 0 1 12 4c7 0 11 8 11 8a18.5 18.5 0 0 1-2.16 3.19"/>
    <line x1="1" y1="1" x2="23" y2="23"/>
  </svg>
);

export default function Login() {
  const navigate = useNavigate();
  const { login } = useUser();

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [rememberMe, setRememberMe] = useState(false);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const handleSignIn = async () => {
    if (!email || !password) {
      setError("Email dan password harus diisi!");
      return;
    }

    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(email)) {
      setError("Format email tidak valid!");
      return;
    }

    setLoading(true);
    setError('');

    try {
      const res = await fetch("/api/finedu-api/login.php", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, password }),
      });

      const data = await res.json();

      if (data.status === "success") {
        const userId = data.user?.id ?? data.user?.user_id ?? data.id ?? null;

        if (!userId) {
          setError("User ID tidak ditemukan.");
          setLoading(false);
          return;
        }

        localStorage.setItem("token", data.token);
        localStorage.setItem("user", JSON.stringify(data.user));
        localStorage.setItem("user_id", userId);

        login(data.user.email, data.user.name, data.user);
        navigate('/dashboard');
      } else {
        setError(data.message || "Login gagal.");
      }
    } catch (err) {
      setError("Gagal terhubung ke server.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="flex min-h-screen">

      {/* KIRI */}
      <div className="flex flex-col justify-between p-10 flex-1 bg-green-400">
        <div className="flex items-center gap-2">
          {/* ✅ FIX LOGO */}
          <img src="/logo-finedu.jpeg"
            className="w-12 h-12 rounded-full"
            alt="Logo"/>
          <span className="text-2xl font-bold">
            <span className="text-blue-700">Fin</span>
            <span className="text-yellow-400">Edu</span>
          </span>
        </div>

        <div>
          <h2 className="text-white text-3xl font-bold mb-4">
            Selamat Datang<br/>Kembali!
          </h2>
          <p className="text-white italic">
            Lanjutkan perjalanan literasi keuangan digital anda bersama FinEdu
          </p>
        </div>
      </div>

      {/* KANAN */}
      <div className="flex flex-col justify-center bg-white p-10 w-[450px]">

        <div className="flex items-center gap-2 mb-6">
          {/* ✅ FIX LOGO */}
          <img src="/logo-finedu.jpeg"
            className="w-9 h-9 rounded-full"
            alt="Logo"/>
          <span className="font-bold">
            <span className="text-blue-700">Fin</span>
            <span className="text-yellow-400">Edu</span>
          </span>
        </div>

        <h1 className="text-2xl font-bold mb-2">Sign In</h1>
        <p className="text-gray-500 mb-6">
          Masuk ke akun anda untuk melanjutkan
        </p>

        {error && (
          <div className="text-red-500 mb-3">{error}</div>
        )}

        <input
          type="email"
          placeholder="Email"
          className="border p-3 mb-3 rounded"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
        />

        <div className="flex items-center border p-3 mb-3 rounded">
          <input
            type={showPassword ? "text" : "password"}
            placeholder="Password"
            className="flex-1 outline-none"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
          />
          <span onClick={() => setShowPassword(!showPassword)} className="cursor-pointer">
            {showPassword ? <EyeOffIcon /> : <EyeIcon />}
          </span>
        </div>

        <button
          onClick={handleSignIn}
          className="bg-green-400 text-white p-3 rounded font-bold">
          {loading ? "Loading..." : "Sign In"}
        </button>

        <p className="mt-4 text-sm">
          Belum punya akun?{" "}
          <span className="text-green-500 cursor-pointer"
            onClick={() => navigate('/register')}>
            Daftar
          </span>
        </p>
      </div>
    </div>
  );
}