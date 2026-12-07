"use client";

import { useEffect } from "react";

/**
 * Mendaftarkan Service Worker (/sw.js) secara aman di browser setelah halaman selesai dimuat.
 * Tidak mengganggu SSR, sesi login, maupun permintaan API dinamis.
 */
export function SwRegister() {
  useEffect(() => {
    if (typeof window === "undefined" || !("serviceWorker" in navigator)) return;

    const register = () => {
      navigator.serviceWorker.register("/sw.js").catch(() => {
        // Abaikan kegagalan registrasi (mis. mode privat/dev tertentu)
      });
    };

    if (document.readyState === "complete") {
      register();
    } else {
      window.addEventListener("load", register, { once: true });
      return () => window.removeEventListener("load", register);
    }
  }, []);

  return null;
}
