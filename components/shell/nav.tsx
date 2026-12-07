"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { FileClock, FileSearch, LayoutDashboard, Search, Tag, Users } from "lucide-react";
import { LogoSbs } from "@/components/shell/logo";
import { cn } from "@/lib/utils";

/**
 * Navigasi shell (presentasional). Hanya membaca pathname untuk menandai menu aktif.
 * Ikon dipilih lewat kunci string karena komponen ikon tidak bisa dikirim dari Server Component.
 */
const IKON = {
  cari: Search,
  sampah: Tag,
  pengguna: Users,
  audit: FileSearch,
  harga: FileClock,
  dashboard: LayoutDashboard,
} as const;

/** label = teks menu desktop; labelPendek = teks bottom navigation (HP). */
export type ItemNav = { href: string; label: string; labelPendek: string; ikon: keyof typeof IKON };

function aktif(pathname: string, href: string, akar: string) {
  if (href === akar) {
    // Beranda juga aktif di halaman turunan nasabah/transaksi yang tidak punya menu sendiri.
    return pathname === akar || pathname.startsWith(`${akar}/nasabah/`) || pathname.startsWith(`${akar}/transaksi/`);
  }
  return pathname === href || pathname.startsWith(`${href}/`);
}

/** Sidebar gelap (desktop). */
export function NavSidebar({ items, akar }: { items: ItemNav[]; akar: string }) {
  const pathname = usePathname();
  return (
    <nav aria-label="Menu utama" className="space-y-1">
      {items.map(({ href, label, ikon }) => {
        const Ikon = IKON[ikon];
        const sedang = aktif(pathname, href, akar);
        return (
          <Link
            key={href}
            href={href}
            aria-current={sedang ? "page" : undefined}
            className={cn(
              "flex h-10 items-center gap-3 rounded-control px-3 text-sm font-medium transition-colors duration-150",
              sedang ? "bg-sidebar-active text-sidebar-text-active" : "text-sidebar-text hover:bg-sidebar-active/60 hover:text-sidebar-text-active",
            )}
          >
            <Ikon className={cn("size-4 shrink-0", sedang && "text-brand-bright")} strokeWidth={1.75} aria-hidden="true" />
            {label}
          </Link>
        );
      })}
    </nav>
  );
}

/** Floating pill bottom navigation (HP & tablet). Semua item muat tanpa scroll horizontal. */
export function NavBawah({ items, akar }: { items: ItemNav[]; akar: string }) {
  const pathname = usePathname();
  return (
    <nav
      aria-label="Menu utama"
      className="fixed inset-x-3 bottom-[calc(0.75rem+env(safe-area-inset-bottom))] z-40 mx-auto flex max-w-md items-center gap-1.5 rounded-full border border-line/90 bg-surface/95 p-1.5 shadow-lg backdrop-blur-md lg:hidden"
    >
      <Link
        href={akar}
        aria-label="SBS Rinjani, ke beranda"
        className="flex size-11 shrink-0 items-center justify-center rounded-full bg-brand-soft/60 p-1.5 ring-1 ring-line/60 transition-colors hover:bg-brand-soft"
      >
        <LogoSbs className="w-8" />
      </Link>

      <ul className="grid min-w-0 flex-1 gap-1" style={{ gridTemplateColumns: `repeat(${items.length}, minmax(0, 1fr))` }}>
        {items.map(({ href, labelPendek, ikon }) => {
          const Ikon = IKON[ikon];
          const sedang = aktif(pathname, href, akar);
          return (
            <li key={href}>
              <Link
                href={href}
                aria-current={sedang ? "page" : undefined}
                className={cn(
                  "relative flex h-11 flex-col items-center justify-center gap-0.5 rounded-full px-1 text-[0.6875rem] font-medium transition-colors duration-150",
                  sedang
                    ? "bg-[#174D2B] text-white shadow-xs"
                    : "text-ink-muted hover:bg-surface-muted/80 hover:text-ink",
                )}
              >
                <Ikon className="size-4 shrink-0" strokeWidth={sedang ? 2 : 1.75} aria-hidden="true" />
                <span className="max-w-full truncate leading-none">{labelPendek}</span>
                {sedang && (
                  <span
                    aria-hidden="true"
                    className="absolute bottom-1 h-1 w-1 rounded-full bg-[#F59E0B]"
                  />
                )}
              </Link>
            </li>
          );
        })}
      </ul>
    </nav>
  );
}

/** Judul bagian di header atas = label menu yang sedang aktif. */
export function JudulBagian({ items, akar }: { items: ItemNav[]; akar: string }) {
  const pathname = usePathname();
  const item = items.find(({ href }) => aktif(pathname, href, akar));
  const judul = pathname === `${akar}/akun` ? "Akun Saya" : (item?.label ?? items[0]?.label);
  return <h1 className="truncate text-base font-semibold text-ink">{judul}</h1>;
}
