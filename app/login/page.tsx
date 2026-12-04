"use client";

import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import { actions } from "@/lib/api/actions";
import { ROUTES, ERROR_MESSAGES } from "@/contract";
import { Lock, User, ArrowRight, Loader2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Field, inputClass } from "@/components/ui/field";
import { Alert } from "@/components/ui/feedback";
import { LogoSbs } from "@/components/shell/logo";

export default function LoginPage() {
  const router = useRouter();
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [fieldErrors, setFieldErrors] = useState<Record<string, string[]>>({});
  const [retryCountdown, setRetryCountdown] = useState<number>(0);

  useEffect(() => {
    if (retryCountdown <= 0) return;
    const timer = setInterval(() => {
      setRetryCountdown((prev) => (prev > 1 ? prev - 1 : 0));
    }, 1000);
    return () => clearInterval(timer);
  }, [retryCountdown]);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (retryCountdown > 0 || loading) return;

    setLoading(true);
    setErrorMessage(null);
    setFieldErrors({});

    try {
      const res = await actions.login({ username, password });
      if (!res.ok) {
        if (res.code === "TERLALU_BANYAK_PERCOBAAN" && res.retryAfterDetik) {
          setRetryCountdown(res.retryAfterDetik);
        }
        if (res.fieldErrors) {
          setFieldErrors(res.fieldErrors);
        }
        setErrorMessage(res.message || ERROR_MESSAGES[res.code]);
      } else {
        const sesi = res.data;
        if (sesi.mustChangePassword) {
          router.push(ROUTES.gantiPassword);
        } else {
          router.push(ROUTES.home[sesi.role]);
        }
      }
    } catch {
      setErrorMessage(ERROR_MESSAGES.SERVER_ERROR);
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="flex min-h-screen flex-col bg-canvas lg:flex-row">
      {/* Blok merek (publik, ekspresif): latar foto Gunung Rinjani dengan overlay hijau tua elegan */}
      <section className="relative overflow-hidden bg-brand-deep text-white lg:flex lg:w-[46%] lg:flex-col lg:justify-between">
        {/* Background Foto Gunung Rinjani dengan overlay lembut & tidak mencolok */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 bg-cover bg-center bg-no-repeat opacity-20 mix-blend-luminosity scale-105"
          style={{ backgroundImage: "url('/rinjani-bg.webp')" }}
        />
        {/* Gradien pelapis agar kontras teks tetap optimal dan nyaman dipandang */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 bg-gradient-to-b from-brand-deep/95 via-brand-deep/85 to-brand-deep"
        />

        <div className="relative z-10 px-6 pt-8 pb-14 sm:px-10 sm:pt-12 sm:pb-20 lg:px-14 lg:pt-14">
          <div className="flex items-center gap-4 sm:gap-5">
            <div className="shrink-0">
              <LogoSbs varian="badge" className="w-20 sm:w-24 lg:w-28 shadow-md" priority />
            </div>
            <div>
              <p className="text-xs font-semibold tracking-[0.2em] text-white/80 uppercase">Bank Sampah Unit</p>
              <p className="font-display text-2xl leading-none font-bold tracking-wide uppercase sm:text-3xl lg:text-4xl text-white">
                SBS Rinjani
              </p>
            </div>
          </div>

          <h1 className="mt-8 max-w-md font-display text-4xl leading-[1] font-extrabold tracking-tight uppercase sm:mt-12 sm:text-5xl lg:mt-20 lg:text-6xl drop-shadow-xs">
            Sampah terpilah, <br className="hidden sm:inline" />
            <span className="text-accent-warm">saldo tercatat.</span>
          </h1>
          <p className="mt-4 max-w-sm text-sm leading-relaxed text-white/85 sm:mt-5 sm:text-base">
            Setiap setoran ditimbang, difoto, dan dicatat. Nasabah bisa melihat saldo dan riwayatnya kapan saja.
          </p>
        </div>

        {/* Motif atap/gunung dari logo sebagai pemisah bagian. */}
        <svg
          aria-hidden="true"
          viewBox="0 0 600 120"
          preserveAspectRatio="none"
          className="absolute inset-x-0 bottom-0 h-16 w-full text-canvas lg:hidden"
        >
          <path d="M0 120 L0 92 L230 18 L262 44 L330 0 L600 92 L600 120 Z" fill="currentColor" />
        </svg>
        <svg
          aria-hidden="true"
          viewBox="0 0 600 220"
          className="hidden w-full text-white/10 lg:block"
        >
          <path d="M0 220 L230 70 L262 104 L330 30 L600 220 Z" fill="currentColor" />
          <path d="M0 220 L230 70 L262 104 L330 30 L600 220" fill="none" stroke="currentColor" strokeWidth="2" />
        </svg>
      </section>

      {/* Form masuk */}
      <section className="flex flex-1 items-start justify-center px-4 pb-12 sm:px-6 lg:items-center lg:py-12">
        <div className="-mt-6 w-full max-w-md rounded-2xl border border-line bg-surface p-6 shadow-sm sm:p-8 lg:mt-0">
          <div className="mb-6 space-y-1.5">
            <h2 className="text-2xl font-bold tracking-tight text-ink">Masuk ke akun</h2>
            <p className="text-sm text-ink-muted">Gunakan ID / Username dan password yang diberikan petugas bank sampah.</p>
          </div>

          {errorMessage && (
            <Alert tone="danger" className="mb-5">
              <p className="font-medium">{errorMessage}</p>
              {retryCountdown > 0 && (
                <p className="mt-1">
                  Coba lagi dalam <span className="font-semibold tabular-nums">{retryCountdown}</span> detik.
                </p>
              )}
            </Alert>
          )}

          <form onSubmit={handleSubmit} className="space-y-4">
            <Field label="ID / Username" htmlFor="login-username" error={fieldErrors.username?.join(", ")}>
              <div className="relative">
                <User className="pointer-events-none absolute top-1/2 left-3.5 size-4 -translate-y-1/2 text-ink-subtle" aria-hidden="true" />
                <input
                  id="login-username"
                  type="text"
                  required
                  autoComplete="username"
                  autoCapitalize="none"
                  disabled={loading || retryCountdown > 0}
                  value={username}
                  onChange={(e) => setUsername(e.target.value)}
                  placeholder="Masukkan ID atau username"
                  aria-invalid={fieldErrors.username ? true : undefined}
                  className={`${inputClass} pl-10 h-11`}
                />
              </div>
            </Field>

            <Field label="Password" htmlFor="login-password" error={fieldErrors.password?.join(", ")}>
              <div className="relative">
                <Lock className="pointer-events-none absolute top-1/2 left-3.5 size-4 -translate-y-1/2 text-ink-subtle" aria-hidden="true" />
                <input
                  id="login-password"
                  type="password"
                  required
                  autoComplete="current-password"
                  disabled={loading || retryCountdown > 0}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="Masukkan password"
                  aria-invalid={fieldErrors.password ? true : undefined}
                  className={`${inputClass} pl-10 h-11`}
                />
              </div>
            </Field>

            <div className="pt-2">
              <Button type="submit" variant="accent" size="lg" disabled={loading || retryCountdown > 0} className="w-full h-11 font-medium shadow-xs">
                {loading ? (
                  <>
                    <Loader2 className="animate-spin" />
                    <span>Memproses…</span>
                  </>
                ) : retryCountdown > 0 ? (
                  <span className="tabular-nums">Tunggu {retryCountdown} detik</span>
                ) : (
                  <>
                    <span>Masuk ke Akun</span>
                    <ArrowRight className="size-4" />
                  </>
                )}
              </Button>
            </div>
          </form>

          <p className="mt-6 border-t border-line pt-4 text-xs leading-relaxed text-ink-muted">
            Lupa password? Hubungi petugas atau pengurus bank sampah untuk mendapatkan password sementara akun Anda.
          </p>
        </div>
      </section>
    </div>
  );
}
