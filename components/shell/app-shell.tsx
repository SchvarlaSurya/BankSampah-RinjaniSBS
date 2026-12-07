import Link from "next/link";
import { Avatar } from "@/components/avatar";
import { Badge, type BadgeTone } from "@/components/ui/badge";
import { LogoSbs } from "@/components/shell/logo";
import { JudulBagian, NavBawah, NavSidebar, type ItemNav } from "@/components/shell/nav";

/**
 * Kerangka dashboard (admin & nasabah), presentasional saja:
 * - Desktop: sidebar kiri #1C211C (logo, menu, profil + aksi akun di bawah).
 * - Header atas minimal: judul bagian + badge role + aksi (ganti password, keluar).
 * - HP/tablet: bottom navigation; tidak ada scroll horizontal.
 * Form logout (server action) & tombol ganti password dikirim dari layout sebagai elemen.
 */
export function AppShell({
  menu,
  akar,
  nama,
  userId,
  fotoVersi,
  akunHref,
  peran,
  nadaPeran,
  aksiSidebar,
  aksiHeader,
  children,
}: {
  menu: ItemNav[];
  akar: string;
  nama: string;
  userId: string;
  fotoVersi: string | null;
  /** Halaman "Akun Saya" (foto profil, data akun, ganti password). */
  akunHref: string;
  peran: string;
  nadaPeran: BadgeTone;
  aksiSidebar: React.ReactNode;
  aksiHeader: React.ReactNode;
  children: React.ReactNode;
}) {
  return (
    <div className="flex min-h-screen bg-canvas">
      <aside className="sticky top-0 hidden h-screen w-56 shrink-0 flex-col bg-sidebar-bg px-3 py-4 lg:flex">
        <Link href={akar} className="mb-4 block rounded-control px-2 py-1" aria-label="SBS Rinjani, ke beranda">
          <LogoSbs varian="gelap" className="mx-auto w-24" priority />
        </Link>

        <NavSidebar items={menu} akar={akar} />

        <div className="mt-auto space-y-1 border-t border-white/10 pt-4">
          <Link
            href={akunHref}
            className="flex items-center gap-3 rounded-control px-3 py-2 transition-colors duration-150 hover:bg-sidebar-active/60"
          >
            <Avatar nama={nama} userId={userId} fotoVersi={fotoVersi} ukuran="sm" className="bg-sidebar-active text-white ring-white/10" />
            <div className="min-w-0">
              <p className="truncate text-sm font-medium text-white">{nama}</p>
              <p className="text-xs text-sidebar-text">{peran} · Akun Saya</p>
            </div>
          </Link>
          {aksiSidebar}
        </div>
      </aside>

      <div className="flex min-w-0 flex-1 flex-col">
        <header className="sticky top-0 z-30 border-b border-line bg-surface/95 backdrop-blur">
          <div className="mx-auto flex h-14 w-full max-w-6xl items-center gap-3 px-4 sm:px-6 lg:px-10">
            <Link href={akar} className="shrink-0 rounded-control bg-white lg:hidden" aria-label="SBS Rinjani, ke beranda">
              <LogoSbs className="w-16" />
            </Link>
            <div className="min-w-0 flex-1">
              <JudulBagian items={menu} akar={akar} />
            </div>
            <Badge tone={nadaPeran} className="hidden sm:inline-flex">
              {peran}
            </Badge>
            <Link
              href={akunHref}
              className="flex h-12 shrink-0 items-center gap-2 rounded-control px-1.5 text-sm font-medium text-ink hover:bg-surface-muted lg:hidden"
            >
              <Avatar nama={nama} userId={userId} fotoVersi={fotoVersi} ukuran="sm" />
              <span>Akun</span>
            </Link>
            <div className="flex items-center gap-1">{aksiHeader}</div>
          </div>
        </header>

        <main className="mx-auto w-full max-w-6xl flex-1 px-4 pt-6 pb-24 sm:px-6 lg:px-10 lg:pt-8 lg:pb-10">{children}</main>

        <footer className="hidden border-t border-line px-10 py-4 text-xs text-ink-muted lg:flex lg:items-center lg:justify-between">
          <span>Bank Sampah Unit SBS Rinjani &copy; {new Date().getFullYear()} · Layanan Warga RT 01–13</span>
          <a
            href="https://www.instagram.com/bsusbsrinjani/"
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-1.5 font-medium text-brand hover:text-brand-deep hover:underline"
          >
            <svg
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
              strokeLinecap="round"
              strokeLinejoin="round"
              className="size-3.5"
              aria-hidden="true"
            >
              <rect width="20" height="20" x="2" y="2" rx="5" ry="5" />
              <path d="M16 11.37A4 4 0 1 1 12.63 8 4 4 0 0 1 16 11.37z" />
              <line x1="17.5" x2="17.51" y1="6.5" y2="6.5" />
            </svg>
            <span>@bsusbsrinjani</span>
          </a>
        </footer>
      </div>

      <NavBawah items={menu} akar={akar} />
    </div>
  );
}
