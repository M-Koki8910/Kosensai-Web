import "leaflet/dist/leaflet.css";
import "./map.css";
import { useEffect, useRef, useState } from "react";
import type { RefObject } from "react";
import * as L from "leaflet";
import Header from "../../components/header";
import Footer from "../../components/footer";

const MAP_KEYS = [
  "campus",
  "stalls",
  "building1f",
  "building2f",
  "building3f",
  "building4f",
] as const;

type MapKey = (typeof MAP_KEYS)[number];

type MapGroup = "campus" | "stalls" | "building";

type MapArea = {
  title: string;
  bounds: [[number, number], [number, number]];
  link: string;
};

type MapConfig = {
  url: string;
  width: number;
  height: number;
  areas: MapArea[];
};

const FLOOR_KEYS: MapKey[] = ["building1f", "building2f", "building3f", "building4f"];

// 座標取得（開発用）。trueにするとマップクリック時に座標をconsoleへ出力
const DEBUG_CLICK_COORDS = false;

const isFloorKey = (key: MapKey) => FLOOR_KEYS.includes(key);

const getGroup = (key: MapKey): MapGroup => {
  if (isFloorKey(key)) return "building";
  return key === "stalls" ? "stalls" : "campus";
};

// URLの ?map= から初期表示するマップを決める
function resolveMapKey(raw: string | null): MapKey {
  const key = (raw ?? "").trim().toLowerCase();

  if (key === "building") return "building1f";
  if (MAP_KEYS.includes(key as MapKey)) return key as MapKey;

  return "campus";
}

function normalizeBounds(bounds: MapArea["bounds"]): L.LatLngBoundsLiteral {
  const [[y1, x1], [y2, x2]] = bounds;

  return [
    [Math.min(y1, y2), Math.min(x1, x2)],
    [Math.max(y1, y2), Math.max(x1, x2)],
  ];
}

function fitMapToFrame(map: L.Map, bounds: L.LatLngBoundsLiteral) {
  map.invalidateSize();

  // Leafletは実行時にnullで制限を解除する（型定義上はnullを許容しないため）
  map.setMaxBounds(null as unknown as L.LatLngBounds);

  map.fitBounds(bounds, { animate: false, padding: [0, 0] });

  const baseZoom = map.getZoom();
  map.setMinZoom(baseZoom);

  const defaultZoomOffset = 0.5;
  const center: L.LatLngTuple = [
    (bounds[0][0] + bounds[1][0]) / 2,
    (bounds[0][1] + bounds[1][1]) / 2,
  ];

  map.setView(center, baseZoom + defaultZoomOffset, { animate: false });
  map.setMaxBounds(bounds);
}

/* ==========================================
   サブコンポーネント
========================================== */

type MapTabsProps = {
  activeGroup: MapGroup;
  onSelect: (group: MapGroup) => void;
};

function MapTabs({ activeGroup, onSelect }: MapTabsProps) {
  const tabs: { group: MapGroup; label: string }[] = [
    { group: "campus", label: "構内全体図" },
    { group: "stalls", label: "模擬店詳細図" },
    { group: "building", label: "校舎" },
  ];

  return (
    <div className="map-tabs">
      {tabs.map(({ group, label }) => (
        <button
          key={group}
          type="button"
          className={`map-tab-button ${activeGroup === group ? "active" : ""}`}
          onClick={() => onSelect(group)}
        >
          {label}
        </button>
      ))}
    </div>
  );
}

type FloorTabsProps = {
  visible: boolean;
  activeKey: MapKey;
  onSelect: (key: MapKey) => void;
};

function FloorTabs({ visible, activeKey, onSelect }: FloorTabsProps) {
  const floors: { key: MapKey; label: string }[] = [
    { key: "building1f", label: "1F" },
    { key: "building2f", label: "2F" },
    { key: "building3f", label: "3F" },
    { key: "building4f", label: "4棟4F" },
  ];

  return (
    <div className={`map-floor-tabs ${visible ? "visible" : ""}`}>
      {floors.map(({ key, label }) => (
        <button
          key={key}
          type="button"
          className={`map-floor-tab ${activeKey === key ? "active" : ""}`}
          onClick={() => onSelect(key)}
        >
          {label}
        </button>
      ))}
    </div>
  );
}

function MapBoard({ containerRef }: { containerRef: RefObject<HTMLDivElement | null> }) {
  return (
    <div className="map-board">
      <div className="map-main">
        <div
          id="map"
          ref={containerRef}
          className="map-container"
          aria-label="会場マップ"
        />
      </div>
    </div>
  );
}

/* ==========================================
   ページ本体
========================================== */

function MapPage() {
  const mapElRef = useRef<HTMLDivElement>(null);
  const mapRef = useRef<L.Map | null>(null);
  const overlayRef = useRef<L.ImageOverlay | null>(null);
  const areaLayersRef = useRef<L.Rectangle[]>([]);
  const boundsRef = useRef<L.LatLngBoundsLiteral | null>(null);
  const loadTokenRef = useRef(0);
  const [mapData, setMapData] = useState<Record<MapKey, MapConfig> | null>(null);
  const [mapDataError, setMapDataError] = useState<string | null>(null);

  const [mapKey, setMapKey] = useState<MapKey>(() =>
    resolveMapKey(new URLSearchParams(window.location.search).get("map"))
  );

  // 校舎タブを押したときに戻る「最後に選んだ階」
  const [floorKey, setFloorKey] = useState<MapKey>(() => {
    const initial = resolveMapKey(new URLSearchParams(window.location.search).get("map"));
    return isFloorKey(initial) ? initial : "building1f";
  });

  const activeGroup = getGroup(mapKey);

  useEffect(() => {
    let cancelled = false;

    async function loadMapData() {
      try {
        const response = await fetch("/data/mapdata.json");
        if (!response.ok) {
          throw new Error(
            `マップデータを取得できませんでした（HTTP ${response.status}）`,
          );
        }

        const data: unknown = await response.json();
        if (
          typeof data !== "object" ||
          data === null ||
          !MAP_KEYS.every((key) => key in data)
        ) {
          throw new Error("マップデータの形式が正しくありません");
        }

        if (!cancelled) {
          setMapData(data as Record<MapKey, MapConfig>);
        }
      } catch (error) {
        console.error(error);
        if (!cancelled) {
          setMapDataError("マップ情報を読み込めませんでした。");
        }
      }
    }

    void loadMapData();

    return () => {
      cancelled = true;
    };
  }, []);

  /* ------------------------------------------
     Leaflet 初期化（マウント時に1回）
  ------------------------------------------ */
  useEffect(() => {
    if (!mapElRef.current) return;

    const map = L.map(mapElRef.current, {
      crs: L.CRS.Simple,
      minZoom: -5,
      maxZoom: 4,
      zoomControl: true,
      attributionControl: false,
      inertia: true,
      maxBoundsViscosity: 1.0,
    });
    mapRef.current = map;

    const handleResize = () => {
      if (mapRef.current && boundsRef.current) {
        fitMapToFrame(mapRef.current, boundsRef.current);
      }
    };
    window.addEventListener("resize", handleResize);

    return () => {
      window.removeEventListener("resize", handleResize);
      map.remove();
      mapRef.current = null;
      overlayRef.current = null;
      areaLayersRef.current = [];
    };
  }, []);

  /* ------------------------------------------
     マップ読み込み（mapKey が変わるたび）
  ------------------------------------------ */
  useEffect(() => {
    const map = mapRef.current;
    const config = mapData?.[mapKey];
    if (!map || !config) return;

    const token = ++loadTokenRef.current;

    // 既存のオーバーレイ・クリック領域を削除
    overlayRef.current?.remove();
    overlayRef.current = null;
    areaLayersRef.current.forEach((layer) => layer.remove());
    areaLayersRef.current = [];

    const bounds: L.LatLngBoundsLiteral = [
      [0, 0],
      [config.height, config.width],
    ];
    boundsRef.current = bounds;

    overlayRef.current = L.imageOverlay(config.url, bounds, {
      interactive: false,
    }).addTo(map);

    // レイアウト確定後にfitとクリック領域を設定
    const frameId = requestAnimationFrame(() => {
      if (token !== loadTokenRef.current) return;

      fitMapToFrame(map, bounds);

      config.areas.forEach((area) => {
        const clickableArea = L.rectangle(normalizeBounds(area.bounds), {
          color: "#1aa4e8",
          weight: 2,
          fillColor: "#1aa4e8",
          fillOpacity: 0.0, // クリック領域の透明度
          opacity: 0.0, // クリック領域の枠線
        }).addTo(map);

        clickableArea.on("click", () => {
          window.location.href = area.link;
        });

        areaLayersRef.current.push(clickableArea);
      });
    });

    return () => cancelAnimationFrame(frameId);
  }, [mapKey, mapData]);

  /* ------------------------------------------
     開発用：座標ログ
  ------------------------------------------ */
  useEffect(() => {
    const map = mapRef.current;
    if (!map || !DEBUG_CLICK_COORDS) return;

    const handleClick = (event: L.LeafletMouseEvent) => {
      console.log(`[${mapKey}]`, [
        Math.round(event.latlng.lat),
        Math.round(event.latlng.lng),
      ]);
    };

    map.on("click", handleClick);
    return () => {
      map.off("click", handleClick);
    };
  }, [mapKey]);

  /* ------------------------------------------
     タブ操作
  ------------------------------------------ */
  const handleGroupSelect = (group: MapGroup) => {
    setMapKey(group === "building" ? floorKey : group);
  };

  const handleFloorSelect = (key: MapKey) => {
    setFloorKey(key);
    setMapKey(key);
  };

  return (
    <>
      <Header />

      <main className="map-page">
        <h2>会場マップ</h2>

        <MapTabs activeGroup={activeGroup} onSelect={handleGroupSelect} />

        <FloorTabs
          visible={activeGroup === "building"}
          activeKey={mapKey}
          onSelect={handleFloorSelect}
        />

        {mapDataError && <p role="alert">{mapDataError}</p>}
        {!mapData && !mapDataError && (
          <p role="status">マップ情報を読み込み中…</p>
        )}

        <MapBoard containerRef={mapElRef} />
      </main>

      <Footer />
    </>
  );
}

export default MapPage;