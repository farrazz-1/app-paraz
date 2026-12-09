"use client";

import { useMemo, useState } from "react";
import { BadgeCheck, Clock3, Lock, ShieldCheck, Store, X } from "lucide-react";
import { getSession } from "@/lib/auth";
import { relativeTime } from "@/lib/format";
import { useAppStore } from "@/lib/store";
import { toast } from "@/lib/toast";
import type { ReactNode } from "react";

export function SellerGate({ children }: { children: ReactNode }) {
  const session = useMemo(() => getSession(), []);
  const applications = useAppStore((s) => s.sellerApplications);
  const applyForSeller = useAppStore((s) => s.applyForSeller);
  const user = useAppStore((s) => s.user);

  const latest = useMemo(
    () =>
      applications
        .filter((a) => a.email === session?.email)
        .sort((a, b) => new Date(b.submittedAt).getTime() - new Date(a.submittedAt).getTime())[0],
    [applications, session?.email],
  );

  const [name, setName] = useState(session?.name ?? "");
  const [city, setCity] = useState(user.city);
  const [note, setNote] = useState("");
  const [formOpen, setFormOpen] = useState(false);

  if (latest?.status === "APPROVED") return <>{children}</>;

  function submit() {
    applyForSeller({ name, city, note });
    toast("Pengajuan izin berjualan dikirim", {
      description: "Pengelola akan meninjau dari konsol staf.",
      tone: "success",
    });
    setFormOpen(false);
    setNote("");
  }

  const showForm = !latest || latest.status === "REJECTED" ? formOpen || !latest : false;

  return (
    <div className="container-x pb-24 pt-6 sm:pt-10">
      <section className="mx-auto max-w-2xl overflow-hidden rounded-[28px] border border-line/70 bg-paper shadow-soft">
        <div className="border-b border-line/60 bg-ink px-6 py-7 text-paper sm:px-8">
          <p className="flex items-center gap-2 text-[9px] font-bold uppercase tracking-[0.18em] text-paper/45">
            <Store size={12} className="text-butter" /> Ruang penjual
          </p>
          <h1 className="display mt-3 text-[38px] leading-[0.98] sm:text-[46px]">
            Izin dulu,
            <br />
            <span className="italic text-butter">baru berjualan.</span>
          </h1>
          <p className="mt-3 max-w-md text-[11.5px] leading-relaxed text-paper/55">
            Setiap penjual ditinjau pengelola sebelum bisa memasang listing. Ini menjaga pembeli
            tetap aman dan barang yang tayang sudah terkurasi.
          </p>
        </div>

        <div className="px-6 py-6 sm:px-8">
          {/* Alur */}
          <div className="grid grid-cols-3 gap-2">
            {[
              { label: "Ajukan izin", active: !latest, done: Boolean(latest) },
              {
                label: "Ditinjau pengelola",
                active: latest?.status === "PENDING",
                done: latest?.status === "REJECTED",
              },
              {
                label: "Bisa berjualan",
                active: false,
                done: false,
              },
            ].map((step, index) => (
              <div
                key={step.label}
                className={`rounded-2xl border px-3 py-3 ${
                  step.active
                    ? "border-ink bg-cream/70"
                    : step.done
                      ? "border-olive/30 bg-olive-soft/45"
                      : "border-line/60 bg-paper"
                }`}
              >
                <span className="font-mono text-[8px] text-muted">0{index + 1}</span>
                <p className="mt-1 text-[9px] font-semibold leading-snug">{step.label}</p>
              </div>
            ))}
          </div>

          {/* Status terakhir */}
          {latest ? (
            <div className="mt-5 rounded-2xl border border-line/60 bg-cream/30 p-4">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <p className="flex items-center gap-1.5 text-[10px] font-bold">
                  {latest.status === "PENDING" ? (
                    <>
                      <Clock3 size={12} className="text-[#8a6a24]" /> Menunggu persetujuan pengelola
                    </>
                  ) : latest.status === "REJECTED" ? (
                    <>
                      <X size={12} className="text-clay" /> Pengajuan ditolak
                    </>
                  ) : (
                    <>
                      <BadgeCheck size={12} className="text-olive" /> Disetujui
                    </>
                  )}
                </p>
                <span className="text-[8px] text-muted">Diajukan {relativeTime(latest.submittedAt)}</span>
              </div>
              {latest.note ? (
                <p className="mt-2 text-[9.5px] leading-relaxed text-muted">“{latest.note}”</p>
              ) : null}
              {latest.decisionNote ? (
                <div
                  className={`mt-2.5 rounded-xl px-3 py-2 text-[9px] leading-relaxed ${
                    latest.status === "REJECTED" ? "bg-clay-soft/50 text-clay" : "bg-olive-soft/50 text-olive"
                  }`}
                >
                  <b>Catatan pengelola:</b> {latest.decisionNote}
                </div>
              ) : null}
              {latest.status === "PENDING" ? (
                <p className="mt-2.5 flex items-start gap-1.5 text-[8.5px] leading-relaxed text-muted">
                  <ShieldCheck size={10} className="mt-0.5 shrink-0" />
                  Pengelola meninjau dari konsol staf (APK Ops). Kamu akan melihat statusnya berubah
                  di sini begitu diputuskan.
                </p>
              ) : null}
              {latest.status === "REJECTED" && !formOpen ? (
                <button
                  type="button"
                  onClick={() => setFormOpen(true)}
                  className="btn btn-outline btn-sm mt-3 h-8"
                >
                  Ajukan ulang
                </button>
              ) : null}
            </div>
          ) : null}

          {/* Form pengajuan */}
          {showForm ? (
            <div className="mt-5 space-y-3">
              <div>
                <label htmlFor="seller-name" className="label">
                  Nama penjual
                </label>
                <input
                  id="seller-name"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  className="field"
                  placeholder="Nama yang tampil di toko"
                />
              </div>
              <div>
                <label htmlFor="seller-city" className="label">
                  Kota
                </label>
                <input
                  id="seller-city"
                  value={city}
                  onChange={(e) => setCity(e.target.value)}
                  className="field"
                  placeholder="Kota asal barang"
                />
              </div>
              <div>
                <label htmlFor="seller-note" className="label">
                  Barang yang ingin dijual
                </label>
                <textarea
                  id="seller-note"
                  value={note}
                  onChange={(e) => setNote(e.target.value)}
                  className="field-area min-h-[84px]"
                  placeholder="Contoh: koleksi kamera dan audio yang sudah tidak terpakai, kondisi terawat."
                />
              </div>
              <button type="button" onClick={submit} className="btn btn-ink btn-lg w-full">
                <Lock size={14} /> Ajukan izin berjualan
              </button>
              <p className="text-center text-[8px] leading-relaxed text-muted">
                Pengajuan disimpan di perangkat ini dan ditinjau oleh akun pengelola.
              </p>
            </div>
          ) : null}

        </div>
      </section>
    </div>
  );
}
