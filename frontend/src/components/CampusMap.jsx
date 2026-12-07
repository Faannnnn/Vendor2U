import React, { useEffect, useRef } from 'react';
import L from 'leaflet';
import { LocateFixed, Compass } from 'lucide-react';

export default function CampusMap({
  listings,
  buyerLocation,
  radiusMeters,
  selectedListingId,
  onSelectListing,
  onRequestGps,
  gpsStatus
}) {
  const mapContainerRef = useRef(null);
  const mapRef = useRef(null);
  const layerGroupRef = useRef(null);
  const buyerLayerRef = useRef(null);

  useEffect(() => {
    if (!mapContainerRef.current || mapRef.current) return;

    const map = L.map(mapContainerRef.current, {
      center: [6.0367, 116.1186],
      zoom: 16,
      zoomControl: false
    });

    L.control.zoom({ position: 'bottomright' }).addTo(map);

    L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
      attribution: '&copy; OpenStreetMap contributors',
      maxZoom: 19
    }).addTo(map);

    layerGroupRef.current = L.layerGroup().addTo(map);
    buyerLayerRef.current = L.layerGroup().addTo(map);
    mapRef.current = map;

    return () => {
      map.remove();
      mapRef.current = null;
    };
  }, []);

  // Update buyer location & radius circle
  useEffect(() => {
    const group = buyerLayerRef.current;
    if (!group) return;
    group.clearLayers();

    if (buyerLocation) {
      const buyerIcon = L.divIcon({
        className: 'v2u-buyer-marker',
        html: `
          <div style="position:relative;width:18px;height:18px;">
            <div style="position:absolute;inset:-6px;border-radius:9999px;background:rgba(13,148,136,0.22);"></div>
            <div style="width:18px;height:18px;border-radius:9999px;background:#0D9488;border:3px solid #ffffff;box-shadow:0 2px 6px rgba(0,0,0,0.3);"></div>
          </div>
        `,
        iconSize: [18, 18],
        iconAnchor: [9, 9]
      });

      L.marker([buyerLocation.lat, buyerLocation.lng], { icon: buyerIcon, zIndexOffset: 500 })
        .bindTooltip(`You (${buyerLocation.label || 'UMS Campus'})`, { direction: 'top', offset: [0, -8] })
        .addTo(group);

      if (radiusMeters && radiusMeters > 0) {
        L.circle([buyerLocation.lat, buyerLocation.lng], {
          radius: radiusMeters,
          color: '#0D9488',
          weight: 1.5,
          dashArray: '5 5',
          fillColor: '#14B8A6',
          fillOpacity: 0.08
        }).addTo(group);
      }
    }
  }, [buyerLocation, radiusMeters]);

  // Update listing pins
  useEffect(() => {
    const group = layerGroupRef.current;
    const map = mapRef.current;
    if (!group || !map) return;
    group.clearLayers();

    listings.forEach((listing) => {
      const isSelected = listing.id === selectedListingId;
      const isLive = listing.mode === 'live';

      let bg = '#4F46E5'; // passive indigo
      if (isLive) {
        if (listing.stockStatus === 'Available') bg = '#10B981';
        else if (listing.stockStatus === 'Low Stock') bg = '#F59E0B';
        else bg = '#E11D48';
      }

      const ringColor = listing.isBoosted ? '#F59E0B' : bg;
      const scale = isSelected ? 'scale(1.18)' : 'scale(1)';
      const boostBadge = listing.isBoosted
        ? `<div style="position:absolute;top:-7px;right:-7px;background:#F59E0B;color:#0F241E;font-size:9px;font-weight:800;padding:1px 4px;border-radius:9999px;border:1.5px solid #fff;box-shadow:0 1px 3px rgba(0,0,0,0.25);">★</div>`
        : '';

      const pulseHtml =
        isLive && listing.stockStatus !== 'Sold Out'
          ? `<div class="v2u-pin-pulse" style="position:absolute;inset:-5px;border-radius:9999px;background:${ringColor};opacity:0.45;"></div>`
          : '';

      const border = listing.isBoosted ? '2.5px solid #FBBF24' : '2.5px solid #ffffff';

      const icon = L.divIcon({
        className: 'v2u-listing-pin',
        html: `
          <div style="position:relative;transform:${scale};transition:transform 0.15s ease;cursor:pointer;">
            ${pulseHtml}
            <div style="position:relative;display:flex;align-items:center;gap:4px;background:${bg};color:#ffffff;padding:4px 8px;border-radius:9999px;border:${border};box-shadow:0 4px 12px rgba(15,36,30,0.25);font-size:11px;font-weight:700;white-space:nowrap;">
              <span>${isLive ? '●' : '◆'}</span>
              <span style="font-family:'JetBrains Mono',monospace;">RM ${Number(listing.price).toFixed(0)}</span>
            </div>
            ${boostBadge}
          </div>
        `,
        iconSize: [74, 28],
        iconAnchor: [37, 14]
      });

      const marker = L.marker([listing.lat, listing.lng], {
        icon,
        zIndexOffset: listing.isBoosted ? 400 : isSelected ? 300 : 100
      });

      marker.on('click', () => {
        onSelectListing(listing);
      });

      marker.bindTooltip(
        `<div style="font-weight:700;font-size:12px;">${listing.title}</div>
         <div style="font-size:11px;color:#475569;">${listing.locationName} · <b>${listing.stockStatus}</b></div>`,
        { direction: 'top', offset: [0, -12] }
      );

      marker.addTo(group);
    });
  }, [listings, selectedListingId, onSelectListing]);

  const handleRecenter = () => {
    if (mapRef.current) {
      mapRef.current.setView([6.0367, 116.1186], 16, { animate: true });
    }
  };

  return (
    <div className="relative h-full w-full overflow-hidden rounded-2xl border border-slate-200/80 bg-[#E6EFEA] shadow-sm">
      <div ref={mapContainerRef} className="h-full w-full" />

      {/* Top-left Campus Pill */}
      <div className="pointer-events-none absolute left-3 top-3 z-[400] flex flex-wrap items-center gap-2">
        <div className="pointer-events-auto flex items-center gap-2 rounded-full bg-white/95 px-3 py-1.5 text-xs font-semibold text-ink shadow-md backdrop-blur">
          <span className="inline-block h-2 w-2 rounded-full bg-emerald-500" />
          <span>UMS Kota Kinabalu</span>
          <span className="font-mono text-[11px] text-slate-500">({listings.length} pins)</span>
        </div>
      </div>

      {/* Top-right Map Controls */}
      <div className="absolute right-3 top-3 z-[400] flex flex-col gap-2">
        <button
          type="button"
          onClick={onRequestGps}
          title="Use my GPS location"
          className="flex items-center gap-1.5 rounded-full bg-white/95 px-3 py-1.5 text-xs font-semibold text-ink shadow-md backdrop-blur transition hover:bg-lagoon-50 hover:text-lagoon-700"
        >
          <LocateFixed className="h-3.5 w-3.5 text-lagoon-600" />
          <span>{gpsStatus === 'locating' ? 'Locating...' : 'My GPS'}</span>
        </button>
        <button
          type="button"
          onClick={handleRecenter}
          title="Recenter on UMS"
          className="flex items-center gap-1.5 rounded-full bg-white/95 px-3 py-1.5 text-xs font-semibold text-ink shadow-md backdrop-blur transition hover:bg-slate-50"
        >
          <Compass className="h-3.5 w-3.5 text-slate-600" />
          <span>UMS Center</span>
        </button>
      </div>

      {/* Bottom-left Legend */}
      <div className="pointer-events-none absolute bottom-3 left-3 z-[400] hidden sm:flex items-center gap-3 rounded-full bg-white/95 px-3.5 py-1.5 text-[11px] font-medium text-slate-700 shadow-md backdrop-blur">
        <span className="flex items-center gap-1.5">
          <span className="h-2.5 w-2.5 rounded-full bg-emerald-500" /> Available
        </span>
        <span className="flex items-center gap-1.5">
          <span className="h-2.5 w-2.5 rounded-full bg-amber-500" /> Low Stock
        </span>
        <span className="flex items-center gap-1.5">
          <span className="h-2.5 w-2.5 rounded-full bg-rose-600" /> Sold Out
        </span>
        <span className="flex items-center gap-1.5">
          <span className="h-2.5 w-2.5 rounded-sm bg-indigo-600" /> Passive
        </span>
      </div>
    </div>
  );
}
