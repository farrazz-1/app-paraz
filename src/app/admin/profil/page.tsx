import type { Metadata } from "next";
import { PasswordChangeForm, ProfilePhotoEditor } from "@/components/account/profile-security-settings";
import { AdminPageHeader } from "@/components/admin/admin-shell";
import { AdminLogoutButton } from "@/components/admin/admin-logout-button";

export const metadata: Metadata = {
  title: "Profil & keamanan",
};

export default function AdminProfilePage() {
  return (
    <div className="space-y-4">
      <AdminPageHeader
        kicker="Akun staf"
        title={<>Profil dan <span className="italic">keamanan.</span></>}
        description="Perbarui foto profil dan kata sandi akun pengelola yang sedang masuk."
      />
      <div className="grid gap-4 xl:grid-cols-2">
        <ProfilePhotoEditor />
        <PasswordChangeForm />
      </div>
      <section className="flex flex-wrap items-center justify-between gap-3 rounded-[24px] border border-line/70 bg-paper/55 p-5 sm:px-6">
        <div>
          <p className="text-[11px] font-bold">Sesi admin</p>
          <p className="mt-1 text-[9.5px] text-muted">Keluar dari akun pengelola di perangkat ini.</p>
        </div>
        <AdminLogoutButton className="btn btn-outline btn-sm h-9 text-clay" />
      </section>
    </div>
  );
}
