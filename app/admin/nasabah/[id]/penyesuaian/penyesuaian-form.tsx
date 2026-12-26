"use client";

import { useRef, useState } from "react";
import Link from "next/link";
import { actions } from "@/lib/api/actions";
import { ERROR_MESSAGES, LIMIT, formatRupiah, type NasabahRingkas } from "@/contract";
import { ArrowLeft, Loader2, Wallet } from "lucide-react";
import { Button, buttonClass } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Field, Input, Textarea } from "@/components/ui/field";
import { Alert } from "@/components/ui/feedback";
import { PageHeader } from "@/components/ui/page";
import { HasilTransaksi } from "@/components/hasil-transaksi";

function parseSaldoBaru(raw: string): number | null {
  const bersih = raw.trim().replace(/[\s.]/g, "");
  if (!/^\d+$/.test(bersih)) return null;
  const nilai = Number(bersih);
  if (!Number.isSafeInteger(nilai) || nilai < 0) return null;
  return nilai;
}

/**
 * Penyesuaian saldo (admin & super_admin): petugas cukup memasukkan saldo baru yang diinginkan,
 * lalu sistem menghitung selisihnya dan mencatatnya sebagai transaksi baru bertipe "penyesuaian".
 */
export function PenyesuaianForm({ customerId, nasabah }: { customerId: string; nasabah: NasabahRingkas }) {
  // UUID idempotensi dibuat sekali per form terbuka, dipakai ulang saat "coba lagi".
  const clientRequestIdRef = useRef<string>(crypto.randomUUID());

  const [saldoBaruInput, setSaldoBaruInput] = useState("");
  const [alasan, setAlasan] = useState("");
  const [loading, setLoading] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [fieldErrors, setFieldErrors] = useState<Record<string, string[]>>({});
  const [hasil, setHasil] = useState<{ saldoBaru: number; duplikat: boolean; jumlah: number } | null>(null);

  const saldoBaru = parseSaldoBaru(saldoBaruInput);
  const selisih = saldoBaru !== null ? saldoBaru - nasabah.saldo : 0;

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (loading) return;
    setErrorMessage(null);
    setFieldErrors({});

    if (saldoBaru === null) {
      setErrorMessage("Masukkan nominal saldo baru yang valid (bilangan bulat minimal Rp0).");
      return;
    }
    if (selisih === 0) {
      setErrorMessage("Saldo baru sama dengan saldo saat ini. Tidak ada perubahan yang perlu disimpan.");
      return;
    }
    if (Math.abs(selisih) > LIMIT.MAKS_TARIK_RUPIAH) {
      setErrorMessage(`Selisih penyesuaian maksimal ${formatRupiah(LIMIT.MAKS_TARIK_RUPIAH)}.`);
      return;
    }

    setLoading(true);
    try {
      const res = await actions.sesuaikanSaldo({
        customerId,
        jumlah: selisih,
        alasan,
        clientRequestId: clientRequestIdRef.current,
      });
      if (!res.ok) {
        if (res.fieldErrors) setFieldErrors(res.fieldErrors);
        const pesanField = res.fieldErrors ? Object.values(res.fieldErrors).flat()[0] : undefined;
        setErrorMessage(pesanField || res.message);
      } else {
        setHasil({ saldoBaru: res.data.saldoBaru, duplikat: res.data.duplikat, jumlah: res.data.transaksi.jumlah });
      }
    } catch {
      setErrorMessage(ERROR_MESSAGES.SERVER_ERROR);
    } finally {
      setLoading(false);
    }
  }

  if (hasil) {
    return (
      <HasilTransaksi
        judul="Penyesuaian saldo tercatat"
        keterangan={
          <>
            {hasil.jumlah >= 0 ? "Penambahan" : "Pengurangan"}{" "}
            <span className="font-medium text-ink tabular-nums">{formatRupiah(Math.abs(hasil.jumlah))}</span> untuk{" "}
            <span className="font-medium text-ink">{nasabah.nama}</span>.
          </>
        }
        saldoBaru={hasil.saldoBaru}
        duplikat={hasil.duplikat}
        aksi={
          <Link href={`/admin/nasabah/${customerId}`} className={buttonClass("primary", "lg", "sm:col-span-2")}>
            Kembali ke nasabah
          </Link>
        }
      />
    );
  }

  return (
    <div className="mx-auto max-w-xl space-y-6">
      <Link
        href={`/admin/nasabah/${customerId}`}
        className="inline-flex items-center gap-1.5 text-sm font-medium text-ink-muted hover:text-ink"
      >
        <ArrowLeft className="size-4" aria-hidden="true" />
        Batal, kembali ke nasabah
      </Link>

      <PageHeader
        title="Penyesuaian saldo"
        description={
          <>
            Nasabah <span className="font-medium text-ink">{nasabah.nama}</span> ·{" "}
            <span className="tabular-nums">{nasabah.username}</span>
          </>
        }
      />

      <Alert tone="info">
        Saldo tidak diubah langsung: penyesuaian dicatat sebagai transaksi baru (petugas, waktu, alasan) dan tampil di
        riwayat serta audit. Kesalahan penyesuaian dibetulkan super admin lewat koreksi.
      </Alert>

      <Card className="flex items-center justify-between gap-4 px-5 py-4">
        <span className="flex items-center gap-2 text-sm text-ink-muted">
          <Wallet className="size-4" aria-hidden="true" />
          Saldo saat ini
        </span>
        <span className="text-xl font-semibold text-ink tabular-nums">{formatRupiah(nasabah.saldo)}</span>
      </Card>

      {errorMessage && <Alert tone="danger">{errorMessage}</Alert>}

      <Card className="p-5 sm:p-6">
        <form onSubmit={handleSubmit} className="space-y-5">
          <Field
            label="Saldo baru (Rp)"
            htmlFor="saldo-baru"
            required
            error={fieldErrors.jumlah?.join(", ")}
            hint={
              saldoBaru !== null ? (
                selisih === 0 ? (
                  <span className="text-ink-muted">Saldo baru sama dengan saldo saat ini.</span>
                ) : (
                  <span>
                    Selisih penyesuaian:{" "}
                    <span className={selisih > 0 ? "font-semibold text-brand tabular-nums" : "font-semibold text-danger-fg tabular-nums"}>
                      {selisih > 0 ? `+${formatRupiah(selisih)}` : `-${formatRupiah(Math.abs(selisih))}`}
                    </span>
                  </span>
                )
              ) : undefined
            }
          >
            <Input
              id="saldo-baru"
              type="text"
              inputMode="numeric"
              required
              placeholder="contoh: 0 atau 25000"
              value={saldoBaruInput}
              onChange={(e) => setSaldoBaruInput(e.target.value)}
              aria-invalid={fieldErrors.jumlah ? true : undefined}
              className="tabular-nums"
            />
          </Field>

          <Field label="Alasan" htmlFor="alasan" required error={fieldErrors.alasan?.join(", ")}>
            <Textarea
              id="alasan"
              rows={3}
              required
              minLength={LIMIT.ALASAN_MIN}
              maxLength={LIMIT.ALASAN_MAKS}
              value={alasan}
              onChange={(e) => setAlasan(e.target.value)}
              placeholder="contoh: Saldo awal dari buku tabungan manual per 1 Oktober 2026"
              aria-invalid={fieldErrors.alasan ? true : undefined}
            />
          </Field>

          <Button type="submit" size="lg" disabled={loading} className="w-full">
            {loading ? (
              <>
                <Loader2 className="animate-spin" />
                <span>Menyimpan…</span>
              </>
            ) : (
              <span>Simpan penyesuaian</span>
            )}
          </Button>
        </form>
      </Card>
    </div>
  );
}
