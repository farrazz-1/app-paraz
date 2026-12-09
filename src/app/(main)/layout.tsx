import { SiteHeader } from "@/components/site-header";
import { SiteFooter } from "@/components/site-footer";
import { MobileNav } from "@/components/mobile-nav";
import { AuthGate } from "@/components/auth/auth-gate";

export default function MainLayout({ children }: { children: React.ReactNode }) {
  return (
    <AuthGate>
      <div className="min-h-screen">
        <SiteHeader />
        <main>{children}</main>
        <SiteFooter />
        <MobileNav />
      </div>
    </AuthGate>
  );
}
