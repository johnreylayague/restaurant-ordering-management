"use client";

import { useEffect, useRef, useState } from "react";
import L from "leaflet";
import "leaflet/dist/leaflet.css";
import {
  LuLocateFixed,
  LuMapPin,
  LuMaximize2,
  LuMinimize2,
  LuTrash2,
} from "react-icons/lu";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";

const DEFAULT_CENTER: [number, number] = [10.3157, 123.8854];
const DEFAULT_ZOOM = 12;
const PINNED_ZOOM = 16;

function createPinIcon() {
  return L.divIcon({
    className: "kc-map-pin-icon",
    html: `<svg width="32" height="40" viewBox="0 0 32 40" fill="none" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
      <path d="M16 0C7.163 0 0 7.163 0 16c0 11.2 14.4 22.8 15.013 23.288a1.58 1.58 0 0 0 1.974 0C17.6 38.8 32 27.2 32 16 32 7.163 24.837 0 16 0Z" fill="#B5492B"/>
      <circle cx="16" cy="15.5" r="6" fill="#FFFFFF"/>
    </svg>`,
    iconSize: [32, 40],
    iconAnchor: [16, 40],
  });
}

function roundCoord(value: number): number {
  return Number(value.toFixed(6));
}

export interface AddressMapPickerProps {
  latitude: number | null;
  longitude: number | null;
  onChange: (lat: number | null, lng: number | null) => void;
  readOnly?: boolean;
  initialCenter?: { latitude: number; longitude: number } | null;
}

export function AddressMapPicker({
  latitude,
  longitude,
  onChange,
  readOnly = false,
  initialCenter = null,
}: AddressMapPickerProps) {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const wrapperRef = useRef<HTMLDivElement | null>(null);
  const mapRef = useRef<L.Map | null>(null);
  const markerRef = useRef<L.Marker | null>(null);
  const onChangeRef = useRef(onChange);
  const readOnlyRef = useRef(readOnly);
  const initialCoordsRef = useRef({ latitude, longitude, initialCenter });
  const isMountedRef = useRef(true);

  const [isLocating, setIsLocating] = useState(false);
  const [locationError, setLocationError] = useState<string | null>(null);
  const [isFullscreen, setIsFullscreen] = useState(false);

  useEffect(() => {
    function handleKeyDown(event: KeyboardEvent) {
      if (
        event.key === "Escape" &&
        document.fullscreenElement === wrapperRef.current
      ) {
        event.preventDefault();
        event.stopPropagation();
        void document.exitFullscreen();
      }
    }
    window.addEventListener("keydown", handleKeyDown, true);
    return () => window.removeEventListener("keydown", handleKeyDown, true);
  }, []);

  useEffect(() => {
    const container = containerRef.current;
    if (!container || typeof ResizeObserver === "undefined") return;
    const observer = new ResizeObserver(() => {
      mapRef.current?.invalidateSize({ animate: false });
    });
    observer.observe(container);
    return () => observer.disconnect();
  }, []);

  useEffect(() => {
    function handleFullscreenChange() {
      const active = document.fullscreenElement === wrapperRef.current;
      setIsFullscreen(active);
      window.requestAnimationFrame(() => {
        mapRef.current?.invalidateSize({ animate: false });
      });
      window.setTimeout(() => {
        mapRef.current?.invalidateSize({ animate: false });
      }, 250);
    }
    document.addEventListener("fullscreenchange", handleFullscreenChange);
    return () => {
      document.removeEventListener("fullscreenchange", handleFullscreenChange);
    };
  }, []);

  useEffect(() => {
    isMountedRef.current = true;
    return () => {
      isMountedRef.current = false;
    };
  }, []);

  useEffect(() => {
    onChangeRef.current = onChange;
  }, [onChange]);

  useEffect(() => {
    readOnlyRef.current = readOnly;
  }, [readOnly]);

  // Initialize Leaflet map
  useEffect(() => {
    const container = containerRef.current;
    if (!container || mapRef.current) return;

    const {
      latitude: initLat,
      longitude: initLng,
      initialCenter: initCenter,
    } = initialCoordsRef.current;
    const hasInitialPin = initLat !== null && initLng !== null;
    const center: [number, number] = hasInitialPin
      ? [initLat, initLng]
      : initCenter
        ? [initCenter.latitude, initCenter.longitude]
        : DEFAULT_CENTER;

    const map = L.map(container, {
      center,
      zoom: hasInitialPin ? PINNED_ZOOM : initCenter ? 14 : DEFAULT_ZOOM,
      scrollWheelZoom: true,
    });

    L.tileLayer("https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png", {
      attribution: "&copy; OpenStreetMap contributors",
      maxZoom: 19,
    }).addTo(map);

    const pinIcon = createPinIcon();

    function setOrMoveMarker(lat: number, lng: number) {
      if (markerRef.current) {
        markerRef.current.setLatLng([lat, lng]);
        return;
      }

      const marker = L.marker([lat, lng], {
        icon: pinIcon,
        draggable: !readOnlyRef.current,
      }).addTo(map);

      if (!readOnlyRef.current) {
        marker.on("dragend", () => {
          const position = marker.getLatLng();
          onChangeRef.current(roundCoord(position.lat), roundCoord(position.lng));
        });
      }

      markerRef.current = marker;
    }

    if (hasInitialPin) {
      setOrMoveMarker(initLat, initLng);
    }

    if (!readOnlyRef.current) {
      map.on("click", (event: L.LeafletMouseEvent) => {
        const lat = roundCoord(event.latlng.lat);
        const lng = roundCoord(event.latlng.lng);
        setOrMoveMarker(lat, lng);
        onChangeRef.current(lat, lng);
      });
    }

    mapRef.current = map;

    const resizeTimer = window.setTimeout(() => {
      map.invalidateSize();
    }, 150);

    return () => {
      window.clearTimeout(resizeTimer);
      map.remove();
      mapRef.current = null;
      markerRef.current = null;
    };
  }, []);

  // Sync external coordinate changes
  useEffect(() => {
    const map = mapRef.current;
    if (!map) return;

    if (latitude === null || longitude === null) {
      if (markerRef.current) {
        markerRef.current.remove();
        markerRef.current = null;
      }
      return;
    }

    if (markerRef.current) {
      const current = markerRef.current.getLatLng();
      if (
        Math.abs(current.lat - latitude) > 1e-6 ||
        Math.abs(current.lng - longitude) > 1e-6
      ) {
        markerRef.current.setLatLng([latitude, longitude]);
      }
    } else {
      const marker = L.marker([latitude, longitude], {
        icon: createPinIcon(),
        draggable: !readOnly,
      }).addTo(map);

      if (!readOnly) {
        marker.on("dragend", () => {
          const position = marker.getLatLng();
          onChangeRef.current(roundCoord(position.lat), roundCoord(position.lng));
        });
      }

      markerRef.current = marker;
    }
  }, [latitude, longitude, readOnly]);

  useEffect(() => {
    const map = mapRef.current;
    if (!map || !initialCenter) return;
    if (latitude !== null && longitude !== null) return;
    map.setView([initialCenter.latitude, initialCenter.longitude], 14, {
      animate: false,
    });
  }, [initialCenter, latitude, longitude]);

  function handleUseMyLocation() {
    if (typeof navigator === "undefined" || !navigator.geolocation) {
      const message = "Geolocation is not supported by your browser.";
      setLocationError(message);
      toast.error(message);
      return;
    }

    setLocationError(null);
    setIsLocating(true);

    navigator.geolocation.getCurrentPosition(
      (position) => {
        if (!isMountedRef.current) return;
        const lat = roundCoord(position.coords.latitude);
        const lng = roundCoord(position.coords.longitude);
        setIsLocating(false);
        onChangeRef.current(lat, lng);
        if (mapRef.current) {
          mapRef.current.setView([lat, lng], PINNED_ZOOM);
        }
        toast.success("Location pinned");
      },
      (error) => {
        if (!isMountedRef.current) return;
        setIsLocating(false);
        const message =
          error.code === error.PERMISSION_DENIED
            ? "Location access was denied. Click the map to place a pin."
            : "Unable to get your current location. Click the map to place a pin.";
        setLocationError(message);
        toast.error(message);
      },
      { enableHighAccuracy: true, timeout: 10000 },
    );
  }

  function handleClearPin() {
    setLocationError(null);
    onChange(null, null);
  }

  async function handleToggleFullscreen() {
    const wrapper = wrapperRef.current;
    if (!wrapper) return;
    try {
      if (document.fullscreenElement === wrapper) {
        await document.exitFullscreen();
      } else if (wrapper.requestFullscreen) {
        await wrapper.requestFullscreen();
      } else {
        setIsFullscreen((prev) => !prev);
      }
    } catch {
      setIsFullscreen((prev) => !prev);
    }
  }

  const hasPin = latitude !== null && longitude !== null;

  return (
    <div
      ref={wrapperRef}
      className={
        isFullscreen
          ? "fixed inset-0 z-50 flex h-screen w-screen flex-col gap-3 bg-background p-4"
          : "space-y-3 rounded-lg border bg-card/50 p-4"
      }
    >
      {/* Header and controls */}
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <LuMapPin className="h-4 w-4 text-primary" aria-hidden="true" />
          <div>
            <p className="text-sm font-medium text-foreground">
              Map Pin (Optional)
            </p>
            <p className="text-xs text-muted-foreground">
              Click the map or drag the pin to mark your exact drop-off spot.
            </p>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {!readOnly && (
            <Button
              type="button"
              variant="outline"
              size="sm"
              disabled={isLocating}
              onClick={handleUseMyLocation}
            >
              <LuLocateFixed className="mr-1.5 h-3.5 w-3.5" aria-hidden="true" />
              {isLocating ? "Locating..." : "Use my location"}
            </Button>
          )}
          <Button
            type="button"
            variant="outline"
            size="sm"
            onClick={handleToggleFullscreen}
          >
            {isFullscreen ? (
              <>
                <LuMinimize2 className="mr-1.5 h-3.5 w-3.5" aria-hidden="true" />
                Done
              </>
            ) : (
              <>
                <LuMaximize2 className="mr-1.5 h-3.5 w-3.5" aria-hidden="true" />
                Fullscreen
              </>
            )}
          </Button>
          {!readOnly && hasPin && (
            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={handleClearPin}
            >
              <LuTrash2 className="mr-1.5 h-3.5 w-3.5" aria-hidden="true" />
              Clear pin
            </Button>
          )}
        </div>
      </div>

      {/* Map container */}
      <div
        className={
          isFullscreen
            ? "min-h-[60vh] h-full w-full flex-1 overflow-hidden rounded-md border bg-muted/30"
            : "h-80 w-full overflow-hidden rounded-md border bg-muted/30 sm:h-96"
        }
      >
        <div
          ref={containerRef}
          role="region"
          className="h-full w-full"
          aria-label="Interactive delivery location map"
        />
      </div>

      {/* Coordinates readout */}
      <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-muted-foreground">
        {hasPin ? (
          <p>
            Selected pin:{" "}
            <span className="font-medium text-foreground tabular-nums">
              {latitude.toFixed(5)}, {longitude.toFixed(5)}
            </span>
          </p>
        ) : (
          <p>No pin selected yet.</p>
        )}
        {locationError && (
          <p className="text-destructive" role="alert">
            {locationError}
          </p>
        )}
      </div>
    </div>
  );
}
