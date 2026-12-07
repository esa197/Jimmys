"use client";

import { useEffect, useRef } from "react";
import type { Map as LeafletMap } from "leaflet";
import "leaflet/dist/leaflet.css";

/*
 * Konum haritası — OpenStreetMap + Leaflet.
 * Google'ın gömülü haritası işaretin değiştirilmesine izin vermediği için
 * haritayı kendimiz çiziyoruz: sitenin koyu tonunda karolar ve pirinç
 * renkli kahve bardağı işareti. Leaflet, harita ekrana yaklaşınca yüklenir.
 */

// Jimmy's Corner'ın Google'daki işletme kaydının koordinatı
const POS: [number, number] = [40.8169506, 29.2995462];
const QUERY = "Jimmy%27s%20Corner%2C%20Cumhuriyet%20Cd.%20No%3A5%2C%20Tuzla%2C%20%C4%B0stanbul";
export const DIRECTIONS_URL = `https://www.google.com/maps/dir/?api=1&destination=${QUERY}`;
const PLACE_URL = `https://www.google.com/maps/search/?api=1&query=${QUERY}`;

const PIN_SVG = `
<svg width="52" height="66" viewBox="0 0 52 66" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
  <ellipse cx="26" cy="63" rx="9" ry="2.6" fill="rgba(0,0,0,.45)"/>
  <path d="M26 61.5S4 38.6 4 24a22 22 0 0 1 44 0c0 14.6-22 37.5-22 37.5Z" fill="#c8994a" stroke="#0e0b08" stroke-width="2"/>
  <circle cx="26" cy="24" r="17" fill="#15100d"/>
  <path d="M19.5 12.8c-1.5 1.5 1.5 3 0 4.6M24 11.8c-1.5 1.5 1.5 3 0 4.6M28.5 12.8c-1.5 1.5 1.5 3 0 4.6" stroke="#e7c079" stroke-width="1.6" fill="none" stroke-linecap="round"/>
  <path d="M15.5 20.5h17v6.8a7 7 0 0 1-7 7h-3a7 7 0 0 1-7-7Z" fill="#efe6d4"/>
  <path d="M32.5 22.6h1.7a3.3 3.3 0 0 1 0 6.6h-2.4" stroke="#efe6d4" stroke-width="2.2" fill="none"/>
  <path d="M13.5 36.6h21" stroke="#efe6d4" stroke-width="2.2" stroke-linecap="round"/>
</svg>`;

const POPUP_HTML = `
  <strong class="cafe-map-popup-title">Jimmy's Corner</strong>
  <span class="cafe-map-popup-addr">Cumhuriyet Cd. No:5, Tuzla / İstanbul</span>
  <span class="cafe-map-popup-links">
    <a href="${DIRECTIONS_URL}" target="_blank" rel="noopener noreferrer">Yol tarifi al →</a>
    <a href="${PLACE_URL}" target="_blank" rel="noopener noreferrer">Google Haritalar</a>
  </span>`;

export default function CafeMap({ className = "" }: { className?: string }) {
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    let map: LeafletMap | undefined;
    let cancelled = false;

    const init = async () => {
      const mod = await import("leaflet");
      const L = (mod as unknown as { default?: typeof mod }).default ?? mod;
      if (cancelled || !ref.current) return;

      // Dokunmatik ekranda tek parmak sayfayı kaydırsın, haritayı değil
      const touch = window.matchMedia("(pointer: coarse)").matches;
      map = L.map(el, {
        center: POS,
        zoom: 16,
        minZoom: 12,
        scrollWheelZoom: false,
        dragging: !touch,
        fadeAnimation: false, // karolar yarı saydam belirirken ek yerleri görünmesin
      });
      map.attributionControl.setPrefix(false);

      L.tileLayer("https://tile.openstreetmap.org/{z}/{x}/{y}.png", {
        maxZoom: 19,
        attribution:
          '© <a href="https://www.openstreetmap.org/copyright" target="_blank" rel="noopener noreferrer">OpenStreetMap</a>',
      }).addTo(map);

      const icon = L.divIcon({
        className: "cafe-map-pin",
        html: PIN_SVG,
        iconSize: [52, 66],
        iconAnchor: [26, 62],
        popupAnchor: [0, -58],
        tooltipAnchor: [22, -38],
      });

      L.marker(POS, { icon, title: "Jimmy's Corner", alt: "Jimmy's Corner", riseOnHover: true })
        .addTo(map)
        // lang="en": Türkçe büyük harf kuralı marka adını "JİMMY'S" yapmasın
        .bindTooltip(`<span lang="en">Jimmy's Corner</span>`, { permanent: true, direction: "right", className: "cafe-map-label" })
        .bindPopup(POPUP_HTML, { className: "cafe-map-popup", closeButton: false });
    };

    const io = new IntersectionObserver(
      (entries) => {
        if (!entries.some((e) => e.isIntersecting)) return;
        io.disconnect();
        void init();
      },
      { rootMargin: "300px" },
    );
    io.observe(el);

    return () => {
      cancelled = true;
      io.disconnect();
      map?.remove();
    };
  }, []);

  return (
    <div
      ref={ref}
      role="region"
      aria-label="Jimmy's Corner konumu — harita"
      className={`cafe-map ${className}`}
    />
  );
}
