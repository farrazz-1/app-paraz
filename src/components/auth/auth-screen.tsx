"use client";

import { type FormEvent, useEffect, useState } from "react";
import Image from "next/image";
import { useRouter } from "next/navigation";
import {
  ArrowRight,
  Eye,
  EyeOff,
  LockKeyhole,
  Mail,
  Sparkles,
  UserRound,
} from "lucide-react";
import { LogoMark } from "@/components/logo";
import { categories } from "@/lib/data";
import { cn } from "@/lib/format";
import { useAppStore } from "@/lib/store";
import {
  DEMO_ADMIN_EMAIL,
  DEMO_ADMIN_PASSWORD,
  DEMO_EMAIL,
  DEMO_PASSWORD,
  DEMO_SELLER_EMAIL,
  DEMO_SELLER_PASSWORD,
  getSession,
  signIn,
  signUp,
} from "@/lib/auth";
import { AuthSplash } from "./auth-gate";

type Mode = "masuk" | "daftar";

export function AuthScreen() {
  const router = useRouter();
  const [checked, setChecked] = useState(false);
  const [mode, setMode] = useState<Mode>("masuk");
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    const session = getSession();
    if (session) {
      router.replace(session.role === "admin" ? "/admin" : "/");
      return;
    }
    setChecked(true);
  }, [router]);

  function switchMode(next: Mode) {
    setMode(next);
    setError("");
  }

  function fillDemo(nextEmail: string, nextPassword: string) {
    setMode("masuk");
    setEmail(nextEmail);
    setPassword(nextPassword);
    setError("");
  }

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const result = mode === "masuk" ? signIn(email, password) : signUp(name, email, password);
    if (!result.ok) {
      setError(result.message);
      return;
    }
    useAppStore.setState((state) => ({
      user: { ...state.user, name: result.session.name, email: result.session.email },
    }));
    router.replace(result.session.role === "admin" ? "/admin" : "/");
  }

  if (!checked) return <AuthSplash />;

  return (
    <div className="min-h-dvh bg-bone">
      <header className="container-x flex h-[68px] items-center">
        <Brand />
      </header>

      <main className="container-x pb-12 pt-6 sm:pt-10">
        <div className="grid gap-10 lg:grid-cols-[1.02fr_0.98fr] lg:items-center lg:gap-16">
          {/* Hero editorial, mengikuti beranda */}
          <section>
            <div className="no-scrollbar hidden gap-3 overflow-x-auto pb-1 sm:flex">
              {categories.slice(0, 4).map((category) => (
                <div key={category.id} className="w-[104px] shrink-0">
                  <div className="arch-sm relative aspect-[3/4] overflow-hidden bg-sand">
                    <Image
                      src={category.image}
                      alt={category.name}
                      fill
                      sizes="104px"
                      className="object-cover"
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-ink/55 via-transparent to-transparent" />
                    <span className="absolute inset-x-2 bottom-2 rounded-full bg-paper/90 px-2 py-1 text-center text-[8.5px] font-semibold text-ink backdrop-blur-md">
                      {category.name}
                    </span>
                  </div>
                </div>
              ))}
              <div className="flex w-[132px] shrink-0 flex-col justify-end rounded-[24px] border border-dashed border-line/80 p-3 text-[8.5px] leading-relaxed text-muted">
                Semua barang diperiksa, semua minus ditulis jujur.
              </div>
            </div>
          </section>

          {/* Kartu masuk / daftar */}
          <section className="mx-auto w-full max-w-[440px]">
            <div className="rounded-[30px] border border-line/70 bg-paper p-5 shadow-soft sm:p-7">
              <p className="eyebrow">Masuk atau daftar</p>
              <h2 className="display mt-2 text-[36px] leading-[1.02] sm:text-[40px]">
                {mode === "masuk" ? (
                  <>
                    Masuk dulu,
                    <br />
                    <em className="text-clay">yuk.</em>
                  </>
                ) : (
                  <>
                    Mulai babak
                    <br />
                    <em className="text-clay">baru.</em>
                  </>
                )}
              </h2>
              <p className="mt-2.5 text-[11px] leading-relaxed text-muted">
                {mode === "masuk"
                  ? "Lanjutkan belanja, nego, dan jual barang preloved-mu."
                  : "Satu akun untuk beli, jual, dan kirim. Gratis, tanpa biaya pendaftaran."}
              </p>

              <div
                className="mt-5 flex items-center rounded-full border border-line/60 bg-cream/70 p-1"
                role="tablist"
                aria-label="Pilih masuk atau daftar"
              >
                {(["masuk", "daftar"] as const).map((item) => (
                  <button
                    key={item}
                    type="button"
                    role="tab"
                    aria-selected={mode === item}
                    onClick={() => switchMode(item)}
                    className={cn(
                      "h-9 flex-1 rounded-full text-[11px] font-bold transition",
                      mode === item ? "bg-ink text-paper shadow-soft" : "text-muted hover:text-ink",
                    )}
                  >
                    {item === "masuk" ? "Masuk" : "Daftar"}
                  </button>
                ))}
              </div>

              <form className="mt-5 space-y-3.5" onSubmit={handleSubmit} noValidate>
                {mode === "daftar" ? (
                  <div>
                    <label htmlFor="auth-name" className="label">
                      Nama
                    </label>
                    <div className="relative">
                      <UserRound size={15} className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-muted" />
                      <input
                        id="auth-name"
                        type="text"
                        value={name}
                        onChange={(event) => setName(event.target.value)}
                        className="field field-icon-left"
                        placeholder="Nama lengkap"
                        autoComplete="name"
                        spellCheck={false}
                      />
                    </div>
                  </div>
                ) : null}

                <div>
                  <label htmlFor="auth-email" className="label">
                    Email
                  </label>
                  <div className="relative">
                    <Mail size={15} className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-muted" />
                    <input
                      id="auth-email"
                      type="email"
                      inputMode="email"
                      value={email}
                      onChange={(event) => setEmail(event.target.value)}
                      className="field field-icon-left"
                      placeholder="kamu@email.com"
                      autoComplete="email"
                      spellCheck={false}
                    />
                  </div>
                </div>

                <div>
                  <label htmlFor="auth-password" className="label">
                    Kata sandi
                  </label>
                  <div className="relative">
                    <LockKeyhole size={15} className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-muted" />
                    <input
                      id="auth-password"
                      type={showPassword ? "text" : "password"}
                      value={password}
                      onChange={(event) => setPassword(event.target.value)}
                      className="field field-icon-left field-icon-right"
                      placeholder={mode === "masuk" ? "Kata sandi akunmu" : "Minimal 6 karakter"}
                      autoComplete={mode === "masuk" ? "current-password" : "new-password"}
                    />
                    <button
                      type="button"
                      onClick={() => setShowPassword((current) => !current)}
                      className="absolute right-1 top-1/2 grid h-9 w-9 -translate-y-1/2 place-items-center rounded-full text-muted transition hover:bg-cream hover:text-ink"
                      aria-label={showPassword ? "Sembunyikan kata sandi" : "Tampilkan kata sandi"}
                    >
                      {showPassword ? <EyeOff size={15} /> : <Eye size={15} />}
                    </button>
                  </div>
                </div>

                {error ? (
                  <p
                    role="alert"
                    className="rounded-xl border border-clay/25 bg-clay-soft/60 px-3.5 py-2.5 text-[10.5px] font-medium leading-relaxed text-clay"
                  >
                    {error}
                  </p>
                ) : null}

                <button type="submit" className="btn btn-ink btn-lg w-full">
                  {mode === "masuk" ? "Masuk ke Sirkula" : "Buat akun & masuk"}
                  <ArrowRight size={15} />
                </button>
              </form>

              {mode === "masuk" ? (
                <div className="mt-4 space-y-3 rounded-2xl border border-dashed border-line bg-cream/45 p-3.5">
                  <p className="flex items-center gap-1.5 text-[9px] font-bold uppercase tracking-[0.12em] text-muted">
                    <Sparkles size={11} /> Akun demo
                  </p>
                  {[
                    { label: "Pembeli", email: DEMO_EMAIL, password: DEMO_PASSWORD },
                    { label: "Penjual", email: DEMO_SELLER_EMAIL, password: DEMO_SELLER_PASSWORD },
                    { label: "Pengelola (APK Ops)", email: DEMO_ADMIN_EMAIL, password: DEMO_ADMIN_PASSWORD },
                  ].map((account) => (
                    <div key={account.email} className="flex items-center justify-between gap-3">
                      <div>
                        <p className="text-[8.5px] font-bold uppercase tracking-[0.1em] text-muted">
                          {account.label}
                        </p>
                        <p className="mt-0.5 font-mono text-[10px] text-ink">{account.email}</p>
                        <p className="font-mono text-[10px] text-muted">{account.password}</p>
                      </div>
                      <button
                        type="button"
                        onClick={() => fillDemo(account.email, account.password)}
                        className="btn btn-outline btn-sm h-8 shrink-0 text-[9px]"
                      >
                        Isi otomatis
                      </button>
                    </div>
                  ))}
                </div>
              ) : null}
            </div>

            <p className="mt-4 px-3 text-center text-[9px] leading-relaxed text-muted">
              Ini demo. Akun dan sesi disimpan lokal di perangkat ini, bukan di server.
            </p>
          </section>
        </div>
      </main>
    </div>
  );
}

function Brand() {
  return (
    <div className="flex items-center gap-2.5">
      <LogoMark className="h-10 w-10" />
      <span className="text-[22px] font-extrabold leading-none tracking-[-0.055em] text-ink">
        sirkula<span className="text-clay">.</span>
      </span>
    </div>
  );
}
