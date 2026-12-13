"use client";

import { useCallback, useEffect, useState } from "react";
import { APIProvider, AdvancedMarker, Map, Pin, useMap, useMapsLibrary } from "@vis.gl/react-google-maps";
import { env } from "@/lib/env";

type Point = { lat: number; lng: number };

// Stable identity: APIProvider reloads when this array changes.
const MAP_LIBRARIES = ["geometry"];
// Muzaffarnagar, used only until a pickup is chosen.
const FALLBACK_CENTER = { lat: 29.4727, lng: 77.7085 };

function Fit({ points, fitKey }: { points: Point[]; fitKey: string }) {
  const map = useMap();
  useEffect(() => {
    if (!map || points.length === 0 || typeof google === "undefined") return;
    if (points.length === 1) {
      map.setCenter(points[0]);
      map.setZoom(15);
      return;
    }
    const bounds = new google.maps.LatLngBounds();
    points.forEach((point) => bounds.extend(point));
    map.fitBounds(bounds, 56);
    // Refit only when the stops change, not on every driver move.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [map, fitKey]);
  return null;
}

function Route({ encoded }: { encoded: string }) {
  const map = useMap();
  const geometry = useMapsLibrary("geometry");
  useEffect(() => {
    if (!map || !geometry || !encoded) return;
    const line = new google.maps.Polyline({
      map,
      path: geometry.encoding.decodePath(encoded),
      strokeColor: "#00A84F",
      strokeOpacity: 0.9,
      strokeWeight: 5,
    });
    return () => line.setMap(null);
  }, [map, geometry, encoded]);
  return null;
}

export function RouteMap({
  pickup,
  drop,
  driver,
  polyline,
  className,
}: {
  pickup: Point | null;
  drop: Point | null;
  driver?: Point | null;
  polyline?: string;
  className?: string;
}) {
  const [failed, setFailed] = useState(false);
  const onError = useCallback(() => setFailed(true), []);

  if (!env.mapsKey || failed) {
    return (
      <div className={`grid place-items-center bg-[#E8F1E9] p-6 text-center text-sm text-[#34516B] ${className ?? ""}`}>
        The map could not load. You can still book: choose pickup and drop from the search.
      </div>
    );
  }

  const stops = [pickup, drop].filter((point): point is Point => point !== null);
  const fitPoints = driver ? [...stops, driver] : stops;
  const fitKey = stops.map((point) => `${point.lat.toFixed(5)},${point.lng.toFixed(5)}`).join("|") + (driver ? "|d" : "");

  return (
    <div className={className}>
      <APIProvider apiKey={env.mapsKey} libraries={MAP_LIBRARIES} onError={onError}>
        <Map
          mapId={env.mapId || "DEMO_MAP_ID"}
          defaultCenter={pickup ?? FALLBACK_CENTER}
          defaultZoom={14}
          gestureHandling="greedy"
          streetViewControl={false}
          mapTypeControl={false}
          fullscreenControl={false}
          className="h-full w-full"
        >
          <Fit points={fitPoints} fitKey={fitKey} />
          {polyline ? <Route encoded={polyline} /> : null}
          {pickup ? (
            <AdvancedMarker position={pickup} title="Pickup">
              <Pin background="#00A84F" borderColor="#ffffff" glyphColor="#ffffff" glyphText="P" />
            </AdvancedMarker>
          ) : null}
          {drop ? (
            <AdvancedMarker position={drop} title="Drop">
              <Pin background="#042D58" borderColor="#ffffff" glyphColor="#ffffff" glyphText="D" />
            </AdvancedMarker>
          ) : null}
          {driver ? (
            <AdvancedMarker position={driver} title="Your e-rickshaw" zIndex={20}>
              <span className="grid size-10 place-items-center rounded-full border-[3px] border-white bg-[#FFAA00] text-lg shadow-lg">🛺</span>
            </AdvancedMarker>
          ) : null}
        </Map>
      </APIProvider>
    </div>
  );
}
