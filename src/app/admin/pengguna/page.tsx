"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import {
  AlertTriangle,
  ArrowUpRight,
  BadgeCheck,
  Ban,
  Check,
  PauseCircle,
  RotateCcw,
  Search,
  ShieldCheck,
  UserRound,
  Users,
} from "lucide-react";
import { cn, formatDate, formatIDR } from "@/lib/format";
import { useAppStore } from "@/lib/store";
import { toast } from "@/lib/toast";
import { AdminPageHeader } from "@/components/admin/admin-shell";
import { Avatar, EmptyState } from "@/components/ui";
import type { AppUser } from "@/lib/types";

type Filter = "all" | "ACTIVE" | "SUSPENDED" | "BANNED";

const FILTERS: { id: Filter; label: string }[] = [
  { id: "all", label: "Semua" },
  { id: "ACTIVE", label: "Aktif" },
  { id: "SUSPENDED", label: "Ditangguhkan" },
  { id: "BANNED", label: "Diblokir" },
];

const STATUS_META: Record<AppUser["status"], { label: string; tone: string; dot: string }> = {
  ACTIVE: { label: "Aktif", tone: "bg-olive-soft text-olive", dot: "bg-olive" },
  SUSPENDED: { label: "Ditangguhkan", tone: "bg-butter text-[#8a6a24]", dot: "bg-[#b98527]" },
  BANNED: { label: "Diblokir", tone: "bg-clay-soft text-clay", dot: "bg-clay" },
};

export default function UsersPage() {
  const appUsers = useAppStore((s) => s.appUsers);
  const setUserStatus = useAppStore((s) => s.setUserStatus);
  const [filter, setFilter] = useState<Filter>("all");
  const [query, setQuery] = useState("");
  const [target, setTarget] = useState<{ user: AppUser; status: AppUser["status"] } | null>(null);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return appUsers.filter((user) => {
      if (filter !== "all" && user.status !== filter) return false;
      if (!q) return true;
      return user.name.toLowerCase().includes(q) || user.city.toLowerCase().includes(q) || user.id.toLowerCase().includes(q);
    });
  }, [appUsers, filter, query]);

  const active = appUsers.filter((u) => u.status === "ACTIVE");
  const suspended = appUsers.filter((u) => u.status === "SUSPENDED");
  const banned = appUsers.filter((u) => u.status === "BANNED");
  const withDisputes = appUsers.filter((u) => u.disputes > 0);

  function confirm() {
    if (!target) return;
    setUserStatus(target.user.id, target.status);
    toast(
      target.status === "BANNED" ? "Pengguna diblokir" : target.status === "SUSPENDED" ? "Pengguna ditangguhkan" : "Pengguna diaktifkan kembali",
      {
        description:
          target.status === "ACTIVE"
            ? "Akses transaksi dibuka kembali dan tercatat di audit log."
            : "Akses transaksi dibatasi. Pengguna akan menerima notifikasi.",
        tone: target.status === "ACTIVE" ? "success" : "info",
      },
    );
    setTarget(null);
  }

  return (
    <div className="space-y-4">
      <AdminPageHeader
        kicker="Kepercayaan · pengguna platform"
        title={
          <>
            Orang di balik
            <br />
            <span className="italic">setiap transaksi.</span>
          </>
        }
        description="Pantau riwayat transaksi, sengketa, dan status verifikasi. Tindakan pembatasan harus berdasarkan bukti."
        action={
          <span className="flex items-center gap-1.5 rounded-full border border-line bg-paper/60 px-3 py-2 text-[8.5px] font-medium text-muted">
            <ShieldCheck size={11} /> {withDisputes.length} pengguna dengan riwayat sengketa
          </span>
        }
      />

      <div className="grid grid-cols-2 gap-2.5 lg:grid-cols-4">
        {[
          { label: "Total pengguna", value: appUsers.length, note: "di demo ini", icon: Users, tone: "bg-cream text-muted" },
          { label: "Aktif", value: active.length, note: "bisa bertransaksi", icon: UserRound, tone: "bg-olive-soft text-olive" },
          { label: "Ditangguhkan", value: suspended.length, note: "akses dibatasi", icon: PauseCircle, tone: "bg-butter text-[#8a6a24]" },
          { label: "Diblokir", value: banned.length, note: "akun ditutup", icon: Ban, tone: "bg-clay-soft text-clay" },
        ].map((stat) => (
          <div key={stat.label} className="rounded-[18px] border border-line/70 bg-paper p-4">
            <div className="flex items-center justify-between">
              <span className={cn("grid h-7 w-7 place-items-center rounded-full", stat.tone)}><stat.icon size={12} /></span>
              <span className="text-[8px] text-muted">{stat.note}</span>
            </div>
            <p className="mt-3 text-[20px] font-bold tracking-[-0.04em]">{stat.value}</p>
            <p className="mt-0.5 text-[8.5px] text-muted">{stat.label}</p>
          </div>
        ))}
      </div>

      <div className="overflow-hidden rounded-[22px] border border-line/70 bg-paper">
        <div className="flex flex-col gap-3 border-b border-line/60 p-3.5 sm:flex-row sm:items-center sm:justify-between">
          <div className="no-scrollbar flex gap-1 overflow-x-auto">
            {FILTERS.map((item) => {
              const count = item.id === "all" ? appUsers.length : appUsers.filter((u) => u.status === item.id).length;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => setFilter(item.id)}
                  className={cn(
                    "flex shrink-0 items-center gap-1.5 rounded-full px-3 py-2 text-[9px] font-semibold transition",
                    filter === item.id ? "bg-ink text-paper" : "text-muted hover:bg-cream hover:text-ink",
                  )}
                >
                  {item.label}
                  <span className={cn("rounded-full px-1.5 text-[7.5px]", filter === item.id ? "bg-paper/15" : "bg-cream")}>{count}</span>
                </button>
              );
            })}
          </div>
          <label className="relative w-full sm:max-w-56">
            <Search size={12} className="absolute left-3 top-1/2 -translate-y-1/2 text-muted" />
            <input
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Cari nama, kota, atau ID…"
              className="field h-8 rounded-full pl-8 text-[9.5px]"
            />
          </label>
        </div>

        {filtered.length > 0 ? (
          <div className="overflow-x-auto">
            <table className="w-full min-w-[860px] text-left">
              <thead>
                <tr className="border-b border-line/60 bg-cream/30 text-[7.5px] uppercase tracking-[0.1em] text-muted">
                  <th className="px-4 py-2.5 font-bold">Pengguna</th>
                  <th className="px-4 py-2.5 font-bold">Bergabung</th>
                  <th className="px-4 py-2.5 text-right font-bold">Pesanan</th>
                  <th className="px-4 py-2.5 text-right font-bold">Sengketa</th>
                  <th className="px-4 py-2.5 text-right font-bold">Belanja</th>
                  <th className="px-4 py-2.5 font-bold">Status</th>
                  <th className="px-4 py-2.5 text-right font-bold">Tindakan</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-line/50">
                {filtered.map((user) => {
                  const meta = STATUS_META[user.status];
                  return (
                    <tr key={user.id} className="text-[8.5px] transition hover:bg-cream/25">
                      <td className="px-4 py-3">
                        <div className="flex items-center gap-2.5">
                          <Avatar name={user.name} tone={user.status === "BANNED" ? "#9a4a33" : "#5f6c51"} size="sm" />
                          <div className="min-w-0">
                            <p className="flex items-center gap-1.5 text-[9.5px] font-semibold">
                              {user.name}
                              {user.verified ? <span className="grid h-3 w-3 place-items-center rounded-full bg-olive text-paper"><Check size={7} strokeWidth={3} /></span> : null}
                            </p>
                            <p className="mt-0.5 text-[7.5px] text-muted">{user.city} · {user.id.toUpperCase()}</p>
                          </div>
                        </div>
                      </td>
                      <td className="whitespace-nowrap px-4 py-3 text-muted">{user.joinedAt}</td>
                      <td className="px-4 py-3 text-right font-medium">{user.orders}</td>
                      <td className="px-4 py-3 text-right">
                        {user.disputes > 0 ? (
                          <span className="inline-flex items-center gap-1 rounded-full bg-clay-soft px-1.5 py-0.5 text-[7px] font-bold text-clay">
                            <AlertTriangle size={8} /> {user.disputes}
                          </span>
                        ) : (
                          <span className="text-muted">0</span>
                        )}
                      </td>
                      <td className="whitespace-nowrap px-4 py-3 text-right font-semibold">{formatIDR(user.spent)}</td>
                      <td className="px-4 py-3">
                        <span className={cn("inline-flex items-center gap-1 rounded-full px-2 py-1 text-[7px] font-bold", meta.tone)}>
                          <span className={cn("h-1 w-1 rounded-full", meta.dot)} /> {meta.label}
                        </span>
                      </td>
                      <td className="px-4 py-3">
                        <div className="flex items-center justify-end gap-1.5">
                          {user.status !== "ACTIVE" ? (
                            <button
                              type="button"
                              onClick={() => setTarget({ user, status: "ACTIVE" })}
                              className="inline-flex items-center gap-1 rounded-full border border-line px-2 py-1 text-[7px] font-semibold text-muted transition hover:border-olive hover:text-olive"
                            >
                              <RotateCcw size={8} /> Aktifkan
                            </button>
                          ) : null}
                          {user.status !== "SUSPENDED" ? (
                            <button
                              type="button"
                              onClick={() => setTarget({ user, status: "SUSPENDED" })}
                              className="inline-flex items-center gap-1 rounded-full border border-line px-2 py-1 text-[7px] font-semibold text-muted transition hover:border-[#b98527] hover:text-[#8a6a24]"
                            >
                              <PauseCircle size={8} /> Tangguhkan
                            </button>
                          ) : null}
                          {user.status !== "BANNED" ? (
                            <button
                              type="button"
                              onClick={() => setTarget({ user, status: "BANNED" })}
                              className="inline-flex items-center gap-1 rounded-full border border-line px-2 py-1 text-[7px] font-semibold text-muted transition hover:border-clay hover:text-clay"
                            >
                              <Ban size={8} /> Blokir
                            </button>
                          ) : null}
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        ) : (
          <EmptyState className="m-4" icon={<Users size={20} />} title="Pengguna tidak ditemukan." description="Coba kata kunci lain atau ubah filter status." />
        )}

        <div className="flex flex-col justify-between gap-2 border-t border-line/60 bg-cream/25 px-4 py-3 text-[8px] text-muted sm:flex-row sm:items-center">
          <span className="flex items-center gap-1.5"><ShieldCheck size={10} /> Setiap perubahan status memerlukan alasan pada implementasi produksi.</span>
          <span>Menampilkan {filtered.length} pengguna</span>
        </div>
      </div>

      {target ? (
        <div className="fixed inset-0 z-[150] flex items-center justify-center bg-ink/45 p-4 backdrop-blur-[3px]" onClick={() => setTarget(null)} role="presentation">
          <div className="w-full max-w-md rounded-[24px] border border-line/70 bg-paper p-5 shadow-[0_30px_90px_-20px_rgba(20,18,14,0.5)]" onClick={(e) => e.stopPropagation()} role="dialog" aria-modal="true">
            <div className="flex items-start gap-3">
              <span className={cn(
                "grid h-9 w-9 shrink-0 place-items-center rounded-full",
                target.status === "BANNED" ? "bg-clay-soft text-clay" : target.status === "SUSPENDED" ? "bg-butter text-[#8a6a24]" : "bg-olive-soft text-olive",
              )}>
                {target.status === "BANNED" ? <Ban size={15} /> : target.status === "SUSPENDED" ? <PauseCircle size={15} /> : <RotateCcw size={15} />}
              </span>
              <div>
                <p className="text-[13px] font-bold">
                  {target.status === "BANNED" ? "Blokir pengguna ini?" : target.status === "SUSPENDED" ? "Tangguhkan pengguna ini?" : "Aktifkan kembali pengguna?"}
                </p>
                <p className="mt-1 text-[9px] leading-relaxed text-muted">
                  {target.status === "ACTIVE"
                    ? "Akses menjual dan bertransaksi akan dibuka kembali."
                    : "Tindakan langsung berlaku pada data demo dan tercatat di audit log."}
                </p>
              </div>
            </div>
            <div className="mt-3 flex items-center gap-3 rounded-xl bg-cream/60 p-3">
              <Avatar name={target.user.name} tone={target.status === "BANNED" ? "#9a4a33" : "#5f6c51"} size="sm" />
              <div className="min-w-0 flex-1">
                <p className="text-[10.5px] font-bold">{target.user.name}</p>
                <p className="mt-0.5 text-[8px] text-muted">{target.user.city} · bergabung {target.user.joinedAt}</p>
              </div>
              <span className="text-[8px] font-semibold">{STATUS_META[target.status].label}</span>
            </div>
            <div className="mt-4 flex justify-end gap-2">
              <button type="button" onClick={() => setTarget(null)} className="btn btn-outline btn-sm h-8">Batal</button>
              <button type="button" onClick={confirm} className={cn("btn btn-sm h-8", target.status === "BANNED" ? "btn-clay" : "btn-ink")}>
                Ya, lanjutkan
              </button>
            </div>
          </div>
        </div>
      ) : null}
    </div>
  );
}
