export type MapSideView = "attack" | "defend";
export type RotationDeg = 0 | 90 | 180 | 270;

export interface MapViewportState {
  zoom: number;
  tx: number;
  ty: number;
}

export const MIN_MAP_ZOOM = 1;
export const MAX_MAP_ZOOM = 4;
export const MAP_ZOOM_STEP = 0.2;

export function getWheelZoomDelta(deltaY: number): number {
  if (deltaY === 0) return 0;
  return (
    Math.sign(-deltaY) *
    Math.min(MAP_ZOOM_STEP, Math.max(0.08, Math.abs(deltaY) * 0.0015))
  );
}

export const INITIAL_MAP_VIEWPORT: MapViewportState = {
  zoom: 1,
  tx: 0,
  ty: 0,
};

export const ATTACK_SIDE_ROTATION_DEG: Readonly<Record<string, RotationDeg>> = {
  bind: 0,
  breeze: 0,
  fracture: 0,
  lotus: 0,
  pearl: 0,
  summit: 0,
  sunset: 0,
  ascent: 90,
  haven: 90,
  split: 90,
  abyss: 90,
  corrode: 90,
  icebox: 270,
};

export function getMapRotationDeg(
  mapId: string,
  side: MapSideView,
): RotationDeg {
  const base = ATTACK_SIDE_ROTATION_DEG[mapId] ?? 0;
  return side === "attack" ? base : (((base + 180) % 360) as RotationDeg);
}

export function mapToRotated(
  x: number,
  y: number,
  deg: RotationDeg,
): { x: number; y: number } {
  switch (deg) {
    case 90:
      return { x: 1 - y, y: x };
    case 180:
      return { x: 1 - x, y: 1 - y };
    case 270:
      return { x: y, y: 1 - x };
    default:
      return { x, y };
  }
}

export function rotatedToMap(
  rx: number,
  ry: number,
  deg: RotationDeg,
): { x: number; y: number } {
  switch (deg) {
    case 90:
      return { x: ry, y: 1 - rx };
    case 180:
      return { x: 1 - rx, y: 1 - ry };
    case 270:
      return { x: 1 - ry, y: rx };
    default:
      return { x: rx, y: ry };
  }
}

export function clampViewportPan(
  tx: number,
  ty: number,
  zoom: number,
): { tx: number; ty: number } {
  const minOffset = Math.min(0, 1 - zoom);
  return {
    tx: Math.max(minOffset, Math.min(0, tx)),
    ty: Math.max(minOffset, Math.min(0, ty)),
  };
}

export function zoomViewportAtPoint(
  state: MapViewportState,
  nextZoom: number,
  vx: number,
  vy: number,
): MapViewportState {
  const zoom = Number(
    Math.max(MIN_MAP_ZOOM, Math.min(MAX_MAP_ZOOM, nextZoom)).toFixed(2),
  );
  if (zoom <= MIN_MAP_ZOOM) {
    return { zoom: 1, tx: 0, ty: 0 };
  }
  const rx = (vx - state.tx) / state.zoom;
  const ry = (vy - state.ty) / state.zoom;
  const rawTx = vx - rx * zoom;
  const rawTy = vy - ry * zoom;
  const clamped = clampViewportPan(rawTx, rawTy, zoom);
  return {
    zoom,
    tx: clamped.tx,
    ty: clamped.ty,
  };
}

function clampUnit(value: number): number {
  return Math.max(0, Math.min(1, Number(value.toFixed(4))));
}

export function viewportToMapCoords(
  vx: number,
  vy: number,
  viewport: MapViewportState,
  deg: RotationDeg,
): { x: number; y: number } {
  const rx = (vx - viewport.tx) / viewport.zoom;
  const ry = (vy - viewport.ty) / viewport.zoom;
  const mapped = rotatedToMap(rx, ry, deg);
  return {
    x: clampUnit(mapped.x),
    y: clampUnit(mapped.y),
  };
}
