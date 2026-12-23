import { useEffect, useRef, useState } from "react";
import * as THREE from "three";
import { EffectComposer } from "three/addons/postprocessing/EffectComposer.js";
import { RenderPass } from "three/addons/postprocessing/RenderPass.js";
import { UnrealBloomPass } from "three/addons/postprocessing/UnrealBloomPass.js";
import { OutputPass } from "three/addons/postprocessing/OutputPass.js";
import { GLTFLoader } from "three/addons/loaders/GLTFLoader.js";
import { MeshoptDecoder } from "three/addons/libs/meshopt_decoder.module.js";
import { downloadResume, fireConfetti } from "../components/layout/extra";
import { setRainAmbience, soundEngine } from "./audio";
import { buildCityWorld, buildHumanMesh, buildVehicleMesh } from "./builders";
import {
  DISTRICTS,
  INTERACTIVE_BUILDINGS,
  MISSIONS,
  ORB_COORDS,
  VEHICLE_TEMPLATES,
} from "./cityData";

const SAVE_KEY = "rahman_city_save_v1";

const MISSION_TYPE_META = {
  story: { label: "STORY", color: "#22c55e" },
  taxi: { label: "TAXI", color: "#facc15" },
  delivery: { label: "DELIVERY", color: "#f97316" },
  racing: { label: "RACING", color: "#00f0ff" },
  exploration: { label: "EXPLORATION", color: "#c084fc" },
};

const NAVIGATION_AREAS = [
  { id: "east", title: "Vice Beach", districts: ["beach", "hospital", "police", "entertainment", "mall"] },
  { id: "bay", title: "Bay Islands", districts: ["starfish", "prawn", "suburbs"] },
  { id: "west", title: "Mainland", districts: ["downtown", "railway", "residential", "market", "industrial", "harbour", "airport"] },
];

function createCityRouteGraph() {
  const nodes = new Map();
  const edges = new Map();
  const keyFor = (x, z) => `${x},${z}`;
  const addNode = (x, z) => {
    const id = keyFor(x, z);
    if (!nodes.has(id)) {
      nodes.set(id, { id, x, z });
      edges.set(id, []);
    }
    return id;
  };
  const connect = (a, b) => {
    const aId = addNode(a[0], a[1]);
    const bId = addNode(b[0], b[1]);
    const length = Math.hypot(a[0] - b[0], a[1] - b[1]);
    edges.get(aId).push({ id: bId, length });
    edges.get(bId).push({ id: aId, length });
  };
  const connectSeries = (points) => {
    for (let i = 1; i < points.length; i++) connect(points[i - 1], points[i]);
  };

  const westX = [-82, -55, -35];
  const westZ = [-62, -32, 0, 22, 55, 74];
  westX.forEach((x) => connectSeries(westZ.map((z) => [x, z])));
  westZ.forEach((z) => connectSeries(westX.map((x) => [x, z])));

  const eastZ = [-55, -16, 0, 28, 55];
  [46, 62].forEach((x) => connectSeries(eastZ.map((z) => [x, z])));
  [-55, -16, 28, 55].forEach((z) => connect([46, z], [62, z]));

  // Main south and central causeways connect the mainland to the beach island.
  connectSeries([[-35, 0], [-26, 0], [10, 0], [36, 0], [46, 0]]);
  connectSeries([[-35, 55], [-26, 55], [10, 55], [36, 55], [46, 55]]);
  // The north bridge links the beach road to Prawn Island.
  connectSeries([[46, -55], [36, -55], [22, -55], [10, -55]]);
  // Leaf Links has a short access road from the east beach arterial.
  connect([36, -16], [28, -26]);
  return { nodes, edges };
}

const CITY_ROUTE_GRAPH = createCityRouteGraph();

function findCityRoute(start, destination) {
  const { nodes, edges } = CITY_ROUTE_GRAPH;
  const nearestNode = (point) => {
    let bestId = null;
    let bestDistance = Infinity;
    nodes.forEach((node) => {
      const distance = Math.hypot(point.x - node.x, point.z - node.z);
      if (distance < bestDistance) {
        bestId = node.id;
        bestDistance = distance;
      }
    });
    return bestId;
  };

  const startId = nearestNode(start);
  const destinationId = nearestNode(destination);
  const distances = new Map([[startId, 0]]);
  const previous = new Map();
  const visited = new Set();
  while (visited.size < nodes.size) {
    let current = null;
    let currentDistance = Infinity;
    distances.forEach((distance, id) => {
      if (!visited.has(id) && distance < currentDistance) {
        current = id;
        currentDistance = distance;
      }
    });
    if (current === null || current === destinationId) break;
    visited.add(current);
    (edges.get(current) || []).forEach((edge) => {
      const nextDistance = currentDistance + edge.length;
      if (nextDistance < (distances.get(edge.id) ?? Infinity)) {
        distances.set(edge.id, nextDistance);
        previous.set(edge.id, current);
      }
    });
  }

  const roadPath = [];
  let cursor = destinationId;
  while (cursor) {
    roadPath.unshift(nodes.get(cursor));
    if (cursor === startId) break;
    cursor = previous.get(cursor);
  }
  if (roadPath[0]?.id !== startId) roadPath.splice(0, roadPath.length, nodes.get(startId), nodes.get(destinationId));
  const points = [start, ...roadPath.map(({ x, z }) => ({ x, z })), destination].filter((point, index, list) => {
    if (index === 0) return true;
    const prior = list[index - 1];
    return Math.hypot(point.x - prior.x, point.z - prior.z) > 0.15;
  });
  const distance = points.slice(1).reduce((total, point, index) => {
    const prior = points[index];
    return total + Math.hypot(point.x - prior.x, point.z - prior.z);
  }, 0);
  return { points, distance };
}

function routeRibbonGeometry(points, width, y, withArrows = false) {
  const vertices = [];
  const addTriangle = (a, b, c) => vertices.push(...a, ...b, ...c);
  const addQuad = (a, b, c, d) => {
    addTriangle(a, b, c);
    addTriangle(c, b, d);
  };

  for (let i = 1; i < points.length; i++) {
    const a = points[i - 1];
    const b = points[i];
    const dx = b.x - a.x;
    const dz = b.z - a.z;
    const length = Math.hypot(dx, dz);
    if (length < 0.25) continue;
    const ux = dx / length;
    const uz = dz / length;
    const px = -uz * width / 2;
    const pz = ux * width / 2;
    addQuad(
      [a.x + px, y, a.z + pz],
      [a.x - px, y, a.z - pz],
      [b.x + px, y, b.z + pz],
      [b.x - px, y, b.z - pz]
    );

    if (withArrows) {
      for (let along = 7; along < length - 1.4; along += 10) {
        const cx = a.x + ux * along;
        const cz = a.z + uz * along;
        const tip = [cx + ux * 1.05, y + 0.006, cz + uz * 1.05];
        const baseX = cx - ux * 0.75;
        const baseZ = cz - uz * 0.75;
        const left = [baseX - uz * 0.72, y + 0.006, baseZ + ux * 0.72];
        const right = [baseX + uz * 0.72, y + 0.006, baseZ - ux * 0.72];
        addTriangle(tip, left, right);
      }
    }
  }

  const geometry = new THREE.BufferGeometry();
  geometry.setAttribute("position", new THREE.Float32BufferAttribute(vertices, 3));
  geometry.computeBoundingSphere();
  return geometry;
}

function getMissionTarget(mission, stage, cpIdx) {
  if (!mission) return { x: 0, z: 0, label: "" };
  if (mission.type === "taxi" || mission.type === "delivery") {
    if (stage === "pickup") {
      return {
        x: mission.pickupX ?? mission.targetX,
        z: mission.pickupZ ?? mission.targetZ,
        label:
          mission.type === "taxi"
            ? `Pick up ${mission.passengerName || "Passenger"}`
            : `Collect ${mission.cargoName || "Cargo"}`,
      };
    }
    return {
      x: mission.dropoffX ?? mission.targetX,
      z: mission.dropoffZ ?? mission.targetZ,
      label:
        mission.type === "taxi"
          ? `Drop off ${mission.passengerName || "Passenger"}`
          : `Deliver ${mission.cargoName || "Cargo"}`,
    };
  }
  if (mission.type === "racing" && Array.isArray(mission.checkpoints) && mission.checkpoints.length) {
    const cp = mission.checkpoints[cpIdx] || mission.checkpoints[0];
    return {
      x: cp.x,
      z: cp.z,
      label: `${cp.label || `Checkpoint ${cpIdx + 1}`} (${cpIdx + 1}/${mission.checkpoints.length})`,
    };
  }
  if (mission.type === "exploration" && Array.isArray(mission.waypoints) && mission.waypoints.length) {
    const wp = mission.waypoints[cpIdx] || mission.waypoints[0];
    return {
      x: wp.x,
      z: wp.z,
      label: `${wp.label || `Waypoint ${cpIdx + 1}`} (${cpIdx + 1}/${mission.waypoints.length})`,
    };
  }
  return { x: mission.targetX, z: mission.targetZ, label: mission.desc || "Reach destination" };
}

function resolveBuildingCollisions(x, z, radius, colliders) {
  let rx = x;
  let rz = z;
  let hit = false;
  for (let i = 0; i < colliders.length; i++) {
    const c = colliders[i];
    const minX = c.minX - radius;
    const maxX = c.maxX + radius;
    const minZ = c.minZ - radius;
    const maxZ = c.maxZ + radius;
    if (rx > minX && rx < maxX && rz > minZ && rz < maxZ) {
      hit = true;
      const penLeft = rx - minX;
      const penRight = maxX - rx;
      const penTop = rz - minZ;
      const penBottom = maxZ - rz;
      const m = Math.min(penLeft, penRight, penTop, penBottom);
      if (m === penLeft) rx = minX;
      else if (m === penRight) rx = maxX;
      else if (m === penTop) rz = minZ;
      else rz = maxZ;
    }
  }
  return { x: rx, z: rz, hit };
}

function DoorIcon({ open = false, className = "h-5 w-5" }) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.8"
      strokeLinecap="round"
      strokeLinejoin="round"
      className={className}
      aria-hidden="true"
    >
      {open ? (
        <>
          <path d="M5 20h15M7 20V5.6L15 4v14.5" />
          <path d="m15 6 5-1.2v14.7L15 18" />
          <path d="M17.3 12h.1M9 8.5l4.1-.7v8.1L9 16.5z" />
        </>
      ) : (
        <>
          <path d="M5 20h14V4.8L7 6.3V20" />
          <path d="m9 8 7-1v10l-7 1zM14.2 13h.1" />
        </>
      )}
    </svg>
  );
}

function isOnDryLand(x, z) {
  if (x >= -111 && x <= -20 && z >= -90 && z <= 90) return true; // West Mainland
  if (x >= 36 && x <= 94.5 && z >= -85 && z <= 81) return true; // East Island + Golden Beach
  if (x >= -4 && x <= 24 && z >= -14 && z <= 14) return true; // Starfish Island
  if (x >= -2 && x <= 22 && z >= -67 && z <= -43) return true; // Prawn Island
  if (x >= 18 && x <= 38 && z >= -40 && z <= -12) return true; // Leaf Links Island
  if (x >= -30 && x <= -6 && z >= 67 && z <= 81) return true; // Viceport Pier
  if (x >= -26 && x <= 46 && (Math.abs(z) <= 6.8 || Math.abs(z + 55) <= 6.8 || Math.abs(z - 55) <= 6.8)) {
    return true; // 3 Connecting Bridges
  }
  return false;
}

export default function GameMode({ onExit }) {
  const mountRef = useRef(null);
  const keysRef = useRef({
    up: false,
    down: false,
    left: false,
    right: false,
    sprint: false,
    jump: false,
  });
  const interactRef = useRef(false);
  const enterRef = useRef(false);
  const talkRef = useRef(false);
  const hasStartedRef = useRef(false);

  const [started, setStarted] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);
  const [mapOpen, setMapOpen] = useState(false);
  const navigationTargetRef = useRef(null);
  const [cameraMode, setCameraMode] = useState(2); // Start close to the car, then let players pull back to the full map.
  const [timeMode, setTimeMode] = useState("sunset"); // day | sunset | night | auto
  const [weather, setWeather] = useState("clear"); // clear | rain
  const [muted, setMuted] = useState(false);

  const [cash, setCash] = useState(500);
  const [health, setHealth] = useState(100);
  const [missionIdx, setMissionIdx] = useState(0);
  const [orbsLeft, setOrbsLeft] = useState(ORB_COORDS.length);
  const [speedKmh, setSpeedKmh] = useState(0);
  const [modeLabel, setModeLabel] = useState("ON FOOT · RAHMAN");
  const [isDriving, setIsDriving] = useState(false);
  const [nearbyVehicleAction, setNearbyVehicleAction] = useState(null);
  const nearbyVehicleActionRef = useRef(null);
  const [districtName, setDistrictName] = useState("Ocean Beach · Ocean Drive & Hotels");
  const [radioStation, setRadioStation] = useState("FLASH FM");
  const [promptText, setPromptText] = useState("");
  const [dialogue, setDialogue] = useState(null);
  const [insideBuilding, setInsideBuilding] = useState(null);
  const [playerCoords, setPlayerCoords] = useState({ x: 0, z: 4 });
  const [clockLabel, setClockLabel] = useState("17:30 · Sunset");
  const [missionDist, setMissionDist] = useState(0);
  const [missionObjective, setMissionObjective] = useState("");
  const [missionTargetCoords, setMissionTargetCoords] = useState({
    x: MISSIONS[0].targetX,
    z: MISSIONS[0].targetZ,
  });
  const [navigationTargetId, setNavigationTargetId] = useState(null);
  const [routePreview, setRoutePreview] = useState({ points: [], distance: 0 });
  const [raceTimeLeft, setRaceTimeLeft] = useState(null);
  const [dashState, setDashState] = useState({ gear: "N", rpm: 0, nitro: 100 });
  const [toast, setToast] = useState("");
  const [discoveredDistrictIds, setDiscoveredDistrictIds] = useState([]);
  const discoveredDistrictsRef = useRef(new Set());
  const districtCompletionRewardRef = useRef(false);

  nearbyVehicleActionRef.current = nearbyVehicleAction;

  const simRef = useRef({
    timeMode: "sunset",
    weather: "clear",
    cameraMode: 2,
    missionIdx: 0,
    missionStage: "pickup",
    checkpointIdx: 0,
    raceTimeLeft: null,
    nitro: 100,
    insideBuilding: null,
    cash: 500,
    health: 100,
  });

  useEffect(() => {
    hasStartedRef.current = started;
  }, [started]);

  useEffect(() => {
    simRef.current.timeMode = timeMode;
  }, [timeMode]);

  useEffect(() => {
    simRef.current.weather = weather;
    setRainAmbience(weather === "rain");
  }, [weather]);

  useEffect(() => {
    simRef.current.cameraMode = cameraMode;
  }, [cameraMode]);

  useEffect(() => {
    simRef.current.missionIdx = missionIdx;
    const m = MISSIONS[missionIdx];
    simRef.current.missionStage = m && (m.type === "taxi" || m.type === "delivery") ? "pickup" : "target";
    simRef.current.checkpointIdx = 0;
    simRef.current.raceTimeLeft = m?.type === "racing" && m?.timeLimit ? m.timeLimit : null;
    setRaceTimeLeft(simRef.current.raceTimeLeft);
  }, [missionIdx]);

  useEffect(() => {
    simRef.current.insideBuilding = insideBuilding;
  }, [insideBuilding]);

  useEffect(() => {
    soundEngine.setMuted(muted);
  }, [muted]);

  const showToast = (msg) => {
    setToast(msg);
    setTimeout(() => setToast(""), 2800);
  };

  const setNavigationTarget = (id) => {
    navigationTargetRef.current = id;
    setNavigationTargetId(id);
    setMapOpen(false);
    const destination = DISTRICTS.find((district) => district.id === id);
    showToast(destination ? `Route set · ${destination.name}` : "Following active mission route");
  };

  const saveGame = () => {
    try {
      localStorage.setItem(
        SAVE_KEY,
        JSON.stringify({
          cash: simRef.current.cash,
          missionIdx: simRef.current.missionIdx,
          discoveredDistrictIds: [...discoveredDistrictsRef.current],
          districtCompletionReward: districtCompletionRewardRef.current,
          timeMode,
          weather,
        })
      );
      showToast("Game Saved ✓");
    } catch {
      showToast("Save failed");
    }
  };

  const loadGame = () => {
    try {
      const raw = localStorage.getItem(SAVE_KEY);
      if (!raw) {
        showToast("No saved game found");
        return;
      }
      const data = JSON.parse(raw);
      if (typeof data.cash === "number") {
        simRef.current.cash = data.cash;
        setCash(data.cash);
      }
      if (typeof data.missionIdx === "number") {
        setMissionIdx(Math.min(MISSIONS.length - 1, data.missionIdx));
      }
      if (Array.isArray(data.discoveredDistrictIds)) {
        const validDistricts = data.discoveredDistrictIds.filter((id) => DISTRICTS.some((district) => district.id === id));
        discoveredDistrictsRef.current = new Set(validDistricts);
        setDiscoveredDistrictIds([...discoveredDistrictsRef.current]);
      }
      districtCompletionRewardRef.current = Boolean(data.districtCompletionReward);
      if (data.timeMode) setTimeMode(data.timeMode);
      if (data.weather) setWeather(data.weather);
      showToast("Save Loaded ✓");
    } catch {
      showToast("Load failed");
    }
  };

  useEffect(() => {
    const onKeyDown = (e) => {
      const k = e.key.toLowerCase();
      const target = e.target;
      const isTypingTarget =
        target instanceof HTMLElement &&
        (target.isContentEditable || ["INPUT", "TEXTAREA", "SELECT"].includes(target.tagName));
      if (isTypingTarget && e.key !== "Escape") return;

      if (e.key === "Escape") {
        setMenuOpen((v) => !v);
        setMapOpen(false);
        return;
      }
      if (k === "m") {
        e.preventDefault();
        setMapOpen((v) => !v);
        return;
      }
      if (k === "c") {
        setCameraMode((c) => (c + 1) % 3);
        return;
      }
      if (k === "r") {
        const stations = ["FLASH FM", "FEVER 105", "WAVE 103", "V-ROCK", "RADIO OFF"];
        setRadioStation((prev) => stations[(stations.indexOf(prev) + 1) % stations.length]);
        return;
      }
      if (k === "h") {
        soundEngine.playHorn();
        return;
      }
      if (k === "f" || k === "e") {
        setStarted(true);
        if (k === "e") enterRef.current = true;
        interactRef.current = true;
      }
      if (k === "t") {
        setStarted(true);
        talkRef.current = true;
      }
      if (["w", "a", "s", "d", "arrowup", "arrowdown", "arrowleft", "arrowright", " "].includes(k)) {
        setStarted(true);
        soundEngine.init();
      }
      if (k === "w" || e.key === "ArrowUp") keysRef.current.up = true;
      if (k === "s" || e.key === "ArrowDown") keysRef.current.down = true;
      if (k === "a" || e.key === "ArrowLeft") keysRef.current.left = true;
      if (k === "d" || e.key === "ArrowRight") keysRef.current.right = true;
      if (e.key === "Shift") keysRef.current.sprint = true;
      if (e.key === " ") {
        const focusedControl =
          target instanceof HTMLElement && target.closest("button, a, [role='button']");
        if (focusedControl) return;
        e.preventDefault();
        keysRef.current.jump = true;
      }
    };

    const onKeyUp = (e) => {
      const k = e.key.toLowerCase();
      if (k === "w" || e.key === "ArrowUp") keysRef.current.up = false;
      if (k === "s" || e.key === "ArrowDown") keysRef.current.down = false;
      if (k === "a" || e.key === "ArrowLeft") keysRef.current.left = false;
      if (k === "d" || e.key === "ArrowRight") keysRef.current.right = false;
      if (e.key === "Shift") keysRef.current.sprint = false;
      if (e.key === " ") keysRef.current.jump = false;
    };

    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    window.addEventListener("keydown", onKeyDown);
    window.addEventListener("keyup", onKeyUp);
    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener("keydown", onKeyDown);
      window.removeEventListener("keyup", onKeyUp);
      soundEngine.dispose();
    };
  }, []);

  useEffect(() => {
    const container = mountRef.current;
    if (!container) return;

    let renderer;
    try {
      renderer = new THREE.WebGLRenderer({ antialias: true, powerPreference: "high-performance" });
    } catch {
      return;
    }

    const w = container.clientWidth || window.innerWidth;
    const h = container.clientHeight || window.innerHeight;
    const getPixelRatio = () => Math.min(window.devicePixelRatio || 1, window.innerWidth < 768 ? 1.5 : 2);
    renderer.setPixelRatio(getPixelRatio());
    renderer.setSize(w, h);
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.1;
    renderer.shadowMap.enabled = true;
    renderer.shadowMap.type = THREE.PCFShadowMap;
    container.appendChild(renderer.domElement);

    const scene = new THREE.Scene();
    scene.background = new THREE.Color(0x382d52);
    scene.fog = new THREE.FogExp2(0xd08b83, 0.0034);

    // A layered dusk sky and low sun create a clear cinematic horizon.
    const skyGeo = new THREE.SphereGeometry(310, 48, 32);
    const skyPositions = skyGeo.attributes.position;
    const skyColors = new Float32Array(skyPositions.count * 3);
    const zenith = new THREE.Color(0x17213e);
    const upperHaze = new THREE.Color(0x675071);
    const horizon = new THREE.Color(0xe99a80);
    const lowerHaze = new THREE.Color(0x69435a);
    for (let i = 0; i < skyPositions.count; i++) {
      const vertical = skyPositions.getY(i) / 310;
      const color = new THREE.Color();
      if (vertical > 0.16) color.copy(upperHaze).lerp(zenith, Math.min(1, (vertical - 0.16) / 0.72));
      else if (vertical >= -0.08) color.copy(horizon).lerp(upperHaze, (vertical + 0.08) / 0.24);
      else color.copy(lowerHaze).lerp(horizon, Math.min(1, (vertical + 0.36) / 0.28));
      color.toArray(skyColors, i * 3);
    }
    skyGeo.setAttribute("color", new THREE.BufferAttribute(skyColors, 3));
    const skyDome = new THREE.Mesh(skyGeo, new THREE.MeshBasicMaterial({ vertexColors: true, side: THREE.BackSide, depthWrite: false, fog: false }));
    skyDome.renderOrder = -10;
    scene.add(skyDome);

    const sunsetCanvas = document.createElement("canvas");
    sunsetCanvas.width = 256;
    sunsetCanvas.height = 256;
    const sunsetCtx = sunsetCanvas.getContext("2d");
    const sunGlow = sunsetCtx.createRadialGradient(128, 128, 8, 128, 128, 128);
    sunGlow.addColorStop(0, "rgba(255,238,204,.9)");
    sunGlow.addColorStop(0.12, "rgba(255,188,147,.58)");
    sunGlow.addColorStop(0.48, "rgba(255,139,127,.18)");
    sunGlow.addColorStop(1, "rgba(255,139,127,0)");
    sunsetCtx.fillStyle = sunGlow;
    sunsetCtx.fillRect(0, 0, 256, 256);
    const sunGlowTexture = new THREE.CanvasTexture(sunsetCanvas);
    sunGlowTexture.colorSpace = THREE.SRGBColorSpace;
    const sunGlowSprite = new THREE.Sprite(new THREE.SpriteMaterial({ map: sunGlowTexture, transparent: true, depthWrite: false, opacity: 0.9 }));
    sunGlowSprite.scale.set(108, 108, 1);
    scene.add(sunGlowSprite);
    const flareCanvas = document.createElement("canvas");
    flareCanvas.width = 512;
    flareCanvas.height = 96;
    const flareCtx = flareCanvas.getContext("2d");
    const flareGradient = flareCtx.createLinearGradient(0, 0, 512, 0);
    flareGradient.addColorStop(0, "rgba(255,178,134,0)");
    flareGradient.addColorStop(0.28, "rgba(255,178,134,0.04)");
    flareGradient.addColorStop(0.46, "rgba(255,143,157,0.3)");
    flareGradient.addColorStop(0.5, "rgba(255,239,211,0.86)");
    flareGradient.addColorStop(0.54, "rgba(255,159,130,0.3)");
    flareGradient.addColorStop(0.72, "rgba(87,207,232,0.06)");
    flareGradient.addColorStop(1, "rgba(87,207,232,0)");
    flareCtx.fillStyle = flareGradient;
    flareCtx.shadowColor = "rgba(255,190,154,.8)";
    flareCtx.shadowBlur = 18;
    flareCtx.fillRect(0, 46, 512, 4);
    flareCtx.shadowBlur = 0;
    flareCtx.fillStyle = "rgba(255,245,225,.72)";
    flareCtx.fillRect(222, 47, 68, 2);
    const flareTexture = new THREE.CanvasTexture(flareCanvas);
    flareTexture.colorSpace = THREE.SRGBColorSpace;
    const sunFlare = new THREE.Sprite(new THREE.SpriteMaterial({ map: flareTexture, transparent: true, depthWrite: false, opacity: 0.42 }));
    sunFlare.scale.set(150, 28, 1);
    scene.add(sunFlare);
    const sunDisk = new THREE.Mesh(new THREE.CircleGeometry(8.5, 64), new THREE.MeshBasicMaterial({ color: 0xffc995, side: THREE.DoubleSide, fog: false }));
    scene.add(sunDisk);

    const camera = new THREE.PerspectiveCamera(58, w / h, 0.1, 520);
    camera.position.set(62, 8, 56);

    const composer = new EffectComposer(renderer);
    composer.setPixelRatio(renderer.getPixelRatio());
    composer.setSize(w, h);
    composer.addPass(new RenderPass(scene, camera));
    composer.addPass(new UnrealBloomPass(new THREE.Vector2(w, h), 0.28, 0.55, 0.84));
    composer.addPass(new OutputPass());

    const hemi = new THREE.HemisphereLight(0xffd9c3, 0x73566d, 0.92);
    scene.add(hemi);

    const sun = new THREE.DirectionalLight(0xffc39d, 2.65);
    sun.position.set(105, 75, 75);
    sun.castShadow = true;
    sun.shadow.mapSize.width = 2048;
    sun.shadow.mapSize.height = 2048;
    sun.shadow.camera.left = -55;
    sun.shadow.camera.right = 55;
    sun.shadow.camera.top = 55;
    sun.shadow.camera.bottom = -55;
    sun.shadow.camera.near = 1;
    sun.shadow.camera.far = 180;
    sun.shadow.bias = -0.0005;
    scene.add(sun);
    scene.add(sun.target);

    const { roadMat, doorMarkers, trafficLights, streetLampBulbs, colliders = [] } = buildCityWorld(scene);

    // Rain particle system
    const rainCount = 600;
    const rainGeo = new THREE.BufferGeometry();
    const rainPositions = new Float32Array(rainCount * 3);
    for (let i = 0; i < rainCount; i++) {
      rainPositions[i * 3] = (Math.random() - 0.5) * 90;
      rainPositions[i * 3 + 1] = Math.random() * 28;
      rainPositions[i * 3 + 2] = (Math.random() - 0.5) * 90;
    }
    rainGeo.setAttribute("position", new THREE.BufferAttribute(rainPositions, 3));
    const rainPoints = new THREE.Points(
      rainGeo,
      new THREE.PointsMaterial({ color: 0x93c5fd, size: 0.25, transparent: true, opacity: 0.65 })
    );
    rainPoints.visible = false;
    scene.add(rainPoints);

    // Active Mission Beacon (Sleek Ground Ring + Floating Rotating Octahedron)
    const missionBeaconMat = new THREE.MeshBasicMaterial({
      color: 0x22c55e,
      transparent: true,
      opacity: 0.78,
      side: THREE.DoubleSide,
    });
    const missionBeacon = new THREE.Group();
    const missionRing = new THREE.Mesh(new THREE.RingGeometry(2.4, 3.1, 32), missionBeaconMat);
    missionRing.rotation.x = -Math.PI / 2;
    missionRing.position.y = 0.14;
    const missionDiamond = new THREE.Mesh(
      new THREE.OctahedronGeometry(0.85, 0),
      new THREE.MeshStandardMaterial({
        color: 0x22c55e,
        emissive: 0x22c55e,
        emissiveIntensity: 0.85,
        roughness: 0.25,
      })
    );
    missionDiamond.position.y = 2.6;
    missionBeacon.add(missionRing, missionDiamond);
    missionBeacon.position.set(MISSIONS[0].targetX, 0, MISSIONS[0].targetZ);
    scene.add(missionBeacon);

    const navigationRouteGroup = new THREE.Group();
    navigationRouteGroup.renderOrder = 5;
    scene.add(navigationRouteGroup);
    const navigationBeacon = new THREE.Group();
    const navigationBeaconRing = new THREE.Mesh(
      new THREE.RingGeometry(1.8, 2.15, 48),
      new THREE.MeshBasicMaterial({ color: 0x00f0ff, transparent: true, opacity: 0.86, side: THREE.DoubleSide })
    );
    navigationBeaconRing.rotation.x = -Math.PI / 2;
    navigationBeaconRing.position.y = 0.16;
    const navigationBeaconArrow = new THREE.Mesh(
      new THREE.ConeGeometry(0.72, 2.2, 4),
      new THREE.MeshBasicMaterial({ color: 0x00f0ff })
    );
    navigationBeaconArrow.position.y = 2.2;
    navigationBeaconArrow.rotation.y = Math.PI / 4;
    navigationBeacon.add(navigationBeaconRing, navigationBeaconArrow);
    navigationBeacon.visible = false;
    scene.add(navigationBeacon);

    // Collectible Orbs
    const orbGeo = new THREE.OctahedronGeometry(0.58, 0);
    const orbMat = new THREE.MeshStandardMaterial({ color: 0x00f0ff, emissive: 0x00f0ff, emissiveIntensity: 0.9 });
    const orbs = ORB_COORDS.map(([ox, oz], idx) => {
      const m = new THREE.Mesh(orbGeo, orbMat);
      m.position.set(ox, 1.1, oz);
      scene.add(m);
      return { mesh: m, collected: false, idx };
    });

    // Keep the avatar ready for when the player steps out of the hero car.
    const rahman = buildHumanMesh(0x18181b, 0x1e293b, true);
    rahman.group.visible = false;
    rahman.group.position.set(61.5, 0, 39.5);
    scene.add(rahman.group);

    // City Pedestrians (Sidewalk Walkers, Bus Waiters, Road Crossers, Talking Pairs)
    const peds = [];
    const pedColors = [0xff2e93, 0x00f0ff, 0xfbbf24, 0x4ade80, 0xc084fc, 0xfb923c];
    const npcLines = [
      "Welcome to Rahman City! Have you visited DEVX Tech Tower Downtown?",
      "Traffic signals actually stop cars here — watch for the red light!",
      "You can grab any taxi, bus, scooter, or bike with F!",
      "Check out Rahman International Airport on the northwest edge!",
      "Need a boost? Visit City General Hospital to restore 100% health.",
    ];
    for (let i = 0; i < 24; i++) {
      const h = buildHumanMesh(pedColors[i % pedColors.length], 0x334155, false);
      h.group.scale.setScalar(0.72);
      const isBusWaiter = i >= 20;
      const px = isBusWaiter ? 56.4 : i % 2 === 0 ? 67.2 : 56.6;
      const pz = isBusWaiter ? 21.5 + (i - 20) * 1.0 : 52 - i * 5.2;
      h.group.position.set(px, 0, pz);
      scene.add(h.group);
      peds.push({
        ...h,
        role: isBusWaiter ? "waiter" : "walker",
        x: px,
        z: pz,
        dir: i % 2 === 0 ? 1 : -1,
        speed: isBusWaiter ? 0 : 1.7 + (i % 3) * 0.4,
        phase: i,
        line: npcLines[i % npcLines.length],
      });
    }

    // 6 Road-Crossing NPCs at Valid Island Crosswalks
    const crosserSpecs = [
      { x: 56.8, z: -10.8, axis: "x", min: 56.8, max: 67.2, dir: 1, line: "Always look both ways before crossing Ocean Beach Blvd!" },
      { x: 67.2, z: 22.8, axis: "x", min: 56.8, max: 67.2, dir: -1, line: "Just finished a shift at Ocean Beach Hospital!" },
      { x: 56.8, z: 49.8, axis: "x", min: 56.8, max: 67.2, dir: 1, line: "Ocean View Hotel is just ahead on Ocean Drive." },
      { x: -60.2, z: -56.8, axis: "x", min: -60.2, max: -49.8, dir: 1, line: "Heading over to DEVX Downtown Tower!" },
      { x: -49.8, z: -5.2, axis: "x", min: -60.2, max: -49.8, dir: -1, line: "Zebra crosswalks keep pedestrians safe in Little Havana." },
      { x: -60.2, z: 16.8, axis: "x", min: -60.2, max: -49.8, dir: 1, line: "Little Haiti Bazaar has the best tech deals in town." },
    ];
    crosserSpecs.forEach((cs, idx) => {
      const h = buildHumanMesh(pedColors[(idx + 2) % pedColors.length], 0x1e293b, false);
      h.group.scale.setScalar(0.72);
      h.group.position.set(cs.x, 0, cs.z);
      scene.add(h.group);
      peds.push({
        ...h,
        role: "crosser",
        x: cs.x,
        z: cs.z,
        min: cs.min,
        max: cs.max,
        dir: cs.dir,
        speed: 1.55 + (idx % 2) * 0.25,
        phase: idx * 1.3,
        line: cs.line,
      });
    });

    // 3 Talking NPC Pairs (6 NPCs on Valid Island Sidewalks)
    const talkingPairs = [
      {
        ax: 56.6,
        az: 34.0,
        bx: 56.6,
        bz: 35.4,
        lineA: "Did you see Rahman's Vice Supercar? Thing flies!",
        lineB: "Yeah! I heard it was tuned over at Sunshine Autos.",
      },
      {
        ax: -49.6,
        az: 14.0,
        bx: -49.6,
        bz: 15.4,
        lineA: "Little Haiti Bazaar has fresh cyber visors in stock today.",
        lineB: "Nice, let's grab espresso at Little Havana Cafe right after.",
      },
      {
        ax: -49.6,
        az: -26.0,
        bx: -49.6,
        bz: -24.6,
        lineA: "DJ Nova is headlining at Malibu Neon Club tonight!",
        lineB: "Can't wait — the neon skyline looks unreal after sunset.",
      },
    ];
    talkingPairs.forEach((tp, idx) => {
      const a = buildHumanMesh(pedColors[(idx * 2) % pedColors.length], 0x334155, false);
      a.group.scale.setScalar(0.72);
      a.group.position.set(tp.ax, 0, tp.az);
      a.group.rotation.y = Math.PI;
      scene.add(a.group);
      peds.push({ ...a, role: "talker", x: tp.ax, z: tp.az, dir: 1, speed: 0, phase: idx, line: tp.lineA });

      const b = buildHumanMesh(pedColors[(idx * 2 + 1) % pedColors.length], 0x1e293b, false);
      b.group.scale.setScalar(0.72);
      b.group.position.set(tp.bx, 0, tp.bz);
      b.group.rotation.y = 0;
      scene.add(b.group);
      peds.push({ ...b, role: "talker", x: tp.bx, z: tp.bz, dir: -1, speed: 0, phase: idx + 1.5, line: tp.lineB });
    });

    // 10 Drivable & AI Traffic Vehicles (Cars, Taxis, Motorcycles, Scooters, Buses, Trucks, Police)
    const vehicles = [];
    const spawnSpecs = [
      { ...VEHICLE_TEMPLATES[0], x: 34, z: 0, startAngle: Math.PI / 2, axis: null, dir: -1, aiSpeed: 0, hijacked: true }, // Hero Infernus on the Starfish causeway
      { ...VEHICLE_TEMPLATES[1], x: 64.2, z: 10, axis: "z", dir: -1, aiSpeed: 9.5, minBound: -74, maxBound: 66 }, // East Island Taxi
      { ...VEHICLE_TEMPLATES[2], x: 59.8, z: -30, axis: "z", dir: 1, aiSpeed: 12.5, minBound: -74, maxBound: 66 }, // East Island Bike
      { ...VEHICLE_TEMPLATES[3], x: 48.2, z: 18, axis: "z", dir: -1, aiSpeed: 8.2, minBound: -74, maxBound: 66 }, // Washington Ave Scooter
      { ...VEHICLE_TEMPLATES[4], x: -8, z: 2.2, axis: "x", dir: 1, aiSpeed: 8.0, minBound: -78, maxBound: 40 }, // West end of Starfish Bridge
      { ...VEHICLE_TEMPLATES[5], x: -37.2, z: 40, axis: "z", dir: 1, aiSpeed: 7.8, minBound: -70, maxBound: 72 }, // Viceport Truck
      { ...VEHICLE_TEMPLATES[6], x: -57.2, z: -20, axis: "z", dir: 1, aiSpeed: 11.5, minBound: -70, maxBound: 72 }, // Downtown VCPD Cruiser
      { ...VEHICLE_TEMPLATES[1], x: -52.8, z: 12, axis: "z", dir: -1, aiSpeed: 9.0, minBound: -70, maxBound: 72 }, // Little Haiti Taxi
      { ...VEHICLE_TEMPLATES[2], x: 10, z: -52.8, axis: "x", dir: 1, aiSpeed: 13.0, minBound: -18, maxBound: 66 }, // Prawn Bridge & East z=-55 Bike
      { ...VEHICLE_TEMPLATES[4], x: -52.8, z: -45, axis: "z", dir: -1, aiSpeed: 7.6, minBound: -70, maxBound: 72 }, // Downtown Bus
      { ...VEHICLE_TEMPLATES[7], x: 34, z: 3.6, startAngle: Math.PI / 2, axis: null, dir: -1, aiSpeed: 0, hijacked: false }, // Parked BMW beside the starter Infernus
    ];

    spawnSpecs.forEach((sp, idx) => {
      const m = buildVehicleMesh(sp.kind, sp.primary, sp.accent);
      const ang = Number.isFinite(sp.startAngle)
        ? sp.startAngle
        : !sp.axis
        ? 0
        : sp.axis === "z"
        ? sp.dir === -1
          ? 0
          : Math.PI
        : sp.dir === 1
        ? -Math.PI / 2
        : Math.PI / 2;
      m.root.position.set(sp.x, 0, sp.z);
      if (idx === 0) m.root.scale.setScalar(1.55);
      else if (sp.kind === "bmw") m.root.scale.setScalar(1.4);
      m.root.visible = idx === 0;
      m.root.rotation.y = ang;
      scene.add(m.root);
      vehicles.push({
        id: `v-${idx}`,
        ...sp,
        mesh: m,
        angle: ang,
        speed: sp.aiSpeed,
        vx: 0,
        vz: 0,
        spinVel: 0,
        hijacked: Boolean(sp.hijacked),
        doorOpen: false,
      });
    });

    const bmwVehicle = vehicles.find((vehicle) => vehicle.kind === "bmw");
    let sceneDisposed = false;
    if (bmwVehicle) {
      const bmwLoader = new GLTFLoader();
      bmwLoader.setMeshoptDecoder(MeshoptDecoder);
      bmwLoader.load(
        "/models/bmw-m4.web.glb",
        (gltf) => {
          if (sceneDisposed) return;
          const model = gltf.scene;
          model.rotation.y = Math.PI; // The source model's grille faces +Z; the driving rig faces -Z.
          model.updateMatrixWorld(true);
          const sourceBounds = new THREE.Box3().setFromObject(model);
          const sourceSize = sourceBounds.getSize(new THREE.Vector3());
          const carLength = Math.max(sourceSize.x, sourceSize.z);
          const modelScale = 4.15 / Math.max(carLength, 0.001);
          model.scale.setScalar(modelScale);
          model.updateMatrixWorld(true);
          const scaledBounds = new THREE.Box3().setFromObject(model);
          const scaledCenter = scaledBounds.getCenter(new THREE.Vector3());
          model.position.x -= scaledCenter.x;
          model.position.z -= scaledCenter.z;
          model.position.y -= scaledBounds.min.y;

          model.traverse((part) => {
            if (!part.isMesh) return;
            part.castShadow = true;
            part.receiveShadow = true;
            const recolor = (material) => {
              const copy = material.clone();
              if (/body|paint|zx1/i.test(copy.name)) {
                copy.map = null;
                copy.color.setHex(0x2e8fff);
                copy.metalness = 0.72;
                copy.roughness = 0.24;
                copy.clearcoat = 0.9;
                copy.clearcoatRoughness = 0.18;
                copy.needsUpdate = true;
              }
              return copy;
            };
            part.material = Array.isArray(part.material)
              ? part.material.map(recolor)
              : recolor(part.material);
          });

          const driverDoor = bmwVehicle.mesh.doors[0]?.pivot;
          bmwVehicle.mesh.root.remove(bmwVehicle.mesh.body);
          bmwVehicle.mesh.wheels.forEach((wheel) => bmwVehicle.mesh.root.remove(wheel));
          bmwVehicle.mesh.wheels = [];
          bmwVehicle.mesh.root.add(model);
          if (driverDoor) bmwVehicle.mesh.root.add(driverDoor);
          bmwVehicle.mesh.body = model;
        },
        undefined,
        () => {
          // Keep the built-in BMW fallback if the optional model asset is unavailable.
        }
      );
    }

    // Neon launch pad gives the hero car a clear toy-scale focal point.
    const heroPad = new THREE.Group();
    heroPad.position.set(34, 0, 0);
    const padDisc = new THREE.Mesh(
      new THREE.CircleGeometry(2.75, 64),
      new THREE.MeshBasicMaterial({ color: 0x6f376f, transparent: true, opacity: 0.28, side: THREE.DoubleSide })
    );
    padDisc.rotation.x = -Math.PI / 2;
    padDisc.position.y = 0.095;
    const padOuter = new THREE.Mesh(
      new THREE.RingGeometry(3.05, 3.22, 64),
      new THREE.MeshBasicMaterial({ color: 0xff76bd, transparent: true, opacity: 0.9, side: THREE.DoubleSide })
    );
    padOuter.rotation.x = -Math.PI / 2;
    padOuter.position.y = 0.12;
    const padInner = new THREE.Mesh(
      new THREE.RingGeometry(2.72, 2.8, 64),
      new THREE.MeshBasicMaterial({ color: 0x66e6ff, transparent: true, opacity: 0.74, side: THREE.DoubleSide })
    );
    padInner.rotation.x = -Math.PI / 2;
    padInner.position.y = 0.13;
    heroPad.add(padDisc, padOuter, padInner);
    scene.add(heroPad);

    // Crash Sparks Pool (3D glowing impact particles)
    const sparks = Array.from({ length: 18 }, () => {
      const sp = new THREE.Mesh(
        new THREE.BoxGeometry(0.18, 0.18, 0.18),
        new THREE.MeshBasicMaterial({ color: 0xfacc15 })
      );
      sp.visible = false;
      scene.add(sp);
      return { mesh: sp, vx: 0, vy: 0, vz: 0, life: 0 };
    });

    const spawnCrashSparks = (cx, cz) => {
      sparks.forEach((s) => {
        s.mesh.position.set(cx, 0.85, cz);
        s.mesh.visible = true;
        s.vx = (Math.random() - 0.5) * 14;
        s.vy = 3 + Math.random() * 6;
        s.vz = (Math.random() - 0.5) * 14;
        s.life = 0.45 + Math.random() * 0.25;
      });
    };

    const getVehRadius = (kind) =>
      kind === "bus" || kind === "truck" ? 2.35 : kind === "motorcycle" || kind === "scooter" ? 1.05 : 1.75;

    // Start in the Infernus so the world opens on the car, like a miniature portfolio diorama.
    let activeVehicleIdx = 0;
    let playerX = vehicles[0].x;
    let playerY = 0;
    let playerZ = vehicles[0].z;
    let vy = 0;
    let playerAngle = vehicles[0].angle;
    let playerSpeed = 0;
    let walkPhase = 0;
    let collectedCount = 0;
    let dayTime = 11.5; // Bright Sunny Vice City Day
    let crashShake = 0;
    let lastCrashTime = 0;
    let lastSafeX = vehicles[0].x;
    let lastSafeZ = vehicles[0].z;
    let lastHudSync = -1;
    let lastPromptText = "";
    let camYawOffset = 0;
    let draggingCam = false;
    let lastDragX = 0;
    setIsDriving(true);
    setModeLabel(vehicles[0].name);

    const onMouseDown = (e) => {
      draggingCam = true;
      lastDragX = e.clientX;
    };
    const onMouseMove = (e) => {
      if (!draggingCam) return;
      camYawOffset -= (e.clientX - lastDragX) * 0.006;
      lastDragX = e.clientX;
    };
    const onMouseUp = () => {
      draggingCam = false;
    };
    renderer.domElement.addEventListener("pointerdown", onMouseDown);
    window.addEventListener("pointermove", onMouseMove);
    window.addEventListener("pointerup", onMouseUp);

    const addCash = (amt) => {
      simRef.current.cash += amt;
      setCash(simRef.current.cash);
    };

    const onResize = () => {
      const nw = container.clientWidth || window.innerWidth;
      const nh = container.clientHeight || window.innerHeight;
      camera.aspect = nw / nh;
      camera.fov = nw / nh < 0.72 ? 70 : nw / nh < 1.05 ? 64 : 58;
      camera.updateProjectionMatrix();
      renderer.setPixelRatio(getPixelRatio());
      renderer.setSize(nw, nh);
      composer.setSize(nw, nh);
    };
    window.addEventListener("resize", onResize);
    const resizeObserver = new ResizeObserver(onResize);
    resizeObserver.observe(container);

    let raf = 0;
    const timer = new THREE.Timer();
    timer.connect(document);
    const gpPrevButtons = {};
    let lastRouteKey = "";
    let lastRouteRefresh = -Infinity;
    let lastRouteStart = { x: Infinity, z: Infinity };

    const paintNavigationRoute = (points, color) => {
      while (navigationRouteGroup.children.length) {
        const child = navigationRouteGroup.children[0];
        navigationRouteGroup.remove(child);
        child.geometry?.dispose();
        child.material?.dispose();
      }
      [
        { width: 1.25, color: 0x11141f, opacity: 0.76, arrows: false, y: 0.19 },
        { width: 0.48, color, opacity: 0.96, arrows: false, y: 0.205 },
        { width: 0.1, color: 0xffffff, opacity: 0.9, arrows: true, y: 0.218 },
      ].forEach((layer) => {
        const mesh = new THREE.Mesh(
          routeRibbonGeometry(points, layer.width, layer.y, layer.arrows),
          new THREE.MeshBasicMaterial({
            color: layer.color,
            transparent: true,
            opacity: layer.opacity,
            side: THREE.DoubleSide,
            depthWrite: false,
            toneMapped: false,
          })
        );
        mesh.renderOrder = 6;
        mesh.frustumCulled = false;
        navigationRouteGroup.add(mesh);
      });
    };

    const animate = (timestamp) => {
      timer.update(timestamp);
      const dt = Math.min(timer.getDelta(), 0.05);
      const t = timer.getElapsed();
      const keys = keysRef.current;
      const showCityLife = hasStartedRef.current;
      peds.forEach((ped) => {
        ped.group.visible = showCityLife;
      });
      vehicles.forEach((vehicle, idx) => {
        vehicle.mesh.root.visible = showCityLife || idx === activeVehicleIdx;
        vehicle.mesh.doors.forEach(({ pivot, side }) => {
          const targetAngle = vehicle.doorOpen ? side * 1.05 : 0;
          pivot.rotation.y += (targetAngle - pivot.rotation.y) * Math.min(1, dt * 8);
        });
        vehicle.mesh.doorPrompts.forEach(({ openDoorPrompt, closeDoorPrompt, enterBMWPrompt }) => {
          const promptDistance = Math.hypot(playerX - vehicle.x, playerZ - vehicle.z);
          const showPrompt =
            showCityLife &&
            activeVehicleIdx === null &&
            !simRef.current.insideBuilding &&
            vehicle.kind === "bmw" &&
            promptDistance < 10;
          openDoorPrompt.visible = showPrompt && !vehicle.doorOpen;
          closeDoorPrompt.visible = showPrompt && vehicle.doorOpen;
          enterBMWPrompt.visible = showPrompt && vehicle.doorOpen;
          [openDoorPrompt, closeDoorPrompt, enterBMWPrompt].forEach((sprite) => {
            sprite.position.y = sprite.userData.baseY + Math.sin(t * 3.4) * 0.07;
          });
        });
      });

      // Poll Gamepad Controller alongside Keyboard/Touch
      let gpUp = false;
      let gpDown = false;
      let gpLeft = false;
      let gpRight = false;
      let gpSprint = false;
      let gpJump = false;
      const gamepads = navigator.getGamepads ? navigator.getGamepads() : [];
      const gp = Array.from(gamepads || []).find((g) => g && g.connected);
      if (gp) {
        const axX = gp.axes[0] || 0;
        const axY = gp.axes[1] || 0;
        const rt = gp.buttons[7]?.value || 0;
        const lt = gp.buttons[6]?.value || 0;
        if (axX < -0.22 || gp.buttons[14]?.pressed) gpLeft = true;
        if (axX > 0.22 || gp.buttons[15]?.pressed) gpRight = true;
        if (axY < -0.22 || rt > 0.25 || gp.buttons[12]?.pressed) gpUp = true;
        if (axY > 0.22 || lt > 0.25 || gp.buttons[13]?.pressed) gpDown = true;
        if (gp.buttons[0]?.pressed || gp.buttons[10]?.pressed) gpSprint = true;
        if (gp.buttons[0]?.pressed) gpJump = true;

        const justPressed = (idx) => {
          const pressed = Boolean(gp.buttons[idx]?.pressed);
          const was = Boolean(gpPrevButtons[idx]);
          gpPrevButtons[idx] = pressed;
          return pressed && !was;
        };
        if (justPressed(3) || justPressed(1)) {
          setStarted(true);
          soundEngine.init();
          if (activeVehicleIdx === null && nearbyVehicleActionRef.current?.doorOpen) enterRef.current = true;
          else interactRef.current = true;
        }
        if (justPressed(2)) {
          setStarted(true);
          soundEngine.init();
          if (activeVehicleIdx === null) talkRef.current = true;
          else soundEngine.playHorn();
        }
        if (justPressed(4)) setCameraMode((c) => (c + 1) % 3);
        if (justPressed(8)) setMapOpen((v) => !v);
        if (justPressed(9)) setMenuOpen((v) => !v);
        if (gpUp || gpDown || gpLeft || gpRight) {
          setStarted(true);
          soundEngine.init();
        }
      }

      const effUp = keys.up || gpUp;
      const effDown = keys.down || gpDown;
      const effLeft = keys.left || gpLeft;
      const effRight = keys.right || gpRight;
      const effSprint = keys.sprint || gpSprint;
      const effJump = keys.jump || gpJump;

      // World Simulation: Day/Night Cycle
      if (simRef.current.timeMode === "auto") {
        dayTime = (dayTime + dt * 0.18) % 24;
      } else if (simRef.current.timeMode === "day") {
        dayTime = 12;
      } else if (simRef.current.timeMode === "sunset") {
        dayTime = 17.8;
      } else {
        dayTime = 23;
      }

      const isNight = dayTime < 6 || dayTime > 19.5;
      const isSunset = dayTime >= 16.5 && dayTime <= 19.5;
      const skyHex = isNight ? 0x17192d : isSunset ? 0x594564 : 0x8fc4d6;
      const fogHex = isNight ? 0x27283a : isSunset ? 0xc88983 : 0xa8c8c8;
      scene.background.setHex(skyHex);
      scene.fog.color.setHex(fogHex);
      skyDome.position.set(playerX, 0, playerZ);
      skyDome.material.color.setHex(isNight ? 0x6874aa : isSunset ? 0xffffff : 0xc8e9ff);
      sunDisk.visible = !isNight;
      sunGlowSprite.visible = !isNight;
      sunFlare.visible = isSunset;
      const sunDistance = 225;
      const skyYaw = playerAngle + camYawOffset;
      const skyMode = simRef.current.cameraMode;
      const skyFollowDist = skyMode === 1 ? 20 : skyMode === 2 ? 11 : activeVehicleIdx !== null ? 19 : 24;
      const skyCameraSide = skyMode === 1 ? 0 : activeVehicleIdx !== null ? 4.5 : 3.5;
      const skySideRatio = skyCameraSide / skyFollowDist;
      const sunX = playerX - (Math.sin(skyYaw) + Math.cos(skyYaw) * skySideRatio) * sunDistance;
      const sunZ = playerZ - (Math.cos(skyYaw) - Math.sin(skyYaw) * skySideRatio) * sunDistance;
      const sunHeight = skyMode === 1 ? 62 : 24;
      sunDisk.position.set(sunX, sunHeight, sunZ);
      sunGlowSprite.position.set(sunX, sunHeight, sunZ + 1.2);
      sunFlare.position.set(sunX, sunHeight, sunZ + 2.1);
      sun.color.setHex(isNight ? 0x9ba8d4 : isSunset ? 0xffb17d : 0xffe2bd);
      sun.intensity = isNight ? 0.48 : isSunset ? 2.25 : 2.35;
      sun.position.set(playerX + 45, 75, playerZ + 35);
      sun.target.position.set(playerX, 0, playerZ);
      sun.target.updateMatrixWorld();
      hemi.color.setHex(isNight ? 0x8798c9 : isSunset ? 0xffc49a : 0xd9edff);
      hemi.groundColor.setHex(isNight ? 0x29253c : isSunset ? 0x8f5d56 : 0xb18c69);
      hemi.intensity = isNight ? 0.62 : isSunset ? 0.96 : 1.12;
      streetLampBulbs.forEach((b) => {
        b.color.setHex(isNight || isSunset ? 0xfef08a : 0x94a3b8);
      });
      const shouldSyncHud = t - lastHudSync >= 0.1;
      if (shouldSyncHud) {
        lastHudSync = t;
        setClockLabel(
          `${String(Math.floor(dayTime)).padStart(2, "0")}:${String(Math.floor((dayTime % 1) * 60)).padStart(2, "0")} · ${
            isNight ? "Night" : isSunset ? "Sunset" : "Day"
          }`
        );
      }

      // Weather & Wet Roads
      const isRaining = simRef.current.weather === "rain";
      rainPoints.visible = isRaining;
      roadMat.roughness = isRaining ? 0.18 : 0.78;
      roadMat.metalness = isRaining ? 0.65 : 0.1;
      if (isRaining) {
        rainPoints.position.set(playerX, 0, playerZ);
        const arr = rainPoints.geometry.attributes.position.array;
        for (let i = 1; i < arr.length; i += 3) {
          arr[i] -= 28 * dt;
          if (arr[i] < 0) arr[i] = 26;
        }
        rainPoints.geometry.attributes.position.needsUpdate = true;
      }

      // Staggered Traffic Lights Cycle (Green -> Yellow -> Red)
      trafficLights.forEach((tl, idx) => {
        const phase = Math.floor((t + idx * 3) / 6) % 3; // 0: Green, 1: Yellow, 2: Red
        tl.phase = phase;
        tl.bulbMat.color.setHex(phase === 0 ? 0x22c55e : phase === 1 ? 0xfacc15 : 0xef4444);
      });

      // Handle Interact (Enter/Exit Building OR Enter/Exit Vehicle)
      if (interactRef.current || enterRef.current) {
        const enterRequested = enterRef.current;
        interactRef.current = false;
        enterRef.current = false;
        if (simRef.current.insideBuilding) {
          setInsideBuilding(null);
        } else if (activeVehicleIdx !== null) {
          const v = vehicles[activeVehicleIdx];
          v.speed = 0;
          v.doorOpen = v.mesh.doors.length > 0;
          if (v.doorOpen) soundEngine.playDoor(true);
          let exitX = v.x - Math.cos(v.angle) * 2.3;
          let exitZ = v.z + Math.sin(v.angle) * 2.3;
          const exitCol = resolveBuildingCollisions(exitX, exitZ, 0.55, colliders);
          exitX = exitCol.x;
          exitZ = exitCol.z;
          if (!isOnDryLand(exitX, exitZ)) {
            exitX = v.x;
            exitZ = v.z;
          }
          playerX = exitX;
          playerZ = exitZ;
          playerAngle = v.angle;
          playerSpeed = 0;
          rahman.group.visible = true;
          rahman.group.position.set(playerX, 0, playerZ);
          rahman.group.rotation.y = playerAngle;
          activeVehicleIdx = null;
          setIsDriving(false);
          setModeLabel("ON FOOT · RAHMAN");
        } else {
          // Check building doorway first
          const nearDoor = doorMarkers.find((dm) => Math.hypot(playerX - dm.data.x, playerZ - dm.data.z) < 3.0);
          if (nearDoor) {
            setInsideBuilding(nearDoor.data);
            if (nearDoor.data.heals) {
              simRef.current.health = 100;
              setHealth(100);
            }
          } else {
            // Grab nearest vehicle
            let bestIdx = -1;
            let bestDist = 4.8;
            vehicles.forEach((v, idx) => {
              const d = Math.hypot(playerX - v.x, playerZ - v.z);
              if (d < bestDist) {
                bestDist = d;
                bestIdx = idx;
              }
            });
            if (bestIdx !== -1) {
              const tv = vehicles[bestIdx];
              const enterVehicle = () => {
                if (!tv.hijacked) {
                  tv.hijacked = true;
                  addCash(100);
                }
                if (tv.doorOpen && tv.mesh.doors.length > 0) soundEngine.playDoor(false);
                tv.doorOpen = false;
                activeVehicleIdx = bestIdx;
                playerX = tv.x;
                playerZ = tv.z;
                playerAngle = tv.angle;
                rahman.group.visible = false;
                setIsDriving(true);
                setModeLabel(tv.name);
              };

              if (tv.mesh.doors.length > 0) {
                if (enterRequested) {
                  if (tv.doorOpen) enterVehicle();
                  else showToast("Open the BMW driver door first");
                } else {
                  tv.doorOpen = !tv.doorOpen;
                  soundEngine.playDoor(tv.doorOpen);
                  showToast(tv.doorOpen ? "BMW driver door open · Press E to enter" : "BMW driver door closed");
                }
              } else {
                enterVehicle();
              }
            }
          }
        }
      }

      // Handle NPC Talk (T)
      if (talkRef.current) {
        talkRef.current = false;
        const nearPed = peds.find((p) => Math.hypot(playerX - p.x, playerZ - p.z) < 4.5);
        if (nearPed) {
          setDialogue(nearPed.line);
          setTimeout(() => setDialogue(null), 4000);
        }
      }

      // Player Movement (skip while inside a building)
      if (!simRef.current.insideBuilding) {
        if (activeVehicleIdx !== null) {
          const v = vehicles[activeVehicleIdx];
          const boosting = effSprint && simRef.current.nitro > 1 && (effUp || Math.abs(v.speed) > 1);
          if (boosting) {
            simRef.current.nitro = Math.max(0, simRef.current.nitro - 28 * dt);
          } else {
            simRef.current.nitro = Math.min(100, simRef.current.nitro + 14 * dt);
          }

          const maxSpd = boosting ? v.maxSpeed * 1.35 : v.maxSpeed;
          const acc = boosting ? v.accel * 1.35 : v.accel;

          if (effUp) v.speed = Math.min(maxSpd, v.speed + acc * dt);
          else if (effDown) v.speed = Math.max(-10, v.speed - acc * dt);
          else v.speed *= Math.pow(0.08, dt);

          if (Math.abs(v.speed) > 0.3) {
            const turnDir = v.speed >= 0 ? 1 : -1;
            if (effLeft) v.angle += 2.5 * turnDir * dt;
            if (effRight) v.angle -= 2.5 * turnDir * dt;
          }

          const prevVX = v.x;
          const prevVZ = v.z;
          v.x -= Math.sin(v.angle) * v.speed * dt;
          v.z -= Math.cos(v.angle) * v.speed * dt;
          v.x = Math.max(-108, Math.min(93, v.x));
          v.z = Math.max(-86, Math.min(84, v.z));

          if (!isOnDryLand(v.x, v.z)) {
            if (isOnDryLand(v.x, prevVZ)) {
              v.z = prevVZ;
              v.speed *= 0.65;
            } else if (isOnDryLand(prevVX, v.z)) {
              v.x = prevVX;
              v.speed *= 0.65;
            } else if (isOnDryLand(prevVX, prevVZ)) {
              v.x = prevVX;
              v.z = prevVZ;
              v.speed *= -0.25;
            } else {
              v.x = lastSafeX;
              v.z = lastSafeZ;
              v.speed = 0;
              showToast("Returned to shore!");
            }
          }

          const col = resolveBuildingCollisions(v.x, v.z, 1.65, colliders);
          if (col.hit) {
            if (Math.abs(v.speed) > 8 && t - lastCrashTime > 0.25) {
              lastCrashTime = t;
              soundEngine.playCrash(Math.abs(v.speed) / 20);
              spawnCrashSparks(v.x, v.z);
              crashShake = Math.min(0.45, Math.abs(v.speed) * 0.018);
            }
            v.x = col.x;
            v.z = col.z;
            v.speed *= -0.25;
          }

          if (isOnDryLand(v.x, v.z)) {
            lastSafeX = v.x;
            lastSafeZ = v.z;
          }

          v.mesh.root.position.set(v.x, 0, v.z);
          v.mesh.root.rotation.y = v.angle;
          v.mesh.wheels.forEach((wh) => (wh.rotation.x -= v.speed * dt * 2.4));

          playerX = v.x;
          playerZ = v.z;
          playerAngle = v.angle;
          playerSpeed = v.speed;
          soundEngine.updateEngine(true, Math.abs(v.speed) / v.maxSpeed);

          if (shouldSyncHud) {
            const gear = v.speed < -0.4 ? "R" : Math.abs(v.speed) <= 0.4 && !effUp ? "N" : "D";
            const rpmPct = Math.min(
              100,
              Math.round((Math.abs(v.speed) / v.maxSpeed) * 85 + (effUp ? 15 : 0))
            );
            setDashState({ gear, rpm: rpmPct, nitro: Math.round(simRef.current.nitro) });
          }
        } else {
          soundEngine.updateEngine(false, 0);
          simRef.current.nitro = Math.min(100, simRef.current.nitro + 14 * dt);
          const walkSpd = effSprint ? 12 : 6.8;
          let mx = 0;
          let mz = 0;
          if (effUp) mz -= 1;
          if (effDown) mz += 1;
          if (effLeft) mx -= 1;
          if (effRight) mx += 1;

          const moving = mx !== 0 || mz !== 0;
          if (moving) {
            const len = Math.hypot(mx, mz);
            mx /= len;
            mz /= len;
            const prevPX = playerX;
            const prevPZ = playerZ;
            playerX += mx * walkSpd * dt;
            playerZ += mz * walkSpd * dt;
            playerX = Math.max(-108, Math.min(94, playerX));
            playerZ = Math.max(-86, Math.min(84, playerZ));
            if (!isOnDryLand(playerX, playerZ)) {
              if (isOnDryLand(playerX, prevPZ)) {
                playerZ = prevPZ;
              } else if (isOnDryLand(prevPX, playerZ)) {
                playerX = prevPX;
              } else if (isOnDryLand(prevPX, prevPZ)) {
                playerX = prevPX;
                playerZ = prevPZ;
              } else {
                playerX = lastSafeX;
                playerZ = lastSafeZ;
                showToast("Returned to shore!");
              }
            }
            const col = resolveBuildingCollisions(playerX, playerZ, 0.55, colliders);
            playerX = col.x;
            playerZ = col.z;
            if (isOnDryLand(playerX, playerZ)) {
              lastSafeX = playerX;
              lastSafeZ = playerZ;
            }
            playerAngle = Math.atan2(-mx, -mz);
            walkPhase += dt * (effSprint ? 15 : 10);
            playerSpeed = walkSpd;
          } else {
            playerSpeed = 0;
          }

          // Jump on foot (Space / Gamepad A)
          if (effJump && playerY === 0) {
            vy = 9.5;
          }
          if (playerY > 0 || vy !== 0) {
            playerY += vy * dt;
            vy -= 26 * dt;
            if (playerY <= 0) {
              playerY = 0;
              vy = 0;
            }
          }

          rahman.group.position.set(playerX, playerY, playerZ);
          rahman.group.rotation.y = playerAngle;
          const sw = moving && playerY === 0 ? Math.sin(walkPhase) * 0.55 : 0;
          rahman.legL.rotation.x = sw;
          rahman.legR.rotation.x = -sw;
          rahman.armL.rotation.x = -sw;
          rahman.armR.rotation.x = sw;
        }
      }

      // Context Prompt (Nearby Building, Vehicle, or NPC)
      if (shouldSyncHud) {
        let nextPrompt = "";
        let nextVehicleAction = null;
        if (activeVehicleIdx === null && !simRef.current.insideBuilding) {
          const nearDoor = doorMarkers.find((dm) => Math.hypot(playerX - dm.data.x, playerZ - dm.data.z) < 3.0);
          const nearVeh = vehicles.reduce((nearest, vehicle) => {
            const distance = Math.hypot(playerX - vehicle.x, playerZ - vehicle.z);
            return distance < 4.8 && (!nearest || distance < nearest.distance)
              ? { vehicle, distance }
              : nearest;
          }, null)?.vehicle;
          const nearPed = peds.find((p) => Math.hypot(playerX - p.x, playerZ - p.z) < 4.2);
          if (nearDoor) nextPrompt = `Press F to enter ${nearDoor.data.name}`;
          else if (nearVeh?.mesh.doors.length) {
            nextVehicleAction = {
              id: nearVeh.id,
              name: nearVeh.name,
              hasDoors: true,
              doorOpen: nearVeh.doorOpen,
            };
            nextPrompt = nearVeh.doorOpen
              ? "BMW driver door open · E to enter · F to close"
              : "BMW nearby · Press F to open the driver door";
          } else if (nearVeh) nextPrompt = `Press F to grab ${nearVeh.name}`;
          else if (nearPed) nextPrompt = "Press T to talk to Citizen";
        }
        const priorAction = nearbyVehicleActionRef.current;
        if (
          priorAction?.id !== nextVehicleAction?.id ||
          priorAction?.doorOpen !== nextVehicleAction?.doorOpen
        ) {
          nearbyVehicleActionRef.current = nextVehicleAction;
          setNearbyVehicleAction(nextVehicleAction);
        }
        if (nextPrompt !== lastPromptText) {
          lastPromptText = nextPrompt;
          setPromptText(nextPrompt);
        }
      }

      // Traffic AI (obeys staggered red lights, brakes for cars ahead & Rahman on foot, stays on valid roads)
      vehicles.forEach((v, idx) => {
        if (idx === activeVehicleIdx) return;

        // Apply crash knockback & spin decay
        if (Math.abs(v.vx) > 0.05 || Math.abs(v.vz) > 0.05 || Math.abs(v.spinVel) > 0.02) {
          v.x += v.vx * dt;
          v.z += v.vz * dt;
          v.angle += v.spinVel * dt;
          v.vx *= Math.pow(0.06, dt);
          v.vz *= Math.pow(0.06, dt);
          v.spinVel *= Math.pow(0.06, dt);
          const colB = resolveBuildingCollisions(v.x, v.z, getVehRadius(v.kind), colliders);
          v.x = colB.x;
          v.z = colB.z;
          v.mesh.root.position.set(v.x, 0, v.z);
          v.mesh.root.rotation.y = v.angle;
          return;
        }

        if (!v.axis || v.hijacked) return;
        const distRahman = activeVehicleIdx === null ? Math.hypot(playerX - v.x, playerZ - v.z) : 99;
        const nearRedLight = trafficLights.some(
          (tl) => tl.phase === 2 && Math.hypot(v.x - tl.x, v.z - tl.z) < 9.0
        );
        const carAhead = vehicles.some((ov, oIdx) => {
          if (oIdx === idx) return false;
          if (v.axis === "z") {
            const ahead = (ov.z - v.z) * v.dir;
            return Math.abs(ov.x - v.x) < 2.8 && ahead > 0 && ahead < 10.5;
          }
          const ahead = (ov.x - v.x) * v.dir;
          return Math.abs(ov.z - v.z) < 2.8 && ahead > 0 && ahead < 10.5;
        });
        const targetSpd = distRahman < 6.5 || nearRedLight || carAhead ? 0 : v.aiSpeed;
        v.speed += (targetSpd - v.speed) * Math.min(1, dt * 4);

        const minB = v.minBound ?? (v.axis === "z" ? -74 : -86);
        const maxB = v.maxBound ?? 68;
        if (v.axis === "z") {
          v.z += v.dir * v.speed * dt;
          if (v.z < minB) v.z = maxB;
          if (v.z > maxB) v.z = minB;
        } else {
          v.x += v.dir * v.speed * dt;
          if (v.x < minB) v.x = maxB;
          if (v.x > maxB) v.x = minB;
        }
        v.mesh.root.position.set(v.x, 0, v.z);
        v.mesh.wheels.forEach((wh) => (wh.rotation.x -= v.speed * dt * 2.2));
      });

      // Vehicle-to-Vehicle Crash & Bounce Physics
      if (activeVehicleIdx !== null && !simRef.current.insideBuilding) {
        const pv = vehicles[activeVehicleIdx];
        const rP = getVehRadius(pv.kind);
        vehicles.forEach((ov, idx) => {
          if (idx === activeVehicleIdx) return;
          const rO = getVehRadius(ov.kind);
          const minDist = rP + rO;
          const dx = ov.x - pv.x;
          const dz = ov.z - pv.z;
          const dist = Math.hypot(dx, dz);
          if (dist < minDist && dist > 0.001) {
            const nx = dx / dist;
            const nz = dz / dist;
            const overlap = minDist - dist;
            pv.x -= nx * overlap * 0.55;
            pv.z -= nz * overlap * 0.55;
            ov.x += nx * overlap * 0.55;
            ov.z += nz * overlap * 0.55;

            const impact = Math.abs(pv.speed) + Math.abs(ov.speed);
            if (impact > 3.5 && t - lastCrashTime > 0.22) {
              lastCrashTime = t;
              soundEngine.playCrash(impact / 22);
              spawnCrashSparks((pv.x + ov.x) / 2, (pv.z + ov.z) / 2);
              crashShake = Math.min(0.65, impact * 0.022);
              ov.vx = nx * Math.max(6, impact * 0.65);
              ov.vz = nz * Math.max(6, impact * 0.65);
              ov.spinVel = (Math.random() - 0.5) * 5.0;
              pv.speed *= -0.32;
              if (impact > 18) {
                simRef.current.health = Math.max(10, simRef.current.health - 5);
                setHealth(simRef.current.health);
              }
            }
            pv.mesh.root.position.set(pv.x, 0, pv.z);
            ov.mesh.root.position.set(ov.x, 0, ov.z);
            playerX = pv.x;
            playerZ = pv.z;
          }
        });
      }

      // Update Crash Sparks
      sparks.forEach((s) => {
        if (s.life <= 0) return;
        s.life -= dt;
        s.mesh.position.x += s.vx * dt;
        s.mesh.position.y += s.vy * dt;
        s.mesh.position.z += s.vz * dt;
        s.vy -= 18 * dt;
        if (s.life <= 0 || s.mesh.position.y < 0) s.mesh.visible = false;
      });

      // Pedestrian AI (Walkers, Road Crossers, Talking Pairs)
      peds.forEach((p) => {
        if (p.role === "crosser") {
          const carNear = vehicles.some((v) => Math.hypot(v.x - p.x, v.z - p.z) < 6.0);
          if (!carNear) {
            p.x += p.dir * p.speed * dt;
            if (p.x > p.max) p.dir = -1;
            if (p.x < p.min) p.dir = 1;
            p.group.position.x = p.x;
            p.group.rotation.y = p.dir === 1 ? -Math.PI / 2 : Math.PI / 2;
            const sw = Math.sin(t * 7 + p.phase) * 0.45;
            p.legL.rotation.x = sw;
            p.legR.rotation.x = -sw;
            p.armL.rotation.x = -sw;
            p.armR.rotation.x = sw;
          } else {
            p.legL.rotation.x = 0;
            p.legR.rotation.x = 0;
            p.armL.rotation.x = 0;
            p.armR.rotation.x = 0;
          }
        } else if (p.role === "talker") {
          const g = Math.sin(t * 3.5 + p.phase) * 0.28;
          p.armL.rotation.x = g;
          p.armR.rotation.x = -g * 0.8;
        } else if (p.speed > 0) {
          p.z += p.dir * p.speed * dt;
          if (p.z > 48) p.dir = -1;
          if (p.z < -72) p.dir = 1;
          p.group.position.z = p.z;
          p.group.rotation.y = p.dir === -1 ? 0 : Math.PI;
          const sw = Math.sin(t * 7 + p.phase) * 0.45;
          p.legL.rotation.x = sw;
          p.legR.rotation.x = -sw;
          p.armL.rotation.x = -sw;
          p.armR.rotation.x = sw;
        }
      });

      // Multi-type Mission Check & Beacon Update
      const curMission = MISSIONS[simRef.current.missionIdx];
      if (curMission) {
        if (curMission.type === "racing" && simRef.current.raceTimeLeft !== null) {
          simRef.current.raceTimeLeft = Math.max(0, simRef.current.raceTimeLeft - dt);
          if (shouldSyncHud) {
            setRaceTimeLeft(Math.ceil(simRef.current.raceTimeLeft));
          }
          if (simRef.current.raceTimeLeft <= 0) {
            simRef.current.checkpointIdx = 0;
            simRef.current.raceTimeLeft = curMission.timeLimit || 90;
            setRaceTimeLeft(Math.ceil(simRef.current.raceTimeLeft));
            showToast("Time's up! Race restarted at CP 1");
          }
        }

        const target = getMissionTarget(
          curMission,
          simRef.current.missionStage,
          simRef.current.checkpointIdx
        );
        const typeMeta = MISSION_TYPE_META[curMission.type] || MISSION_TYPE_META.story;
        missionBeaconMat.color.set(typeMeta.color);
        missionDiamond.material.color.set(typeMeta.color);
        missionDiamond.material.emissive.set(typeMeta.color);
        missionBeacon.position.set(target.x, 0, target.z);
        missionDiamond.rotation.y = t * 1.8;
        missionDiamond.position.y = 2.6 + Math.sin(t * 2.5) * 0.25;

        const mDist = Math.hypot(playerX - target.x, playerZ - target.z);
        if (shouldSyncHud) {
          setMissionDist(Math.round(mDist));
          setMissionObjective(target.label);
          setMissionTargetCoords({ x: target.x, z: target.z });
        }

        if (mDist < 6.5) {
          const isPickupDropoff = curMission.type === "taxi" || curMission.type === "delivery";
          const routeList =
            curMission.type === "racing"
              ? curMission.checkpoints
              : curMission.type === "exploration"
              ? curMission.waypoints
              : null;

          if (isPickupDropoff && simRef.current.missionStage === "pickup") {
            simRef.current.missionStage = "dropoff";
            soundEngine.playPickup();
            showToast(
              curMission.type === "taxi"
                ? `Picked up ${curMission.passengerName || "Passenger"}!`
                : `Loaded ${curMission.cargoName || "Cargo"}!`
            );
          } else if (routeList && simRef.current.checkpointIdx + 1 < routeList.length) {
            simRef.current.checkpointIdx += 1;
            soundEngine.playPickup();
            showToast(`Checkpoint ${simRef.current.checkpointIdx}/${routeList.length} cleared!`);
          } else {
            soundEngine.playMissionComplete();
            addCash(curMission.reward);
            fireConfetti(1800);
            showToast(`Mission Complete! +$${curMission.reward}`);
            const nextIdx =
              simRef.current.missionIdx + 1 < MISSIONS.length ? simRef.current.missionIdx + 1 : 0;
            const nextM = MISSIONS[nextIdx];
            simRef.current.missionIdx = nextIdx;
            simRef.current.missionStage =
              nextM && (nextM.type === "taxi" || nextM.type === "delivery") ? "pickup" : "target";
            simRef.current.checkpointIdx = 0;
            simRef.current.raceTimeLeft =
              nextM?.type === "racing" && nextM?.timeLimit ? nextM.timeLimit : null;
            setRaceTimeLeft(simRef.current.raceTimeLeft);
            setMissionIdx(nextIdx);
          }
        }
      }

      const chosenDistrict = DISTRICTS.find((district) => district.id === navigationTargetRef.current);
      const missionRouteTarget = curMission
        ? getMissionTarget(curMission, simRef.current.missionStage, simRef.current.checkpointIdx)
        : null;
      const routeDestination = chosenDistrict || missionRouteTarget;
      const routeColor = chosenDistrict?.hex ?? (MISSION_TYPE_META[curMission?.type]?.color || "#00f0ff");
      const routeKey = chosenDistrict
        ? `district:${chosenDistrict.id}`
        : `mission:${simRef.current.missionIdx}:${simRef.current.missionStage}:${simRef.current.checkpointIdx}`;

      missionBeacon.visible = !chosenDistrict;
      navigationBeacon.visible = Boolean(chosenDistrict);
      if (chosenDistrict) {
        navigationBeacon.position.set(chosenDistrict.x, 0, chosenDistrict.z);
        navigationBeaconArrow.material.color.set(chosenDistrict.color);
        navigationBeaconRing.material.color.set(chosenDistrict.color);
        const beaconPulse = 1 + Math.sin(t * 3) * 0.06;
        navigationBeaconRing.scale.setScalar(beaconPulse);
      }

      if (routeDestination) {
        const movedSinceRefresh = Math.hypot(playerX - lastRouteStart.x, playerZ - lastRouteStart.z);
        const shouldRefreshRoute = routeKey !== lastRouteKey || (t - lastRouteRefresh > 1.4 && movedSinceRefresh > 5);
        if (shouldRefreshRoute) {
          const route = findCityRoute({ x: playerX, z: playerZ }, routeDestination);
          paintNavigationRoute(route.points, routeColor);
          lastRouteKey = routeKey;
          lastRouteRefresh = t;
          lastRouteStart = { x: playerX, z: playerZ };
          setRoutePreview(route);
        }
      }

      // Orbs
      orbs.forEach((orb) => {
        if (orb.collected) return;
        orb.mesh.rotation.y = t * 2.2 + orb.idx;
        if (Math.hypot(playerX - orb.mesh.position.x, playerZ - orb.mesh.position.z) < 2.3) {
          orb.collected = true;
          orb.mesh.visible = false;
          collectedCount += 1;
          soundEngine.playPickup();
          addCash(250);
          setOrbsLeft(ORB_COORDS.length - collectedCount);
        }
      });

      // Closest District
      if (shouldSyncHud) {
        let closestD = DISTRICTS[0];
        let minDist = Infinity;
        DISTRICTS.forEach((d) => {
          const dist = Math.hypot(playerX - d.x, playerZ - d.z);
          if (dist < minDist) {
            minDist = dist;
            closestD = d;
          }
        });
        setDistrictName(`${closestD.name} · ${closestD.subtitle}`);

        if (showCityLife && minDist < 16 && !discoveredDistrictsRef.current.has(closestD.id)) {
          discoveredDistrictsRef.current.add(closestD.id);
          setDiscoveredDistrictIds([...discoveredDistrictsRef.current]);
          addCash(150);
          soundEngine.playPickup();
          if (discoveredDistrictsRef.current.size === DISTRICTS.length && !districtCompletionRewardRef.current) {
            districtCompletionRewardRef.current = true;
            addCash(1000);
            showToast("VICE CITY FULLY MAPPED · +$1,000");
            fireConfetti(2200);
          } else {
            showToast(`DISTRICT DISCOVERED · ${closestD.name} · +$150`);
          }
        }
      }

      // Camera Modes (0: Chase, 1: High Wide, 2: Close) + Mouse Orbit + Crash Impact Shake
      const cMode = simRef.current.cameraMode;
      const dist = cMode === 1 ? 18.5 : cMode === 2 ? 11 : activeVehicleIdx !== null ? 19 : 24;
      const height = cMode === 1 ? 11.4 : cMode === 2 ? 5.6 : activeVehicleIdx !== null ? 9.4 : 8.4;
      if (!draggingCam && Math.abs(playerSpeed) > 1.5) {
        camYawOffset *= Math.pow(0.15, dt);
      }
      const totalYaw = playerAngle + camYawOffset;
      const cameraSide = cMode === 1 ? 5.3 : activeVehicleIdx !== null ? 4.5 : 3.5;
      const tx = playerX + Math.sin(totalYaw) * dist + Math.cos(totalYaw) * cameraSide;
      const tz = playerZ + Math.cos(totalYaw) * dist - Math.sin(totalYaw) * cameraSide;
      camera.position.x += (tx - camera.position.x) * 0.1;
      camera.position.z += (tz - camera.position.z) * 0.1;
      camera.position.y += (height - camera.position.y) * 0.1;
      if (crashShake > 0.01) {
        camera.position.x += (Math.random() - 0.5) * crashShake;
        camera.position.y += (Math.random() - 0.5) * crashShake * 0.6;
        crashShake *= Math.pow(0.02, dt);
      }
      camera.lookAt(playerX, activeVehicleIdx !== null ? 1.05 : 2.0, playerZ);

      if (shouldSyncHud) {
        setSpeedKmh(Math.round(Math.abs(playerSpeed) * 5.8));
        setPlayerCoords({ x: playerX, z: playerZ });
      }

      composer.render(dt);
      raf = requestAnimationFrame(animate);
    };
    animate();

    return () => {
      sceneDisposed = true;
      cancelAnimationFrame(raf);
      timer.dispose();
      window.removeEventListener("resize", onResize);
      resizeObserver.disconnect();
      renderer.domElement.removeEventListener("pointerdown", onMouseDown);
      window.removeEventListener("pointermove", onMouseMove);
      window.removeEventListener("pointerup", onMouseUp);
      setRainAmbience(false);
      composer.dispose();
      renderer.dispose();
      if (renderer.domElement.parentNode === container) {
        container.removeChild(renderer.domElement);
      }
    };
  }, []);

  const setControl = (key, val) => {
    setStarted(true);
    if (val) soundEngine.init();
    keysRef.current[key] = val;
  };
  const holdControl = (key) => ({
    onPointerDown: (event) => {
      event.preventDefault();
      event.currentTarget.setPointerCapture(event.pointerId);
      setControl(key, true);
    },
    onPointerUp: () => setControl(key, false),
    onPointerCancel: () => setControl(key, false),
    onLostPointerCapture: () => setControl(key, false),
  });

  const activeMission = MISSIONS[missionIdx];
  const activeMissionType = activeMission ? MISSION_TYPE_META[activeMission.type] || MISSION_TYPE_META.story : null;
  const selectedDestination = DISTRICTS.find((district) => district.id === navigationTargetId);
  const routeTitle = selectedDestination?.name || missionObjective || activeMission?.title || "Explore Vice City";
  const routeSubtitle = selectedDestination?.subtitle || "Active mission route";
  const routeAccent = selectedDestination?.color || activeMissionType?.color || "#00f0ff";
  const routeDistanceLabel = `${Math.round(routePreview.distance)} m`;

  return (
    <div className="game-mode-shell fixed inset-0 z-[80] overflow-hidden bg-[#1a0b2e] text-white select-none">
      <div ref={mountRef} className="h-full w-full" />

      {/* Soft edge shading keeps the diorama in focus. */}
      <div
        className="pointer-events-none fixed inset-0 z-[9]"
        style={{
          background: "radial-gradient(ellipse at 50% 46%, transparent 50%, rgba(9, 8, 22, .12) 100%)",
        }}
      />

      {started && (
        <>
      {/* Top HUD */}
      <div className="game-desktop-hud pointer-events-none fixed inset-x-0 top-0 z-10 flex items-start justify-between gap-3 p-4 sm:p-5">
        {/* Top-Left: District, Mission Tracker & Vehicle/Rahman Status */}
        <div className="pointer-events-auto max-w-xs rounded-2xl border border-[#ffb990]/30 bg-[#12091f]/70 px-4 py-3 shadow-[0_18px_50px_rgba(10,8,18,.28)] backdrop-blur-xl">
          <div className="flex items-center justify-between gap-3">
            <span className="text-[10px] font-bold tracking-[0.2em] text-[#ffb990] uppercase">
              {modeLabel}
            </span>
            <span className="text-[10px] text-amber-300">{radioStation} (R)</span>
          </div>
          <p className="mt-0.5 text-sm font-black italic text-white">{districtName}</p>
          <p className="text-[10px] text-zinc-400">{clockLabel}</p>
          {activeMission && (
            <div className="mt-2 rounded-xl border border-emerald-400/25 bg-emerald-500/10 px-2.5 py-1.5">
              <div className="flex items-center justify-between gap-2">
                <span
                  className="rounded px-1.5 py-0.5 text-[9px] font-black text-black uppercase"
                  style={{ backgroundColor: activeMissionType?.color || "#4ade80" }}
                >
                  {activeMissionType?.label || "MISSION"}
                </span>
                {raceTimeLeft !== null && (
                  <span className="font-mono text-[10px] font-black text-amber-300">
                    ⏱ {raceTimeLeft}s
                  </span>
                )}
              </div>
              <p className="mt-1 text-[10px] font-bold text-emerald-300 uppercase">
                {activeMission.title} · {missionDist}m
              </p>
              <p className="text-[11px] text-zinc-200">{missionObjective || activeMission.desc}</p>
            </div>
          )}
          <div className="mt-2.5">
            <div className="mb-1 flex items-center justify-between text-[8px] font-black tracking-[0.16em] text-white/55">
              <span>CITY DISCOVERED</span>
              <span className="font-mono text-cyan-200">{discoveredDistrictIds.length}/{DISTRICTS.length}</span>
            </div>
            <div className="h-1 overflow-hidden rounded-full bg-white/10">
              <div className="h-full rounded-full bg-gradient-to-r from-cyan-300 to-emerald-300 transition-all duration-500" style={{ width: `${(discoveredDistrictIds.length / DISTRICTS.length) * 100}%` }} />
            </div>
          </div>
        </div>

        {/* Top-Right: Cash, Health, Map, Menu, Exit */}
        <div className="pointer-events-auto flex flex-wrap items-center justify-end gap-2">
          <div className="rounded-2xl border border-[#ffb990]/25 bg-[#12091f]/70 px-3.5 py-2 text-right shadow-[0_18px_50px_rgba(10,8,18,.24)] backdrop-blur-xl">
            <p className="font-mono text-sm font-black text-[#4ade80]">${String(cash).padStart(7, "0")}</p>
            <p className="text-[10px] text-zinc-300">
              HP {health}% · {speedKmh} KM/H · Orbs {orbsLeft}
            </p>
          </div>

          <button
            type="button"
            onClick={() => setMapOpen((v) => !v)}
            className="rounded-full border border-[#00f0ff]/50 bg-[#12091f]/85 px-3.5 py-2 text-xs font-bold text-[#00f0ff] backdrop-blur-xl hover:bg-[#00f0ff] hover:text-black"
          >
            Map (M)
          </button>

          <button
            type="button"
            onClick={() => setMenuOpen((v) => !v)}
            className="rounded-full border border-white/20 bg-[#12091f]/85 px-3.5 py-2 text-xs font-bold text-white backdrop-blur-xl hover:border-white/50"
          >
            Menu ⚙
          </button>

          <button
            type="button"
            onClick={onExit}
            className="rounded-full border border-[#ff2e93]/60 bg-[#12091f]/85 px-3.5 py-2 text-xs font-bold text-white backdrop-blur-xl hover:bg-[#ff2e93]"
          >
            Exit ✕
          </button>
        </div>
      </div>

      <div className="game-mobile-only pointer-events-none fixed inset-x-0 top-0 z-10 items-start justify-between gap-2 p-2.5 pt-[max(0.625rem,env(safe-area-inset-top))]">
        <div className="pointer-events-auto min-w-0 max-w-[52%] rounded-xl border border-[#ffb990]/30 bg-[#12091f]/85 px-3 py-2 shadow-lg backdrop-blur-xl">
          <p className="truncate text-[9px] font-black tracking-[0.15em] text-[#ffb990]">{isDriving ? "VICE CITY · DRIVING" : "VICE CITY · ON FOOT"}</p>
          <p className="truncate text-xs font-bold text-white">{districtName}</p>
          <p className="text-[9px] text-zinc-300">${String(cash).padStart(7, "0")} · {speedKmh} KM/H · HP {health}%</p>
        </div>
        <div className="pointer-events-auto flex shrink-0 gap-1.5">
          <button type="button" aria-label="Open city map" onClick={() => setMapOpen((v) => !v)} className="game-mobile-utility border-[#00f0ff]/60 text-[#00f0ff]">
            <span aria-hidden="true">⌖</span><small>MAP</small>
          </button>
          <button type="button" aria-label="Open game menu" onClick={() => setMenuOpen((v) => !v)} className="game-mobile-utility border-white/30 text-white">
            <span aria-hidden="true">☰</span><small>MENU</small>
          </button>
          <button type="button" aria-label="Exit game" onClick={onExit} className="game-mobile-utility border-[#ff2e93]/60 text-[#ff91bd]">
            <span aria-hidden="true">×</span><small>EXIT</small>
          </button>
        </div>
      </div>

      <div className="game-route-banner pointer-events-none fixed left-1/2 top-4 z-10 -translate-x-1/2">
        <div className="flex min-w-[245px] items-center gap-3 rounded-2xl border border-white/15 bg-[#10131d]/85 px-3.5 py-2 shadow-xl backdrop-blur-xl">
          <span className="grid h-9 w-9 place-items-center rounded-xl text-lg font-black text-[#10131d]" style={{ backgroundColor: routeAccent }}>↗</span>
          <div className="min-w-0 flex-1">
            <p className="text-[8px] font-black tracking-[0.2em] text-white/45 uppercase">{selectedDestination ? "District route" : "Mission route"}</p>
            <p className="max-w-44 truncate text-xs font-bold text-white">{routeTitle}</p>
          </div>
          <span className="font-mono text-xs font-bold text-white/80">{routeDistanceLabel}</span>
        </div>
      </div>

      <button type="button" onClick={() => setMapOpen(true)} className="game-route-mobile pointer-events-auto fixed left-1/2 top-[62px] z-10 -translate-x-1/2 items-center gap-2 rounded-full border border-white/15 bg-[#10131d]/90 px-3 py-1.5 shadow-lg backdrop-blur-xl">
        <span className="text-sm font-black" style={{ color: routeAccent }}>↗</span>
        <span className="max-w-36 truncate text-[10px] font-bold text-white">{routeTitle}</span>
        <span className="font-mono text-[9px] text-white/65">{routeDistanceLabel}</span>
        <span className="text-[8px] font-black tracking-wider text-cyan-300">ROUTE</span>
      </button>

      {/* Circular GTA Minimap */}
      <div className="game-minimap pointer-events-none fixed bottom-24 left-4 z-10 sm:bottom-5 sm:left-5">
        <div className="relative h-36 w-36 overflow-hidden rounded-full border-2 border-[#00f0ff]/60 bg-[#0e4f6e]/90 shadow-[0_0_28px_rgba(0,240,255,0.3)] backdrop-blur-xl sm:h-48 sm:w-48">
          {/* 2-Island, Bay Islands & 3-Bridge Silhouettes */}
          <div
            className="absolute rounded bg-[#261d3a]/85"
            style={{ left: "3.7%", top: "8.5%", width: "42.9%", height: "91%" }}
          />
          <div
            className="absolute rounded bg-[#261d3a]/85"
            style={{ left: "72.8%", top: "11%", width: "23.3%", height: "84%" }}
          />
          <div
            className="absolute rounded-r bg-[#fde68a]/65"
            style={{ left: "91.9%", top: "10.5%", width: "8.4%", height: "85%" }}
          />
          <div
            className="absolute rounded-sm bg-[#15803d]/80"
            style={{ left: "54.1%", top: "47%", width: "13.1%", height: "14%" }}
          />
          <div
            className="absolute rounded-sm bg-[#261d3a]/80"
            style={{ left: "55.1%", top: "20.5%", width: "11.2%", height: "12%" }}
          />
          <div
            className="absolute rounded-sm bg-[#15803d]/75"
            style={{ left: "64.4%", top: "34%", width: "9.3%", height: "14%" }}
          />
          <div className="absolute h-0.5 bg-[#ff2e93]/85" style={{ left: "43.9%", top: "54%", width: "33.6%" }} />
          <div className="absolute h-0.5 bg-[#00f0ff]/85" style={{ left: "43.9%", top: "26.5%", width: "33.6%" }} />
          <div className="absolute h-0.5 bg-[#fbbf24]/85" style={{ left: "43.9%", top: "81.5%", width: "33.6%" }} />
          {routePreview.points.length > 1 && (
            <svg className="pointer-events-none absolute inset-0 h-full w-full" viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true">
              <polyline
                points={routePreview.points.map(({ x, z }) => `${56 + (x / 180) * 84},${54 + (z / 160) * 80}`).join(" ")}
                fill="none"
                stroke={routeAccent}
                strokeWidth="1.6"
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeDasharray="3 2"
              />
            </svg>
          )}
          {DISTRICTS.map((d) => (
            <span
              key={d.id}
              className="absolute h-1.5 w-1.5 -translate-x-1/2 -translate-y-1/2 rounded-full"
              style={{
                backgroundColor: d.color,
                left: `${56 + (d.x / 180) * 84}%`,
                top: `${54 + (d.z / 160) * 80}%`,
              }}
            />
          ))}
          {(selectedDestination || activeMission) && (
            <span
              className="absolute h-2.5 w-2.5 -translate-x-1/2 -translate-y-1/2 animate-ping rounded-full"
              style={{
                backgroundColor: routeAccent,
                left: `${56 + ((selectedDestination?.x ?? missionTargetCoords.x) / 180) * 84}%`,
                top: `${54 + ((selectedDestination?.z ?? missionTargetCoords.z) / 160) * 80}%`,
              }}
            />
          )}
          <span
            className="absolute h-2.5 w-2.5 -translate-x-1/2 -translate-y-1/2 rounded-full bg-white shadow-[0_0_8px_#fff]"
            style={{
              left: `${56 + (playerCoords.x / 180) * 84}%`,
              top: `${54 + (playerCoords.z / 160) * 80}%`,
            }}
          />
        </div>
      </div>
        </>
      )}

      {/* Interaction Prompt / Toast / NPC Dialogue */}
      {started && (promptText || toast || dialogue) && (
        <div className="pointer-events-none fixed top-28 left-1/2 z-20 flex -translate-x-1/2 flex-col items-center gap-2">
          {promptText && (
            <div className="rounded-full border border-[#00f0ff] bg-[#12091f]/90 px-4 py-1.5 text-xs font-bold text-[#00f0ff]">
              {promptText}
            </div>
          )}
          {dialogue && (
            <div className="max-w-md rounded-2xl border border-amber-400/50 bg-[#12091f]/95 px-4 py-2.5 text-center text-xs text-amber-100">
              {dialogue}
            </div>
          )}
          {toast && (
            <div className="rounded-full border border-emerald-400 bg-emerald-500/20 px-4 py-1.5 text-xs font-bold text-emerald-200">
              {toast}
            </div>
          )}
          {nearbyVehicleAction?.hasDoors && !isDriving && (
            <div className="game-car-actions pointer-events-auto flex flex-wrap justify-center gap-2">
              <button
                type="button"
                onClick={() => { setStarted(true); interactRef.current = true; }}
                aria-keyshortcuts="F"
                className="flex items-center gap-2 rounded-full border border-sky-300/60 bg-[#081528]/95 px-4 py-2 text-[10px] font-black tracking-[0.12em] text-sky-100 shadow-[0_0_22px_rgba(56,189,248,.2)] transition hover:bg-sky-300 hover:text-slate-950 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-sky-200"
              >
                <DoorIcon open={nearbyVehicleAction.doorOpen} className="h-5 w-5" />
                {nearbyVehicleAction.doorOpen ? "CLOSE DRIVER DOOR" : "OPEN DRIVER DOOR"}
                <kbd className="rounded-md border border-sky-200/40 bg-sky-300/15 px-1.5 py-0.5 text-[9px] text-sky-200">F</kbd>
              </button>
              {nearbyVehicleAction.doorOpen && (
                <button
                  type="button"
                  onClick={() => { setStarted(true); enterRef.current = true; interactRef.current = true; }}
                  aria-keyshortcuts="E"
                  className="flex items-center gap-2 rounded-full border border-emerald-300/60 bg-emerald-950/90 px-4 py-2 text-[10px] font-black tracking-[0.12em] text-emerald-100 transition hover:bg-emerald-300 hover:text-slate-950 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-emerald-200"
                >
                  <DoorIcon open className="h-5 w-5" />
                  ENTER BMW <kbd className="rounded-md border border-emerald-200/40 bg-emerald-300/15 px-1.5 py-0.5 text-[9px] text-emerald-200">E</kbd>
                </button>
              )}
            </div>
          )}
        </div>
      )}

      {/* Accessible Building Interior Overlay */}
      {insideBuilding && (
        <div className="fixed inset-0 z-30 flex items-center justify-center bg-black/80 p-4 backdrop-blur-xl">
          <div className="w-full max-w-md rounded-3xl border border-white/20 bg-[#140e24] p-6 text-center shadow-2xl">
            <p className="text-[10px] font-bold tracking-[0.22em] text-[#00f0ff] uppercase">
              INTERIOR · {insideBuilding.kind.toUpperCase()}
            </p>
            <h3 className="mt-1 text-2xl font-black text-white">{insideBuilding.name}</h3>
            <p className="mt-3 rounded-2xl border border-white/10 bg-white/[0.04] p-4 text-sm text-zinc-200">
              {insideBuilding.npcLine}
            </p>
            <div className="mt-5 flex flex-wrap justify-center gap-3">
              {insideBuilding.kind === "garage" && (
                <button
                  type="button"
                  onClick={() => {
                    addCash(200);
                    showToast("Nitro Tuned! +$200");
                  }}
                  className="rounded-full bg-[#00f0ff] px-4 py-2 text-xs font-bold text-black"
                >
                  Tune Vehicle
                </button>
              )}
              {insideBuilding.kind === "apartment" && (
                <button
                  type="button"
                  onClick={downloadResume}
                  className="rounded-full bg-[#ff2e93] px-4 py-2 text-xs font-bold text-white"
                >
                  Download Rahman Resume PDF
                </button>
              )}
              <button
                type="button"
                onClick={() => setInsideBuilding(null)}
                className="rounded-full border border-white/25 px-5 py-2 text-xs font-bold text-white hover:bg-white/10"
              >
                Exit Building (F)
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Full Interactive Vice City 2-Island Map Modal (M / Tab) */}
      {mapOpen && (
        <div className="fixed inset-0 z-30 flex items-center justify-center bg-[#080a11]/85 p-2.5 backdrop-blur-xl sm:p-4">
          <div className="flex max-h-[95dvh] w-full max-w-[1500px] flex-col overflow-hidden rounded-3xl border border-white/15 bg-[#11141e] p-3 shadow-[0_30px_120px_rgba(0,0,0,.7)] sm:p-5">
            <div className="flex shrink-0 items-center justify-between border-b border-white/10 pb-3">
              <div>
                <p className="text-[8px] font-black tracking-[0.24em] text-cyan-300/70 uppercase">VICE CITY · CITY GUIDE</p>
                <h3 className="mt-0.5 text-base font-black text-white sm:text-xl">Choose a destination</h3>
              </div>
              <button
                type="button"
                onClick={() => setMapOpen(false)}
                aria-label="Close city map"
                className="grid h-10 w-10 place-items-center rounded-xl border border-white/15 bg-white/[0.04] text-lg text-white/75 transition hover:bg-white/10"
              >
                ×
              </button>
            </div>
            <div className="mt-3 grid min-h-0 flex-1 grid-cols-1 gap-3 lg:grid-cols-[minmax(0,1fr)_320px]">
            <div className="relative h-[43dvh] min-h-[220px] w-full overflow-hidden rounded-2xl border border-white/10 bg-[#0e4f6e] shadow-inner lg:h-auto lg:min-h-[500px]">
              {/* West Mainland Island */}
              <div
                className="absolute rounded-xl bg-[#261d3a] border border-white/10"
                style={{ left: "3%", top: "8%", width: "42%", height: "84%" }}
              />
              {/* East Vice Beach Island + Golden Sand */}
              <div
                className="absolute rounded-xl bg-[#261d3a] border border-white/10"
                style={{ left: "66%", top: "10%", width: "24%", height: "78%" }}
              />
              <div
                className="absolute rounded-r-xl bg-[#fde68a]/80"
                style={{ left: "86%", top: "10%", width: "5%", height: "78%" }}
              />
              {/* Central Starfish, Prawn & Leaf Links Islands */}
              <div
                className="absolute rounded-lg bg-[#15803d] border border-amber-400/50"
                style={{ left: "49%", top: "44%", width: "12%", height: "14%" }}
              />
              <div
                className="absolute rounded-lg bg-[#261d3a] border border-cyan-400/50"
                style={{ left: "50%", top: "14%", width: "10%", height: "12%" }}
              />
              <div
                className="absolute rounded-lg bg-[#15803d]/85"
                style={{ left: "58%", top: "30%", width: "8%", height: "12%" }}
              />
              {/* 3 Connecting Bridges */}
              <div className="absolute h-1.5 bg-[#ff2e93]" style={{ left: "44%", top: "50%", width: "23%" }} />
              <div className="absolute h-1.5 bg-[#00f0ff]" style={{ left: "44%", top: "19%", width: "23%" }} />
              <div className="absolute h-1.5 bg-[#fbbf24]" style={{ left: "44%", top: "79%", width: "23%" }} />

              {routePreview.points.length > 1 && (
                <svg className="pointer-events-none absolute inset-0 h-full w-full overflow-visible" viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true">
                  <polyline
                    points={routePreview.points.map(({ x, z }) => `${50 + (x / 210) * 86},${50 + (z / 180) * 84}`).join(" ")}
                    fill="none"
                    stroke={routeAccent}
                    strokeWidth="1.25"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeDasharray="2.2 1.5"
                    vectorEffect="non-scaling-stroke"
                    opacity="0.95"
                  />
                </svg>
              )}

              <span className="pointer-events-none absolute left-[12%] top-[11%] rounded-full border border-white/15 bg-[#182634]/75 px-3 py-1 text-[10px] font-black tracking-[0.18em] text-white/75 sm:text-xs">
                WEST MAINLAND
              </span>
              <span className="pointer-events-none absolute left-[68%] top-[11%] rounded-full border border-white/20 bg-[#182634]/75 px-3 py-1 text-[10px] font-black tracking-[0.18em] text-white/80 sm:text-xs">
                EAST BEACH ISLAND
              </span>
              {DISTRICTS.map((d) => {
                const selected = selectedDestination?.id === d.id;
                const discovered = discoveredDistrictIds.includes(d.id);
                return <button
                  key={d.id}
                  type="button"
                  aria-label={`${discovered ? "Discovered" : "Undiscovered"}: ${d.name}. Route here`}
                  title={d.name}
                  onClick={() => setNavigationTarget(d.id)}
                  className="absolute z-[2] -translate-x-1/2 -translate-y-1/2 text-center"
                  style={{
                    left: `${50 + (d.x / 210) * 86}%`,
                    top: `${50 + (d.z / 180) * 84}%`,
                  }}
                >
                  <span
                    className={`mx-auto grid place-items-center rounded-full border border-white text-[9px] font-black text-slate-950 shadow-[0_0_14px_currentColor] ${selected ? "h-4 w-4 ring-4 ring-white/25" : discovered ? "h-3.5 w-3.5" : "h-2.5 w-2.5"}`}
                    style={{ backgroundColor: discovered ? "#6ee7b7" : d.color, color: discovered ? "#064e3b" : d.color }}
                  >
                    {discovered ? "✓" : ""}
                  </span>
                  {selected && <span className="mt-1 block whitespace-nowrap rounded-md border border-white/20 bg-[#11141e]/95 px-1.5 py-0.5 text-[8px] font-bold text-white shadow-lg">{d.name}</span>}
                </button>;
              })}
              <div
                className="pointer-events-none absolute -translate-x-1/2 -translate-y-1/2"
                style={{
                  left: `${50 + (playerCoords.x / 210) * 86}%`,
                  top: `${50 + (playerCoords.z / 180) * 84}%`,
                }}
              >
                <span className="absolute bottom-full left-1/2 mb-1 -translate-x-1/2 whitespace-nowrap rounded bg-black/80 px-1 text-[9px] font-black text-[#00f0ff]">
                  RAHMAN
                </span>
                <span className="block h-3.5 w-3.5 rounded-full bg-white shadow-[0_0_12px_#fff]" />
              </div>
            </div>
            <aside className="flex min-h-0 flex-col overflow-hidden rounded-2xl border border-white/10 bg-[#0c0f17]">
              <div className="flex items-center justify-between border-b border-white/10 px-3 py-2.5">
                <div>
                  <p className="text-[8px] font-black tracking-[0.2em] text-white/40 uppercase">Destination index</p>
                  <p className="text-xs font-bold text-white">{discoveredDistrictIds.length}/{DISTRICTS.length} districts discovered</p>
                </div>
                <button type="button" onClick={() => setNavigationTarget(null)} className={`rounded-lg px-2.5 py-1.5 text-[9px] font-black tracking-wider ${!navigationTargetId ? "bg-cyan-300 text-slate-950" : "border border-white/15 text-white/65 hover:bg-white/10"}`}>
                  MISSION
                </button>
              </div>
              <div className="px-3 pb-2.5">
                <div className="h-1 overflow-hidden rounded-full bg-white/10">
                  <div className="h-full rounded-full bg-gradient-to-r from-cyan-300 to-emerald-300 transition-all duration-500" style={{ width: `${(discoveredDistrictIds.length / DISTRICTS.length) * 100}%` }} />
                </div>
              </div>
              <div className="min-h-0 flex-1 space-y-3 overflow-y-auto p-2.5">
                {NAVIGATION_AREAS.map((area) => (
                  <section key={area.id}>
                    <h4 className="mb-1.5 px-1 text-[8px] font-black tracking-[0.2em] text-white/40 uppercase">{area.title}</h4>
                    <div className="space-y-1">
                      {area.districts.map((districtId) => {
                        const district = DISTRICTS.find((item) => item.id === districtId);
                        if (!district) return null;
                        const selected = navigationTargetId === district.id;
                        const discovered = discoveredDistrictIds.includes(district.id);
                        return (
                          <button key={district.id} type="button" onClick={() => setNavigationTarget(district.id)} className={`flex w-full items-center gap-2.5 rounded-xl border px-2.5 py-2 text-left transition ${selected ? "border-white/30 bg-white/[0.09]" : "border-transparent bg-white/[0.025] hover:border-white/10 hover:bg-white/[0.06]"}`}>
                            <span className="grid h-5 w-5 shrink-0 place-items-center rounded-full text-[10px] font-black text-slate-950" style={{ backgroundColor: discovered ? "#6ee7b7" : district.color, boxShadow: `0 0 10px ${discovered ? "#6ee7b7" : district.color}` }}>{discovered ? "✓" : ""}</span>
                            <span className="min-w-0 flex-1">
                              <span className="block truncate text-[10px] font-bold text-white">{district.name}</span>
                              <span className="block truncate text-[8px] text-white/45">{district.subtitle}</span>
                            </span>
                            <span className="shrink-0 text-[8px] font-black tracking-wider" style={{ color: discovered ? "#6ee7b7" : district.color }}>{discovered ? "FOUND ✓" : selected ? "ACTIVE" : "ROUTE ↗"}</span>
                          </button>
                        );
                      })}
                    </div>
                  </section>
                ))}
              </div>
              <div className="border-t border-white/10 p-2.5">
                <div className="mb-2 flex items-center justify-between gap-2 text-[9px]">
                  <span className="truncate font-bold text-white">{selectedDestination?.name || routeTitle}</span>
                  <span className="shrink-0 font-mono text-white/55">{routeDistanceLabel}</span>
                </div>
                <button type="button" onClick={() => setMapOpen(false)} className="w-full rounded-xl bg-gradient-to-r from-cyan-300 to-sky-400 py-2.5 text-[10px] font-black tracking-[0.16em] text-slate-950 transition hover:brightness-110">
                  {navigationTargetId ? "START ROUTE  ↗" : "RESUME MISSION  ↗"}
                </button>
              </div>
            </aside>
            </div>
          </div>
        </div>
      )}

      {/* Game Menu & Settings (Esc / Menu) */}
      {menuOpen && (
        <div className="fixed inset-0 z-30 flex items-center justify-center bg-black/80 p-4 backdrop-blur-xl">
          <div className="w-full max-w-md rounded-3xl border border-[#ff2e93]/40 bg-[#12091f] p-6 shadow-2xl">
            <h3 className="text-xl font-black italic text-white">RAHMAN CITY · SETTINGS</h3>
            <div className="mt-4 space-y-3 text-xs">
              <div className="flex items-center justify-between">
                <span className="text-zinc-300">Time of Day</span>
                <div className="flex gap-1.5">
                  {["auto", "day", "sunset", "night"].map((tm) => (
                    <button
                      key={tm}
                      type="button"
                      onClick={() => setTimeMode(tm)}
                      className={`rounded-full px-2.5 py-1 capitalize ${
                        timeMode === tm ? "bg-[#ff2e93] text-white" : "bg-white/10 text-zinc-300"
                      }`}
                    >
                      {tm}
                    </button>
                  ))}
                </div>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-zinc-300">Weather</span>
                <div className="flex gap-1.5">
                  {["clear", "rain"].map((wt) => (
                    <button
                      key={wt}
                      type="button"
                      onClick={() => setWeather(wt)}
                      className={`rounded-full px-3 py-1 capitalize ${
                        weather === wt ? "bg-[#00f0ff] font-bold text-black" : "bg-white/10 text-zinc-300"
                      }`}
                    >
                      {wt}
                    </button>
                  ))}
                </div>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-zinc-300">Audio / Engine SFX</span>
                <button
                  type="button"
                  onClick={() => setMuted((m) => !m)}
                  className="rounded-full bg-white/10 px-3 py-1 text-white"
                >
                  {muted ? "Muted 🔇" : "On 🔊"}
                </button>
              </div>
            </div>

            <p className="mt-4 text-[9px] leading-relaxed text-zinc-500">
              BMW M4 model by{" "}
              <a
                href="https://sketchfab.com/3d-models/bmw-m4-competition-m-package-5c0a2dafb1ad408d9fc9eeef9aee531b"
                target="_blank"
                rel="noreferrer"
                className="text-cyan-300 underline decoration-cyan-300/40 underline-offset-2 hover:text-white"
              >
                SRT Performance · CC BY 4.0
              </a>
            </p>

            <div className="mt-5 grid grid-cols-2 gap-2">
              <button
                type="button"
                onClick={saveGame}
                className="rounded-xl bg-emerald-600 py-2 text-xs font-bold text-white hover:bg-emerald-500"
              >
                Save Game
              </button>
              <button
                type="button"
                onClick={loadGame}
                className="rounded-xl bg-sky-600 py-2 text-xs font-bold text-white hover:bg-sky-500"
              >
                Load Game
              </button>
            </div>

            <div className="mt-4 flex gap-2">
              <button
                type="button"
                onClick={() => setMenuOpen(false)}
                className="flex-1 rounded-full bg-[#ff2e93] py-2 text-xs font-bold text-white"
              >
                Resume Game
              </button>
              <button
                type="button"
                onClick={onExit}
                className="rounded-full border border-white/20 px-4 py-2 text-xs font-bold text-zinc-300"
              >
                Exit to Portfolio
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Start Overlay */}
      {!started && (
        <div className="pointer-events-none fixed inset-x-0 bottom-0 z-20 flex items-end justify-between gap-4 bg-gradient-to-t from-[#100d18]/70 via-[#100d18]/15 to-transparent px-6 pb-4 pt-8 sm:px-10 sm:pb-6">
          <div className="pointer-events-auto max-w-md">
            <p className="text-[9px] font-bold tracking-[0.28em] text-[#f8b36a] uppercase">
              Shaik Abdul Rahman · Creative Developer
            </p>
            <h2 className="mt-1 text-xl font-black tracking-tight text-white drop-shadow-xl sm:text-3xl">
              RAHMAN <span className="text-[#f87672]">CITY</span>
            </h2>
            <p className="mt-0.5 max-w-sm text-[10px] text-white/70 sm:text-xs">
              Explore the city, follow mission routes, collect hidden orbs, and try the BMW driver door.
            </p>
            <div className="mt-2 flex flex-wrap items-center gap-3">
              <button
                type="button"
                onClick={() => {
                  setStarted(true);
                  soundEngine.init();
                }}
                className="rounded-full border border-[#ffb59c]/55 bg-[#231a2c]/60 px-3.5 py-1.5 text-[9px] font-black tracking-wider text-white shadow-[0_0_20px_rgba(248,118,114,.24)] backdrop-blur-md transition hover:scale-105 hover:bg-[#f87672]"
              >
                DRIVE THE CITY ↗
              </button>
              <span className="game-start-keyboard text-[8px] font-semibold tracking-wide text-white/55">
                WASD MOVE · SHIFT BOOST · SPACE JUMP · F EXIT/DOOR · E ENTER BMW · M MAP · ESC MENU
              </span>
              <span className="game-start-touch text-[8px] font-semibold tracking-wide text-white/65">
                Touch controls · missions · BMW door
              </span>
            </div>
          </div>
        </div>
      )}

      {/* Vehicle Dashboard UI (Gear D/R/N, RPM bar, Nitro bar, Speed KM/H) */}
      {started && isDriving && (
        <div className="game-dashboard pointer-events-none fixed bottom-28 right-4 z-10 w-52 rounded-2xl border border-[#00f0ff]/40 bg-[#12091f]/85 p-3 shadow-[0_0_24px_rgba(0,240,255,0.2)] backdrop-blur-xl md:bottom-16 md:right-5">
          <div className="flex items-baseline justify-between">
            <div>
              <span className="font-mono text-2xl font-black text-white">{speedKmh}</span>
              <span className="ml-1 text-[10px] font-bold text-[#00f0ff]">KM/H</span>
            </div>
            <div className="flex gap-1 text-[10px] font-black">
              {["D", "N", "R"].map((g) => (
                <span
                  key={g}
                  className={`rounded px-1.5 py-0.5 ${
                    dashState.gear === g
                      ? g === "R"
                        ? "bg-[#ff2e93] text-white"
                        : "bg-[#00f0ff] text-black"
                      : "bg-white/10 text-zinc-500"
                  }`}
                >
                  {g}
                </span>
              ))}
            </div>
          </div>
          <div className="mt-2 space-y-1.5">
            <div>
              <div className="flex justify-between text-[9px] font-bold text-zinc-400">
                <span>RPM</span>
                <span>{dashState.rpm}%</span>
              </div>
              <div className="mt-0.5 h-1.5 w-full overflow-hidden rounded-full bg-white/10">
                <div
                  className="h-full rounded-full bg-gradient-to-r from-[#00f0ff] via-[#fbbf24] to-[#ff2e93] transition-all duration-75"
                  style={{ width: `${dashState.rpm}%` }}
                />
              </div>
            </div>
            <div>
              <div className="flex justify-between text-[9px] font-bold text-zinc-400">
                <span>NITRO</span>
                <span>{dashState.nitro}%</span>
              </div>
              <div className="mt-0.5 h-1.5 w-full overflow-hidden rounded-full bg-white/10">
                <div
                  className="h-full rounded-full bg-gradient-to-r from-amber-400 to-[#00f0ff] transition-all duration-75"
                  style={{ width: `${dashState.nitro}%` }}
                />
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Desktop Controls Legend */}
      {started && (
        <div className="pointer-events-none fixed bottom-5 right-5 z-10 hidden rounded-xl border border-white/10 bg-[#12091f]/75 px-3.5 py-2 text-[11px] text-zinc-300 backdrop-blur-md md:block">
          <span className="font-semibold text-white">WASD</span> Move ·{" "}
          <span className="font-semibold text-white">Space</span> Jump ·{" "}
          <span className="font-semibold text-[#00f0ff]">Shift</span> Boost/Sprint ·{" "}
          <span className="font-semibold text-[#ff2e93]">F</span> Door/Interact ·{" "}
          <span className="font-semibold text-emerald-300">E</span> Enter BMW ·{" "}
          <span className="font-semibold text-amber-300">T</span> Talk ·{" "}
          <span className="font-semibold text-white">H</span> Horn ·{" "}
          <span className="font-semibold text-white">C</span> Cam ·{" "}
          <span className="font-semibold text-cyan-200">M</span> Map ·{" "}
          <span className="font-semibold text-white">Esc</span> Menu
        </div>
      )}

      {/* Mobile Touch Controls */}
      {started && <div className="game-touch-controls pointer-events-auto fixed inset-x-0 bottom-0 z-20 items-end justify-between px-3 pb-[max(0.75rem,env(safe-area-inset-bottom))] pt-10">
        <div className="grid grid-cols-3 gap-1.5" aria-label="Movement controls">
          <span />
          <button type="button" aria-label="Move forward" {...holdControl("up")} className="game-touch-button">▲</button>
          <span />
          <button type="button" aria-label="Move left" {...holdControl("left")} className="game-touch-button">◀</button>
          <button type="button" aria-label="Move backward" {...holdControl("down")} className="game-touch-button">▼</button>
          <button type="button" aria-label="Move right" {...holdControl("right")} className="game-touch-button">▶</button>
        </div>

        <div className="grid grid-cols-2 gap-1.5">
          <button type="button" aria-label={isDriving ? "Exit vehicle" : nearbyVehicleAction?.hasDoors ? `${nearbyVehicleAction.doorOpen ? "Close" : "Open"} BMW driver door` : "Enter nearby vehicle or interact"} onClick={() => { setStarted(true); soundEngine.init(); interactRef.current = true; }} className="game-touch-button game-touch-action border-[#ff2e93]/70 text-[#ff9abb]">
            <span aria-hidden="true">{isDriving ? "↗" : nearbyVehicleAction?.hasDoors ? <DoorIcon open={nearbyVehicleAction.doorOpen} className="h-6 w-6" /> : "↙"}</span><small>{isDriving ? "EXIT" : nearbyVehicleAction?.hasDoors ? (nearbyVehicleAction.doorOpen ? "CLOSE DOOR" : "OPEN DOOR") : "ENTER"}</small>
          </button>
          {!isDriving && nearbyVehicleAction?.hasDoors && nearbyVehicleAction.doorOpen && (
            <button type="button" aria-label="Enter BMW" onClick={() => { setStarted(true); soundEngine.init(); enterRef.current = true; interactRef.current = true; }} className="game-touch-button game-touch-action border-emerald-300/70 text-emerald-200">
              <span aria-hidden="true">↗</span><small>ENTER BMW</small>
            </button>
          )}
          <button type="button" aria-label="Change camera view" onClick={() => setCameraMode((c) => (c + 1) % 3)} className="game-touch-button game-touch-action border-white/35 text-white">
            <span aria-hidden="true">◉</span><small>CAM</small>
          </button>
          <button type="button" aria-label="Hold to boost or sprint" {...holdControl("sprint")} className="game-touch-button game-touch-action border-[#00f0ff]/70 text-[#00f0ff]">
            <span aria-hidden="true">⚡</span><small>NITRO</small>
          </button>
          <button type="button" aria-label="Hold to jump" {...holdControl("jump")} className="game-touch-button game-touch-action border-amber-300/70 text-amber-200">
            <span aria-hidden="true">↑</span><small>JUMP</small>
          </button>
        </div>
      </div>}
    </div>
  );
}
