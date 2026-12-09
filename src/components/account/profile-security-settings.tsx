"use client";

import { useRef, useState, type ChangeEvent, type FormEvent } from "react";
import { Camera, KeyRound, LoaderCircle, Trash2, Upload } from "lucide-react";
import { Avatar } from "@/components/ui";
import { changePassword, updateProfilePhoto } from "@/lib/auth";
import { toast } from "@/lib/toast";
import { useAuthSession } from "@/lib/use-auth-session";

function makeProfilePhoto(file: File) {
  return new Promise<string>((resolve, reject) => {
    const reader = new FileReader();
    reader.onerror = () => reject(new Error("Foto tidak bisa dibaca."));
    reader.onload = () => {
      const image = new Image();
      image.onerror = () => reject(new Error("File ini bukan gambar yang valid."));
      image.onload = () => {
        const maxSide = 512;
        const scale = Math.min(1, maxSide / Math.max(image.naturalWidth, image.naturalHeight));
        const canvas = document.createElement("canvas");
        canvas.width = Math.max(1, Math.round(image.naturalWidth * scale));
        canvas.height = Math.max(1, Math.round(image.naturalHeight * scale));
        const context = canvas.getContext("2d");
        if (!context) {
          reject(new Error("Foto tidak bisa diproses di perangkat ini."));
          return;
        }
        context.drawImage(image, 0, 0, canvas.width, canvas.height);
        resolve(canvas.toDataURL("image/jpeg", 0.84));
      };
      image.src = String(reader.result);
    };
    reader.readAsDataURL(file);
  });
}

export function ProfilePhotoEditor({
  name,
  compact = false,
}: {
  name?: string;
  compact?: boolean;
}) {
  const session = useAuthSession();
  const inputRef = useRef<HTMLInputElement>(null);
  const [saving, setSaving] = useState(false);
  const displayName = name ?? session?.name ?? "Akun";
  const avatarUrl = session?.avatarUrl;

  async function handleFileChange(event: ChangeEvent<HTMLInputElement>) {
    const file = event.target.files?.[0];
    event.target.value = "";
    if (!file) return;
    if (!file.type.startsWith("image/")) {
      toast("Pilih file gambar untuk foto profil.", { tone: "error" });
      return;
    }
    if (file.size > 10 * 1024 * 1024) {
      toast("Ukuran foto maksimal 10 MB.", { tone: "error" });
      return;
    }

    setSaving(true);
    try {
      const photo = await makeProfilePhoto(file);
      const result = updateProfilePhoto(photo);
      if (!result.ok) {
        toast(result.message, { tone: "error" });
        return;
      }
      toast("Foto profil berhasil diperbarui.", { tone: "success" });
    } catch (error) {
      toast(error instanceof Error ? error.message : "Foto gagal diperbarui.", { tone: "error" });
    } finally {
      setSaving(false);
    }
  }

  function removePhoto() {
    const result = updateProfilePhoto(null);
    if (!result.ok) {
      toast(result.message, { tone: "error" });
      return;
    }
    toast("Foto profil dihapus.", { tone: "success" });
  }

  return compact ? (
    <div className="relative w-fit">
      <Avatar name={displayName} src={avatarUrl} tone="#b4512f" size="xl" />
      <button
        type="button"
        onClick={() => inputRef.current?.click()}
        disabled={saving}
        aria-label="Ganti foto profil"
        className="absolute bottom-0 left-0 grid h-7 w-7 place-items-center rounded-full border-2 border-paper bg-ink text-paper transition hover:bg-clay disabled:opacity-60"
      >
        {saving ? <LoaderCircle size={12} className="animate-spin" /> : <Camera size={12} />}
      </button>
      <input ref={inputRef} type="file" accept="image/*" onChange={handleFileChange} className="sr-only" />
    </div>
  ) : (
    <section className="rounded-[24px] border border-line/70 bg-paper/65 p-5 sm:p-6">
      <div className="flex flex-wrap items-center gap-4">
        <Avatar name={displayName} src={avatarUrl} tone="#b4512f" size="xl" />
        <div className="min-w-0 flex-1">
          <p className="eyebrow">Foto profil</p>
          <h2 className="mt-1 text-[16px] font-bold tracking-[-0.03em]">Kenali akunmu.</h2>
          <p className="mt-1 text-[9.5px] leading-relaxed text-muted">JPG, PNG, atau format gambar lain. Foto akan diperkecil otomatis agar ringan.</p>
        </div>
        <div className="flex flex-wrap gap-2">
          <input ref={inputRef} type="file" accept="image/*" onChange={handleFileChange} className="sr-only" />
          <button type="button" onClick={() => inputRef.current?.click()} disabled={saving} className="btn btn-outline btn-sm h-9">
            {saving ? <LoaderCircle size={12} className="animate-spin" /> : <Upload size={12} />}
            {avatarUrl ? "Ganti foto" : "Unggah foto"}
          </button>
          {avatarUrl ? (
            <button type="button" onClick={removePhoto} disabled={saving} className="btn btn-outline btn-sm h-9 text-clay">
              <Trash2 size={12} /> Hapus foto
            </button>
          ) : null}
        </div>
      </div>
    </section>
  );
}

export function PasswordChangeForm() {
  const [currentPassword, setCurrentPassword] = useState("");
  const [nextPassword, setNextPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [saving, setSaving] = useState(false);

  function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (nextPassword !== confirmPassword) {
      toast("Konfirmasi kata sandi baru belum sama.", { tone: "error" });
      return;
    }
    setSaving(true);
    const result = changePassword(currentPassword, nextPassword);
    setSaving(false);
    if (!result.ok) {
      toast(result.message, { tone: "error" });
      return;
    }
    setCurrentPassword("");
    setNextPassword("");
    setConfirmPassword("");
    toast("Kata sandi berhasil diganti.", { tone: "success" });
  }

  return (
    <section className="rounded-[24px] border border-line/70 bg-paper/65 p-5 sm:p-6">
      <div className="flex items-center gap-2.5">
        <span className="grid h-8 w-8 place-items-center rounded-full bg-cream"><KeyRound size={14} className="text-muted" /></span>
        <div>
          <p className="eyebrow">Keamanan akun</p>
          <h2 className="mt-1 text-[16px] font-bold tracking-[-0.03em]">Ganti kata sandi.</h2>
        </div>
      </div>
      <form onSubmit={submit} className="mt-4 grid gap-3 sm:grid-cols-2">
        <div className="sm:col-span-2">
          <label htmlFor="current-password" className="label">Kata sandi saat ini</label>
          <input id="current-password" type="password" autoComplete="current-password" required value={currentPassword} onChange={(event) => setCurrentPassword(event.target.value)} className="field mt-1.5" />
        </div>
        <div>
          <label htmlFor="new-password" className="label">Kata sandi baru</label>
          <input id="new-password" type="password" autoComplete="new-password" minLength={8} required value={nextPassword} onChange={(event) => setNextPassword(event.target.value)} className="field mt-1.5" />
        </div>
        <div>
          <label htmlFor="confirm-password" className="label">Ulangi kata sandi baru</label>
          <input id="confirm-password" type="password" autoComplete="new-password" minLength={8} required value={confirmPassword} onChange={(event) => setConfirmPassword(event.target.value)} className="field mt-1.5" />
        </div>
        <p className="text-[8.5px] leading-relaxed text-muted sm:col-span-2">Gunakan minimal 8 karakter dan kata sandi yang berbeda dari sebelumnya.</p>
        <div className="sm:col-span-2">
          <button type="submit" disabled={saving} className="btn btn-ink btn-sm h-9 disabled:opacity-50">
            <KeyRound size={12} /> {saving ? "Menyimpan…" : "Simpan kata sandi baru"}
          </button>
        </div>
      </form>
    </section>
  );
}
