import React, { useEffect, useMemo, useRef, useState } from 'react';
import L from 'leaflet';
import { LocateFixed, MapPin, AlertTriangle } from 'lucide-react';

export const UMS_BOUNDS = {
  minLat: 6.02,
  maxLat: 6.06,
  minLng: 116.1,
  maxLng: 116.14
};

export function isInsideUmsBounds(lat, lng) {
  const nLat = Number(lat);
  const nLng = Number(lng);
  if (!Number.isFinite(nLat) || !Number.isFinite(nLng)) return false;
  return (
    nLat >= UMS_BOUNDS.minLat &&
    nLat <= UMS_BOUNDS.maxLat &&
    nLng >= UMS_BOUNDS.minLng &&
    nLng <= UMS_BOUNDS.maxLng
  );
}

function haversineMeters(lat1, lng1, lat2, lng2) {
  const R = 6371000;
  const toRad = (deg) => (deg * Math.PI) / 180;
  const dLat = toRad(lat2 - lat1);
  const dLng = toRad(lng2 - lng1);
  const a =
    Math.sin(dLat / 2) ** 2 +
    Math.cos(toRad(lat1)) * Math.cos(toRad(lat2)) * Math.sin(dLng / 2) ** 2;
  return Math.round(R * 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a)));
}

export function resolveNearestLandmark(lat, lng, landmarks = []) {
  if (!Array.isArray(landmarks) || landmarks.length === 0) {
    return { landmark: null, distanceMeters: null };
  }
  let best = null;
  let bestDist = Infinity;
  for (const lm of landmarks) {
    const d = haversineMeters(lat, lng, lm.lat, lm.lng);
    if (d < bestDist) {
      bestDist = d;
      best = lm;
    }
  }
  const rounded = Math.round(bestDist / 10) * 10;
  return { landmark: best, distanceMeters: rounded };
}

export default function PinDropMap({
  lat,
  lng,
  landmarks,
  mode = 'live',
  onChange,
  onToast,
  t
}) {
  const containerRef = useRef(null);
  const mapRef = useRef(null);
  const markerRef = useRef(null);
  const onChangeRef = useRef(onChange);
  onChangeRef.current = onChange;
  const landmarksRef = useRef(landmarks);
  landmarksRef.current = landmarks;

  const [gpsBusy, setGpsBusy] = useState(false);

  const inBounds = isInsideUmsBounds(lat, lng);
  const nearest = useMemo(
    () => resolveNearestLandmark(lat, lng, landmarks),
    [lat, lng, landmarks]
  );

  const emitCoords = (nextLat, nextLng) => {
    const { landmark } = resolveNearestLandmark(nextLat, nextLng, landmarksRef.current);
    onChangeRef.current({
      lat: Number(nextLat.toFixed(6)),
      lng: Number(nextLng.toFixed(6)),
      landmarkId: landmark?.id || null,
      locationName: landmark ? `${t?.nearPrefix || 'Near'} ${landmark.short}` : 'UMS Campus'
    });
  };

  useEffect(() => {
    if (!containerRef.current || mapRef.current) return;

    const initialLat = Number.isFinite(Number(lat)) ? Number(lat) : 6.0372;
    const initialLng = Number.isFinite(Number(lng)) ? Number(lng) : 116.1173;

    const map = L.map(containerRef.current, {
      center: [initialLat, initialLng],
      zoom: 16,
      zoomControl: true
    });

    L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
      attribution: '&copy; OpenStreetMap',
      maxZoom: 19
    }).addTo(map);

    const pillBg = mode === 'passive' ? '#4F46E5' : '#10B981';
    const icon = L.divIcon({
      className: 'v2u-pindrop-marker',
      html: `
        <div style="width:44px;height:44px;display:flex;align-items:center;justify-content:center;cursor:grab;">
          <div style="display:flex;align-items:center;gap:4px;background:${pillBg};color:#fff;padding:4px 9px;border-radius:9999px;border:2.5px solid #fff;box-shadow:0 4px 12px rgba(15,36,30,0.3);font-size:11px;font-weight:700;white-space:nowrap;">
            <span>${mode === 'passive' ? '◆' : '●'}</span>
            <span>PIN</span>
          </div>
        </div>
      `,
      iconSize: [44, 44],
      iconAnchor: [22, 22]
    });

    const marker = L.marker([initialLat, initialLng], { icon, draggable: true }).addTo(map);

    marker.on('dragend', () => {
      const pos = marker.getLatLng();
      emitCoords(pos.lat, pos.lng);
    });

    map.on('click', (ev) => {
      marker.setLatLng(ev.latlng);
      emitCoords(ev.latlng.lat, ev.latlng.lng);
    });

    mapRef.current = map;
    markerRef.current = marker;

    const timer = setTimeout(() => {
      map.invalidateSize({ animate: false });
    }, 50);

    return () => {
      clearTimeout(timer);
      map.remove();
      mapRef.current = null;
      markerRef.current = null;
    };
  }, []);

  // Sync external coordinate updates (e.g. Prefill Demo or Landmark fallback)
  useEffect(() => {
    const map = mapRef.current;
    const marker = markerRef.current;
    if (!map || !marker) return;
    if (!Number.isFinite(Number(lat)) || !Number.isFinite(Number(lng))) return;
    const cur = marker.getLatLng();
    if (Math.abs(cur.lat - lat) > 1e-6 || Math.abs(cur.lng - lng) > 1e-6) {
      marker.setLatLng([lat, lng]);
      map.panTo([lat, lng], { animate: false });
    }
  }, [lat, lng]);

  const handleUseGps = () => {
    if (!navigator.geolocation) {
      onToast?.('Geolocation is not supported in this browser.', 'error');
      return;
    }
    setGpsBusy(true);
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        setGpsBusy(false);
        const nextLat = pos.coords.latitude;
        const nextLng = pos.coords.longitude;
        if (markerRef.current && mapRef.current) {
          markerRef.current.setLatLng([nextLat, nextLng]);
          mapRef.current.setView([nextLat, nextLng], 17, { animate: true });
        }
        emitCoords(nextLat, nextLng);
      },
      () => {
        setGpsBusy(false);
        onToast?.('Could not access GPS; keeping your current pin.', 'error');
      },
      { enableHighAccuracy: true, timeout: 6000 }
    );
  };

  return (
    <div className="space-y-2">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <span className="text-xs font-semibold text-slate-700">
          Tap or drag pin on UMS map
        </span>
        <button
          type="button"
          onClick={handleUseGps}
          disabled={gpsBusy}
          className="inline-flex min-h-[36px] items-center gap-1.5 rounded-xl border border-lagoon-200 bg-lagoon-50 px-3 py-1.5 text-xs font-bold text-lagoon-800 transition hover:bg-lagoon-100"
        >
          <LocateFixed className="h-3.5 w-3.5 text-lagoon-600" />
          {gpsBusy ? t?.locatingGps || 'Locating...' : t?.useMyGps || 'Use My GPS'}
        </button>
      </div>

      <div className="relative h-[196px] w-full overflow-hidden rounded-2xl border border-slate-300 bg-[#E6EFEA]">
        <div ref={containerRef} className="h-full w-full" />
      </div>

      <div className="flex flex-wrap items-center justify-between gap-2 text-[11px]">
        <div className="inline-flex items-center gap-1.5 font-semibold text-slate-600">
          <MapPin className="h-3.5 w-3.5 text-lagoon-600" />
          <span>
            {nearest.landmark
              ? `${t?.nearPrefix || 'Near'} ${nearest.landmark.short} · ${nearest.distanceMeters} m`
              : 'UMS Campus'}
          </span>
        </div>
        <span className="font-mono text-slate-400">
          {Number(lat).toFixed(4)}, {Number(lng).toFixed(4)}
        </span>
      </div>

      {!inBounds && (
        <div className="flex items-center gap-1.5 rounded-xl border border-rose-200 bg-rose-50 px-3 py-1.5 text-xs font-semibold text-rose-700">
          <AlertTriangle className="h-3.5 w-3.5 shrink-0" />
          <span>{t?.pinOutsideBounds || 'Pin must be inside the UMS campus area.'}</span>
        </div>
      )}
    </div>
  );
}
