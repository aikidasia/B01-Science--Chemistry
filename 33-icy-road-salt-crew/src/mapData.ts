import { Point2D, RoadZoneConfig, ShiftConfig } from './types';

export const WORLD_WIDTH = 1280;
export const WORLD_HEIGHT = 720;

export const DEPOT_POS: Point2D = { x: 162, y: 538 };

export const ROAD_ZONES: RoadZoneConfig[] = [
  {
    id: 'valley',
    name: 'Valley Connector',
    shortName: 'Valley Rt. 12',
    isBridge: false,
    elevation: 'valley',
    points: [
      { x: 245, y: 495 },
      { x: 375, y: 492 },
      { x: 515, y: 504 },
      { x: 660, y: 505 },
    ],
    badgePos: { x: 455, y: 540 },
    dispatchTarget: { x: 455, y: 498 },
    initialTemp: -3.2,
    minTemp: -7.5,
  },
  {
    id: 'pine_ridge',
    name: 'Pine Ridge Curve',
    shortName: 'Pine Ridge',
    isBridge: false,
    elevation: 'mid',
    points: [
      { x: 245, y: 495 },
      { x: 165, y: 435 },
      { x: 155, y: 335 },
      { x: 225, y: 235 },
    ],
    badgePos: { x: 245, y: 355 },
    dispatchTarget: { x: 162, y: 355 },
    initialTemp: -6.4,
    minTemp: -11.5,
  },
  {
    id: 'switchbacks',
    name: 'Timberline Switchbacks',
    shortName: 'Switchbacks',
    isBridge: false,
    elevation: 'high',
    points: [
      { x: 225, y: 235 },
      { x: 355, y: 195 },
      { x: 485, y: 265 },
      { x: 605, y: 225 },
      { x: 720, y: 292 },
    ],
    badgePos: { x: 470, y: 175 },
    dispatchTarget: { x: 485, y: 258 },
    initialTemp: -10.5,
    minTemp: -15.0,
  },
  {
    id: 'gorge_bridge',
    name: 'Gorge Arch Bridge',
    shortName: 'Gorge Bridge',
    isBridge: true,
    elevation: 'high',
    points: [
      { x: 720, y: 292 },
      { x: 838, y: 292 },
      { x: 960, y: 292 },
    ],
    badgePos: { x: 840, y: 228 },
    dispatchTarget: { x: 840, y: 292 },
    initialTemp: -11.2,
    minTemp: -18.0,
  },
  {
    id: 'summit_pass',
    name: 'Summit Tunnel Pass',
    shortName: 'Summit Pass',
    isBridge: false,
    elevation: 'mid',
    points: [
      { x: 960, y: 292 },
      { x: 1095, y: 335 },
      { x: 1110, y: 455 },
      { x: 990, y: 508 },
      { x: 835, y: 510 },
      { x: 660, y: 505 },
    ],
    badgePos: { x: 1055, y: 430 },
    dispatchTarget: { x: 1085, y: 425 },
    initialTemp: -7.2,
    minTemp: -16.0,
  },
];

/** Ordered closed loop of waypoints for civilian cars circulating clockwise */
export function buildTrafficLoop(): { x: number; y: number; zoneId: string }[] {
  const loop: { x: number; y: number; zoneId: string }[] = [];
  const pushZone = (zoneId: string, reverse = false) => {
    const z = ROAD_ZONES.find((r) => r.id === zoneId);
    if (!z) return;
    const pts = reverse ? [...z.points].reverse() : z.points;
    for (let i = 0; i < pts.length; i++) {
      const p = pts[i];
      if (loop.length > 0) {
        const last = loop[loop.length - 1];
        if (Math.hypot(last.x - p.x, last.y - p.y) < 4) continue;
      }
      loop.push({ x: p.x, y: p.y, zoneId: z.id });
    }
  };
  // Clockwise: Pine Ridge (up) -> Switchbacks (east) -> Gorge Bridge (east) -> Summit Pass (south-west) -> Valley (west)
  pushZone('pine_ridge', false);
  pushZone('switchbacks', false);
  pushZone('gorge_bridge', false);
  pushZone('summit_pass', false);
  pushZone('valley', true);
  return loop;
}

/** Decorative snow-laden pine clusters placed off-road and off-river */
export const PINE_CLUSTERS: { x: number; y: number; scale: number; rot: number }[] = [
  { x: 82, y: 195, scale: 0.42, rot: 0.2 },
  { x: 90, y: 525, scale: 0.46, rot: 1.1 },
  { x: 355, y: 365, scale: 0.44, rot: 2.3 },
  { x: 565, y: 380, scale: 0.48, rot: 0.7 },
  { x: 660, y: 155, scale: 0.4, rot: 1.9 },
  { x: 1015, y: 175, scale: 0.45, rot: 2.8 },
  { x: 1185, y: 245, scale: 0.42, rot: 0.5 },
  { x: 1185, y: 535, scale: 0.44, rot: 1.4 },
  { x: 965, y: 405, scale: 0.36, rot: 2.1 },
];

export const SHIFTS: ShiftConfig[] = [
  {
    index: 1,
    name: 'Early Flurries',
    durationSec: 55,
    startingBudget: 680,
    truckCount: 2,
    dilutionRate: 0.26,
    initialTemps: {
      valley: -3.2,
      pine_ridge: -6.4,
      switchbacks: -10.5,
      gorge_bridge: -8.5,
      summit_pass: -5.8,
    },
    tempDropEvents: [
      {
        timeSec: 20,
        deltaC: -2.0,
        message: 'Cold gust sweeping down the ridge! Road temps dropping 2°C.',
      },
    ],
    blackIceEvents: [
      {
        timeSec: 32,
        zoneId: 'gorge_bridge',
        tempC: -12.8,
        message: 'BLACK ICE on Gorge Arch Bridge! Dispatch CaCl₂ or MgCl₂ (i=3)!',
      },
    ],
  },
  {
    index: 2,
    name: 'Mountain Cold Front',
    durationSec: 65,
    startingBudget: 860,
    truckCount: 3,
    dilutionRate: 0.34,
    initialTemps: {
      valley: -4.0,
      pine_ridge: -8.2,
      switchbacks: -12.4,
      gorge_bridge: -11.0,
      summit_pass: -8.8,
    },
    tempDropEvents: [
      {
        timeSec: 18,
        deltaC: -2.5,
        message: 'Arctic front arriving! High passes plunging toward −14°C!',
      },
      {
        timeSec: 44,
        deltaC: -1.8,
        message: 'Temperatures dipping again — watch your budget on Valley Rt. 12!',
      },
    ],
    blackIceEvents: [
      {
        timeSec: 25,
        zoneId: 'gorge_bridge',
        tempC: -14.2,
        message: 'BLACK ICE on Gorge Arch Bridge (−14°C)! Need i=3 brine immediately!',
      },
      {
        timeSec: 48,
        zoneId: 'switchbacks',
        tempC: -13.6,
        message: 'Flash freeze on Timberline Switchbacks! Send CaCl₂ or MgCl₂!',
      },
    ],
  },
  {
    index: 3,
    name: 'Midnight Blizzard',
    durationSec: 75,
    startingBudget: 1080,
    truckCount: 3,
    dilutionRate: 0.42,
    initialTemps: {
      valley: -4.2,
      pine_ridge: -9.0,
      switchbacks: -13.4,
      gorge_bridge: -14.5,
      summit_pass: -11.5,
    },
    tempDropEvents: [
      {
        timeSec: 16,
        deltaC: -2.5,
        message: 'Blizzard peak! Deep freeze hitting all mountain passes!',
      },
      {
        timeSec: 42,
        deltaC: -2.0,
        message: 'Whiteout windchill! Bridge and Summit dropping below −16°C!',
      },
    ],
    blackIceEvents: [
      {
        timeSec: 22,
        zoneId: 'gorge_bridge',
        tempC: -16.8,
        message: 'SEVERE BLACK ICE on Gorge Bridge (−16.8°C)! Use MgCl₂ fast brine!',
      },
      {
        timeSec: 46,
        zoneId: 'summit_pass',
        tempC: -15.6,
        message: 'BLACK ICE on Summit Tunnel Pass! Cars slipping — send i=3 now!',
      },
      {
        timeSec: 60,
        zoneId: 'gorge_bridge',
        tempC: -17.4,
        message: 'Final gust! Gorge Bridge glazing over at −17.4°C — hold the line!',
      },
    ],
  },
];
