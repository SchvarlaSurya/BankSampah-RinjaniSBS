// Keepalive harian (Vercel Cron, lihat vercel.json): menulis satu baris system_keepalive supaya
// database selalu punya perubahan walau tidak ada admin yang login. Wajib header
// Authorization: Bearer <CRON_SECRET>.

export async function GET(req: Request) {
  try {
    const { getKeepalive } = await import("@/server/aktivitas-admin-route");
    return await getKeepalive(req);
  } catch (e) {
    console.error("[keepalive] Gagal memuat atau menjalankan handler:", e);
    return new Response(
      JSON.stringify({
        ok: false,
        code: "SERVER_ERROR",
        message: e instanceof Error ? e.message : "Gagal menjalankan keepalive",
      }),
      {
        status: 500,
        headers: { "content-type": "application/json", "cache-control": "no-store" },
      },
    );
  }
}
