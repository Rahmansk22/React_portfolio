import * as THREE from "three";
import { DISTRICTS, INTERACTIVE_BUILDINGS } from "./cityData";

export function makeBuildingTexture(baseColor, windowColor) {
  const c = document.createElement("canvas");
  c.width = 256;
  c.height = 512;
  const ctx = c.getContext("2d");
  const facade = ctx.createLinearGradient(0, 0, 0, 512);
  facade.addColorStop(0, "#f5e8d5");
  facade.addColorStop(0.08, baseColor);
  facade.addColorStop(0.84, baseColor);
  facade.addColorStop(1, "#6b5362");
  ctx.fillStyle = facade;
  ctx.fillRect(0, 0, 256, 512);

  const shade = ctx.createLinearGradient(0, 0, 256, 0);
  shade.addColorStop(0, "rgba(34,24,48,.3)");
  shade.addColorStop(0.18, "rgba(255,255,255,.12)");
  shade.addColorStop(0.82, "rgba(255,255,255,.03)");
  shade.addColorStop(1, "rgba(24,20,38,.25)");
  ctx.fillStyle = shade;
  ctx.fillRect(0, 0, 256, 512);
  for (let x = 0; x <= 256; x += 32) {
    ctx.fillStyle = x % 64 === 0 ? "rgba(255,242,214,.12)" : "rgba(39,31,48,.08)";
    ctx.fillRect(x, 0, 3, 512);
  }
  for (let y = 18; y < 500; y += 42) {
    ctx.fillStyle = "rgba(255,230,190,.32)";
    ctx.fillRect(0, y - 4, 256, 3);
    ctx.fillStyle = "rgba(72,55,69,.28)";
    ctx.fillRect(0, y + 25, 256, 3);
  }
  for (let y = 30; y < 485; y += 42) {
    for (let x = 14; x < 244; x += 29) {
      ctx.fillStyle = "rgba(38,33,49,.72)";
      ctx.fillRect(x - 2, y - 2, 22, 29);
      ctx.fillStyle = Math.random() < 0.36 ? "#ffd6a0" : windowColor;
      ctx.fillRect(x, y, 18, 23);
      ctx.fillStyle = "rgba(255,255,255,.48)";
      ctx.fillRect(x + 2, y + 2, 3, 18);
      ctx.fillStyle = "rgba(35,48,61,.56)";
      ctx.fillRect(x + 9, y, 1.5, 23);
      ctx.fillStyle = "rgba(255,238,205,.72)";
      ctx.fillRect(x - 2, y + 23, 22, 3);
    }
  }
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

export function makeDistrictSignTexture(district) {
  const c = document.createElement("canvas");
  c.width = 512;
  c.height = 200;
  const ctx = c.getContext("2d");
  ctx.fillStyle = "#12091f";
  ctx.beginPath();
  ctx.roundRect(8, 8, 496, 184, 24);
  ctx.fill();
  ctx.lineWidth = 7;
  ctx.strokeStyle = district.color;
  ctx.stroke();

  ctx.fillStyle = district.color;
  ctx.font = "bold 24px Inter, system-ui, sans-serif";
  ctx.textAlign = "center";
  ctx.fillText(district.subtitle.toUpperCase(), 256, 68, 456);

  ctx.fillStyle = "#ffffff";
  ctx.font = "900 44px Inter, system-ui, sans-serif";
  ctx.fillText(district.name.toUpperCase(), 256, 134, 456);

  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

export function buildHumanMesh(shirtColor, pantsColor, hasSunglasses = false) {
  const g = new THREE.Group();
  const skin = new THREE.MeshStandardMaterial({ color: 0xd99b66, roughness: 0.75 });
  const shirt = new THREE.MeshStandardMaterial({ color: shirtColor, roughness: 0.7 });
  const pants = new THREE.MeshStandardMaterial({ color: pantsColor, roughness: 0.8 });

  const torso = new THREE.Mesh(new THREE.BoxGeometry(0.56, 0.72, 0.32), shirt);
  torso.position.y = 1.12;
  torso.castShadow = true;
  g.add(torso);

  const head = new THREE.Mesh(new THREE.BoxGeometry(0.38, 0.38, 0.38), skin);
  head.position.y = 1.72;
  head.castShadow = true;
  g.add(head);

  const hair = new THREE.Mesh(new THREE.BoxGeometry(0.4, 0.14, 0.4), new THREE.MeshStandardMaterial({ color: 0x09090b }));
  hair.position.y = 1.92;
  g.add(hair);

  if (hasSunglasses) {
    const shades = new THREE.Mesh(new THREE.BoxGeometry(0.36, 0.1, 0.08), new THREE.MeshBasicMaterial({ color: 0x020617 }));
    shades.position.set(0, 1.75, -0.2);
    g.add(shades);
  }

  const legGeo = new THREE.BoxGeometry(0.22, 0.72, 0.24);
  const legL = new THREE.Mesh(legGeo, pants);
  legL.position.set(-0.15, 0.36, 0);
  const legR = new THREE.Mesh(legGeo, pants);
  legR.position.set(0.15, 0.36, 0);
  g.add(legL, legR);

  const armGeo = new THREE.BoxGeometry(0.18, 0.62, 0.2);
  const armL = new THREE.Mesh(armGeo, shirt);
  armL.position.set(-0.39, 1.12, 0);
  const armR = new THREE.Mesh(armGeo, shirt);
  armR.position.set(0.39, 1.12, 0);
  g.add(armL, armR);

  return { group: g, legL, legR, armL, armR };
}

function makeAlloyWheel(radius, width, tireMat, rimMat, glowColor = null) {
  const wg = new THREE.Group();
  const tireGeo = new THREE.CylinderGeometry(radius, radius, width, 32);
  tireGeo.rotateZ(Math.PI / 2);
  const tire = new THREE.Mesh(tireGeo, tireMat);
  tire.castShadow = true;
  wg.add(tire);

  const rimGeo = new THREE.CylinderGeometry(radius * 0.68, radius * 0.68, width + 0.035, 20);
  rimGeo.rotateZ(Math.PI / 2);
  const rim = new THREE.Mesh(rimGeo, rimMat);
  wg.add(rim);

  const spokeGeo = new THREE.BoxGeometry(width + 0.045, radius * 1.08, Math.max(0.045, radius * 0.12));
  for (let i = 0; i < 5; i++) {
    const spoke = new THREE.Mesh(spokeGeo, rimMat);
    spoke.rotation.x = (i / 5) * Math.PI;
    wg.add(spoke);
  }

  const hubGeo = new THREE.CylinderGeometry(radius * 0.22, radius * 0.22, width + 0.06, 16);
  hubGeo.rotateZ(Math.PI / 2);
  const hub = new THREE.Mesh(
    hubGeo,
    glowColor ? new THREE.MeshBasicMaterial({ color: glowColor }) : rimMat
  );
  wg.add(hub);
  return wg;
}

function makeSportsProfileGeo(width, length) {
  const halfL = length / 2;
  const shape = new THREE.Shape();
  shape.moveTo(-halfL, 0.2);
  shape.lineTo(halfL, 0.2);
  shape.lineTo(halfL - 0.08, 0.56);
  shape.lineTo(halfL - 0.55, 0.64);
  shape.lineTo(0.45, 1.06);
  shape.lineTo(-0.55, 1.06);
  shape.lineTo(-halfL + 0.68, 0.68);
  shape.lineTo(-halfL + 0.05, 0.48);
  shape.closePath();

  const geo = new THREE.ExtrudeGeometry(shape, {
    depth: width,
    bevelEnabled: true,
    bevelThickness: 0.1,
    bevelSize: 0.075,
    bevelSegments: 4,
  });
  // Rotate so extrusion depth is X (-width/2..width/2) and front is -Z
  geo.rotateY(Math.PI / 2);
  geo.translate(-width / 2, 0, 0);
  return geo;
}

function makeCabinProfileGeo(width, length) {
  const shape = new THREE.Shape();
  shape.moveTo(-length / 2, 0.08);
  shape.lineTo(length / 2, 0.08);
  shape.lineTo(length / 2 - 0.14, 0.38);
  shape.lineTo(0.48, 0.82);
  shape.lineTo(-0.42, 0.82);
  shape.lineTo(-length / 2 + 0.12, 0.39);
  shape.closePath();
  const geo = new THREE.ExtrudeGeometry(shape, {
    depth: width,
    bevelEnabled: true,
    bevelThickness: 0.065,
    bevelSize: 0.05,
    bevelSegments: 4,
  });
  geo.rotateY(Math.PI / 2);
  geo.translate(-width / 2, 0, 0);
  return geo;
}

function makeGlassPane(points, material) {
  const geo = new THREE.BufferGeometry();
  geo.setAttribute("position", new THREE.Float32BufferAttribute(points.flat(), 3));
  geo.setIndex([0, 1, 2, 0, 2, 3]);
  geo.computeVertexNormals();
  return new THREE.Mesh(geo, material);
}

function makeVehicleActionSprite(action, key, accent) {
  const canvas = document.createElement("canvas");
  canvas.width = 512;
  canvas.height = 208;
  const ctx = canvas.getContext("2d");
  ctx.clearRect(0, 0, canvas.width, canvas.height);
  ctx.shadowColor = accent;
  ctx.shadowBlur = 20;
  ctx.fillStyle = "rgba(5, 12, 24, 0.94)";
  ctx.beginPath();
  ctx.roundRect(8, 8, 496, 192, 34);
  ctx.fill();
  ctx.shadowBlur = 0;
  ctx.lineWidth = 7;
  ctx.strokeStyle = accent;
  ctx.beginPath();
  ctx.roundRect(8, 8, 496, 192, 34);
  ctx.stroke();

  // A hinged-door pictogram with a swing arc, followed by a game-style keycap.
  ctx.strokeStyle = "#eafaff";
  ctx.lineWidth = 10;
  ctx.lineCap = "round";
  ctx.lineJoin = "round";
  ctx.beginPath();
  ctx.moveTo(42, 52);
  ctx.lineTo(89, 39);
  ctx.lineTo(89, 163);
  ctx.lineTo(42, 150);
  ctx.closePath();
  ctx.moveTo(103, 50);
  ctx.lineTo(145, 34);
  ctx.lineTo(145, 168);
  ctx.lineTo(103, 151);
  ctx.stroke();
  ctx.beginPath();
  ctx.arc(95, 105, 29, -Math.PI / 2, Math.PI / 2);
  ctx.strokeStyle = accent;
  ctx.lineWidth = 7;
  ctx.stroke();

  ctx.fillStyle = "#ffffff";
  ctx.textBaseline = "middle";
  ctx.font = "900 46px Inter, Arial, sans-serif";
  ctx.fillText(action, 174, 105);
  ctx.fillStyle = "rgba(255,255,255,.55)";
  ctx.font = "800 19px Inter, Arial, sans-serif";
  ctx.fillText("BMW M4", 176, 155);

  ctx.fillStyle = accent;
  ctx.beginPath();
  ctx.roundRect(390, 48, 78, 102, 18);
  ctx.fill();
  ctx.fillStyle = "#07111d";
  ctx.textAlign = "center";
  ctx.font = "900 58px Inter, Arial, sans-serif";
  ctx.fillText(key, 429, 101);

  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  const sprite = new THREE.Sprite(new THREE.SpriteMaterial({
    map: texture,
    transparent: true,
    depthTest: false,
    depthWrite: false,
    toneMapped: false,
  }));
  sprite.scale.set(2.35, 0.95, 1);
  sprite.renderOrder = 30;
  sprite.userData.baseY = 2.05;
  sprite.position.set(-1.06, sprite.userData.baseY, -0.12);
  sprite.visible = false;
  return sprite;
}

export function buildVehicleMesh(kind, primaryHex, accentHex) {
  const root = new THREE.Group();
  const body = new THREE.Group();
  root.add(body);

  const paintMat = new THREE.MeshPhysicalMaterial({ color: primaryHex, roughness: 0.18, metalness: 0.32, clearcoat: 0.96, clearcoatRoughness: 0.1 });
  const accentMat = new THREE.MeshPhysicalMaterial({ color: accentHex, emissive: accentHex, emissiveIntensity: 0.08, roughness: 0.22, metalness: 0.18, clearcoat: 0.86 });
  const glassMat = new THREE.MeshPhysicalMaterial({ color: 0x41606d, roughness: 0.12, metalness: 0.36, clearcoat: 1, clearcoatRoughness: 0.08 });
  const darkTrim = new THREE.MeshStandardMaterial({ color: 0x18181b, roughness: 0.7 });
  const tireMat = new THREE.MeshStandardMaterial({ color: 0x111115, roughness: 0.8 });
  const rimMat = new THREE.MeshStandardMaterial({ color: 0xe2e8f0, metalness: 0.88, roughness: 0.18 });
  const chromeMat = new THREE.MeshStandardMaterial({ color: 0xf1f5f9, metalness: 0.92, roughness: 0.12 });

  const wheels = [];
  const doors = [];
  const doorPrompts = [];

  if (kind === "bmw") {
    // Parked BMW-inspired performance sedan with an animated driver door.
    const chassis = new THREE.Mesh(new THREE.BoxGeometry(1.72, 0.32, 4.05), darkTrim);
    chassis.position.y = 0.42;
    const lowerBody = new THREE.Mesh(new THREE.BoxGeometry(1.7, 0.42, 3.92), paintMat);
    lowerBody.position.y = 0.62;
    lowerBody.castShadow = true;

    const hood = new THREE.Mesh(new THREE.BoxGeometry(1.78, 0.17, 1.18), paintMat);
    hood.position.set(0, 0.82, -1.33);
    hood.castShadow = true;
    const trunk = new THREE.Mesh(new THREE.BoxGeometry(1.75, 0.2, 0.72), paintMat);
    trunk.position.set(0, 0.8, 1.6);

    const roof = new THREE.Mesh(new THREE.BoxGeometry(1.38, 0.1, 1.22), paintMat);
    roof.position.set(0, 1.5, 0.08);
    body.add(chassis, lowerBody, hood, trunk, roof);

    const interiorMat = new THREE.MeshStandardMaterial({ color: 0x111827, roughness: 0.84 });
    const seatMat = new THREE.MeshStandardMaterial({ color: 0x252c3a, roughness: 0.76 });
    const interiorFloor = new THREE.Mesh(new THREE.BoxGeometry(1.35, 0.16, 2.15), interiorMat);
    interiorFloor.position.set(0, 0.78, 0.08);
    body.add(interiorFloor);
    [-0.42, 0.42].forEach((x) => {
      [-0.48, 0.62].forEach((z) => {
        const seat = new THREE.Mesh(new THREE.BoxGeometry(0.48, 0.44, 0.52), seatMat);
        seat.position.set(x, 1.02, z);
        seat.castShadow = true;
        body.add(seat);
        const back = new THREE.Mesh(new THREE.BoxGeometry(0.48, 0.58, 0.16), seatMat);
        back.position.set(x, 1.3, z - 0.16);
        back.rotation.x = -0.12;
        body.add(back);
      });
    });
    const dash = new THREE.Mesh(new THREE.BoxGeometry(1.35, 0.16, 0.25), darkTrim);
    dash.position.set(0, 1.02, -0.88);
    body.add(dash);

    const windowMat = new THREE.MeshPhysicalMaterial({
      color: 0x28485a,
      roughness: 0.12,
      metalness: 0.18,
      clearcoat: 1,
      transparent: true,
      opacity: 0.76,
      side: THREE.DoubleSide,
    });
    const windshield = new THREE.Mesh(new THREE.BoxGeometry(1.34, 0.48, 0.055), windowMat);
    windshield.position.set(0, 1.18, -0.88);
    windshield.rotation.x = -0.26;
    const rearGlass = new THREE.Mesh(new THREE.BoxGeometry(1.32, 0.42, 0.05), windowMat);
    rearGlass.position.set(0, 1.16, 1.04);
    rearGlass.rotation.x = 0.28;
    body.add(windshield, rearGlass);
    [-1, 1].forEach((side) => {
      const aPillar = new THREE.Mesh(new THREE.BoxGeometry(0.075, 0.62, 0.09), paintMat);
      aPillar.position.set(side * 0.71, 1.2, -0.62);
      aPillar.rotation.x = -0.22;
      const bPillar = new THREE.Mesh(new THREE.BoxGeometry(0.075, 0.63, 0.09), paintMat);
      bPillar.position.set(side * 0.79, 1.2, 0.23);
      const cPillar = new THREE.Mesh(new THREE.BoxGeometry(0.075, 0.55, 0.09), paintMat);
      cPillar.position.set(side * 0.7, 1.19, 0.92);
      cPillar.rotation.x = 0.2;
      const quarterWindow = new THREE.Mesh(new THREE.BoxGeometry(0.035, 0.27, 0.44), windowMat);
      quarterWindow.position.set(side * 0.79, 1.18, 1.16);
      body.add(aPillar, bPillar, cPillar, quarterWindow);
    });

    // The wide paired kidney grille, twin LED headlights, and blue roundel make the car identifiable.
    const kidneyOutline = new THREE.MeshStandardMaterial({ color: 0xb8c6d2, metalness: 0.85, roughness: 0.24 });
    [-0.2, 0.2].forEach((x) => {
      const rim = new THREE.Mesh(new THREE.BoxGeometry(0.32, 0.4, 0.06), kidneyOutline);
      rim.position.set(x, 0.67, -2.0);
      const grille = new THREE.Mesh(new THREE.BoxGeometry(0.25, 0.34, 0.08), darkTrim);
      grille.position.set(x, 0.67, -2.04);
      body.add(rim, grille);
      for (let bar = 0; bar < 4; bar++) {
        const slat = new THREE.Mesh(new THREE.BoxGeometry(0.22, 0.018, 0.025), chromeMat);
        slat.position.set(x, 0.55 + bar * 0.078, -2.09);
        body.add(slat);
      }
    });
    const headlightMat = new THREE.MeshBasicMaterial({ color: 0xd9f7ff });
    const haloMat = new THREE.MeshBasicMaterial({ color: 0x8cecff });
    [-0.66, 0.66].forEach((x) => {
      const lamp = new THREE.Mesh(new THREE.BoxGeometry(0.42, 0.16, 0.08), headlightMat);
      lamp.position.set(x, 0.7, -1.96);
      const halo = new THREE.Mesh(new THREE.TorusGeometry(0.09, 0.025, 6, 16), haloMat);
      halo.rotation.y = Math.PI;
      halo.scale.set(1, 1.4, 1);
      halo.position.set(x, 0.7, -2.01);
      body.add(lamp, halo);
    });
    const kidneyBumper = new THREE.Mesh(new THREE.BoxGeometry(1.9, 0.16, 0.12), darkTrim);
    kidneyBumper.position.set(0, 0.37, -2.02);
    const rearBumper = new THREE.Mesh(new THREE.BoxGeometry(1.86, 0.15, 0.12), chromeMat);
    rearBumper.position.set(0, 0.37, 2.0);
    body.add(kidneyBumper, rearBumper);

    const badgeGroup = new THREE.Group();
    badgeGroup.position.set(0, 0.925, -1.43);
    const badgeRing = new THREE.Mesh(new THREE.CircleGeometry(0.13, 24), darkTrim);
    badgeRing.rotation.x = -Math.PI / 2;
    badgeGroup.add(badgeRing);
    [0, 1, 2, 3].forEach((quarter) => {
      const badgeColor = quarter % 2 === 0 ? 0x258bd2 : 0xf8fafc;
      const quadrant = new THREE.Mesh(
        new THREE.CircleGeometry(0.083, 6, quarter * Math.PI / 2, Math.PI / 2),
        new THREE.MeshBasicMaterial({ color: badgeColor, side: THREE.DoubleSide })
      );
      quadrant.rotation.x = -Math.PI / 2;
      quadrant.position.y = 0.002;
      badgeGroup.add(quadrant);
    });
    body.add(badgeGroup);

    // Driver door hinge and glass move together so opening the door reveals the cabin.
    const doorPivot = new THREE.Group();
    doorPivot.position.set(-0.82, 0.78, -0.58);
    const doorShell = new THREE.Mesh(new THREE.BoxGeometry(0.1, 0.49, 1.35), paintMat);
    doorShell.position.set(-0.035, -0.02, 0.64);
    doorShell.castShadow = true;
    const doorWindow = new THREE.Mesh(new THREE.BoxGeometry(0.045, 0.27, 1.19), windowMat);
    doorWindow.position.set(-0.035, 0.34, 0.62);
    const doorTrim = new THREE.Mesh(new THREE.BoxGeometry(0.035, 0.035, 0.2), chromeMat);
    doorTrim.position.set(-0.09, 0.12, 0.91);
    const innerHandle = new THREE.Mesh(new THREE.BoxGeometry(0.025, 0.035, 0.14), chromeMat);
    innerHandle.position.set(0.018, 0.04, 0.91);
    doorPivot.add(doorShell, doorWindow, doorTrim, innerHandle);
    body.add(doorPivot);
    doors.push({ pivot: doorPivot, side: -1 });
    const openDoorPrompt = makeVehicleActionSprite("OPEN DOOR", "F", "#55ddff");
    const closeDoorPrompt = makeVehicleActionSprite("CLOSE DOOR", "F", "#55ddff");
    const enterBMWPrompt = makeVehicleActionSprite("ENTER BMW", "E", "#7cffb2");
    root.add(openDoorPrompt, closeDoorPrompt, enterBMWPrompt);
    doorPrompts.push({ openDoorPrompt, closeDoorPrompt, enterBMWPrompt });

    // Passenger-side doors stay shut but carry matching glass and handles.
    const passengerSide = new THREE.Group();
    const passengerDoor = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.49, 1.35), paintMat);
    passengerDoor.position.set(0.84, 0.76, 0.06);
    const passengerWindow = new THREE.Mesh(new THREE.BoxGeometry(0.045, 0.27, 1.19), windowMat);
    passengerWindow.position.set(0.89, 1.12, 0.04);
    const passengerHandle = new THREE.Mesh(new THREE.BoxGeometry(0.03, 0.035, 0.2), chromeMat);
    passengerHandle.position.set(0.9, 0.88, 0.33);
    passengerSide.add(passengerDoor, passengerWindow, passengerHandle);
    body.add(passengerSide);

    [-1, 1].forEach((side) => {
      const mirror = new THREE.Mesh(new THREE.BoxGeometry(0.2, 0.12, 0.18), paintMat);
      mirror.position.set(side * 0.96, 0.9, -0.68);
      body.add(mirror);
      const rearLamp = new THREE.Mesh(new THREE.BoxGeometry(0.5, 0.12, 0.07), new THREE.MeshBasicMaterial({ color: 0xff4158 }));
      rearLamp.position.set(side * 0.56, 0.68, 1.99);
      body.add(rearLamp);
    });

    [[-0.96, 0.38, -1.28], [0.96, 0.38, -1.28], [-0.96, 0.38, 1.28], [0.96, 0.38, 1.28]].forEach(([wx, wy, wz]) => {
      const wheel = makeAlloyWheel(0.39, 0.28, tireMat, rimMat, 0x5ac8fa);
      wheel.position.set(wx, wy, wz);
      root.add(wheel);
      wheels.push(wheel);
    });
  } else if (kind === "bus") {
    const chassis = new THREE.Mesh(new THREE.BoxGeometry(2.38, 0.35, 6.4), darkTrim);
    chassis.position.y = 0.45;
    const busBody = new THREE.Mesh(new THREE.BoxGeometry(2.36, 1.9, 6.3), paintMat);
    busBody.position.y = 1.55;
    busBody.castShadow = true;
    const roof = new THREE.Mesh(new THREE.BoxGeometry(2.1, 0.16, 5.8), chromeMat);
    roof.position.y = 2.55;
    // AC units on roof
    [-1.4, 1.2].forEach((az) => {
      const ac = new THREE.Mesh(new THREE.BoxGeometry(1.1, 0.22, 0.9), darkTrim);
      ac.position.set(0, 2.72, az);
      body.add(ac);
    });
    const stripe = new THREE.Mesh(new THREE.BoxGeometry(2.42, 0.26, 6.32), accentMat);
    stripe.position.y = 1.1;
    const wind = new THREE.Mesh(new THREE.BoxGeometry(2.1, 0.92, 0.12), glassMat);
    wind.position.set(0, 1.9, -3.14);
    const destBoard = new THREE.Mesh(new THREE.BoxGeometry(1.4, 0.22, 0.12), new THREE.MeshBasicMaterial({ color: 0xfacc15 }));
    destBoard.position.set(0, 2.42, -3.14);
    // Side passenger windows
    [-1.19, 1.19].forEach((sx) => {
      for (let wz = -2.2; wz <= 2.2; wz += 1.1) {
        const win = new THREE.Mesh(new THREE.BoxGeometry(0.06, 0.68, 0.82), glassMat);
        win.position.set(sx, 1.92, wz);
        body.add(win);
      }
    });
    // Headlights & taillights
    const hlL = new THREE.Mesh(new THREE.BoxGeometry(0.42, 0.18, 0.1), new THREE.MeshBasicMaterial({ color: 0xfef08a }));
    hlL.position.set(-0.78, 0.85, -3.16);
    const hlR = hlL.clone();
    hlR.position.x = 0.78;
    const tlL = new THREE.Mesh(new THREE.BoxGeometry(0.42, 0.22, 0.1), new THREE.MeshBasicMaterial({ color: 0xef4444 }));
    tlL.position.set(-0.8, 0.9, 3.16);
    const tlR = tlL.clone();
    tlR.position.x = 0.8;
    body.add(chassis, busBody, roof, stripe, wind, destBoard, hlL, hlR, tlL, tlR);

    [[-1.22, 0.46, -1.95], [1.22, 0.46, -1.95], [-1.22, 0.46, 1.95], [1.22, 0.46, 1.95]].forEach(([wx, wy, wz]) => {
      const wg = makeAlloyWheel(0.46, 0.34, tireMat, rimMat);
      wg.position.set(wx, wy, wz);
      root.add(wg);
      wheels.push(wg);
    });
  } else if (kind === "truck") {
    const frame = new THREE.Mesh(new THREE.BoxGeometry(2.05, 0.3, 6.2), darkTrim);
    frame.position.y = 0.45;
    const cab = new THREE.Mesh(new THREE.BoxGeometry(2.15, 1.75, 2.05), paintMat);
    cab.position.set(0, 1.35, -1.7);
    cab.castShadow = true;
    const grille = new THREE.Mesh(new THREE.BoxGeometry(1.4, 0.75, 0.12), chromeMat);
    grille.position.set(0, 1.0, -2.74);
    const wind = new THREE.Mesh(new THREE.BoxGeometry(1.85, 0.68, 0.12), glassMat);
    wind.position.set(0, 1.75, -2.73);
    // Exhaust stacks
    [-0.95, 0.95].forEach((ex) => {
      const pipe = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.08, 2.2, 8), chromeMat);
      pipe.position.set(ex, 1.9, -0.7);
      body.add(pipe);
    });
    const cargo = new THREE.Mesh(new THREE.BoxGeometry(2.3, 2.15, 4.0), accentMat);
    cargo.position.set(0, 1.55, 1.45);
    cargo.castShadow = true;
    const hlL = new THREE.Mesh(new THREE.BoxGeometry(0.36, 0.18, 0.1), new THREE.MeshBasicMaterial({ color: 0xfef08a }));
    hlL.position.set(-0.78, 0.8, -2.74);
    const hlR = hlL.clone();
    hlR.position.x = 0.78;
    body.add(frame, cab, grille, wind, cargo, hlL, hlR);

    [[-1.15, 0.46, -1.9], [1.15, 0.46, -1.9], [-1.15, 0.46, 0.9], [1.15, 0.46, 0.9], [-1.15, 0.46, 2.3], [1.15, 0.46, 2.3]].forEach(([wx, wy, wz]) => {
      const wg = makeAlloyWheel(0.46, 0.34, tireMat, rimMat);
      wg.position.set(wx, wy, wz);
      root.add(wg);
      wheels.push(wg);
    });
  } else if (kind === "motorcycle" || kind === "scooter") {
    const isScooter = kind === "scooter";
    const fork = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.06, 0.9, 8), chromeMat);
    fork.position.set(0, 0.65, -0.58);
    fork.rotation.x = 0.35;
    const frame = new THREE.Mesh(new THREE.BoxGeometry(0.36, isScooter ? 0.5 : 0.38, 1.55), paintMat);
    frame.position.set(0, 0.58, 0.05);
    frame.castShadow = true;
    const tank = new THREE.Mesh(new THREE.BoxGeometry(0.44, 0.28, 0.62), accentMat);
    tank.position.set(0, 0.84, -0.18);
    const seat = new THREE.Mesh(new THREE.BoxGeometry(0.38, 0.16, 0.68), darkTrim);
    seat.position.set(0, 0.82, 0.35);
    const handle = new THREE.Mesh(new THREE.BoxGeometry(0.88, 0.06, 0.1), chromeMat);
    handle.position.set(0, 1.05, -0.62);
    const exhaust = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.07, 0.8, 8), chromeMat);
    exhaust.rotation.x = Math.PI / 2;
    exhaust.position.set(0.24, 0.42, 0.48);
    const hl = new THREE.Mesh(new THREE.SphereGeometry(0.14, 10, 10), new THREE.MeshBasicMaterial({ color: 0x00f0ff }));
    hl.position.set(0, 0.84, -0.82);
    const tl = new THREE.Mesh(new THREE.BoxGeometry(0.22, 0.1, 0.08), new THREE.MeshBasicMaterial({ color: 0xff2e93 }));
    tl.position.set(0, 0.78, 0.85);
    body.add(fork, frame, tank, seat, handle, exhaust, hl, tl);

    const wr = isScooter ? 0.28 : 0.36;
    [[0, wr, -0.74], [0, wr, 0.74]].forEach(([wx, wy, wz]) => {
      const wg = makeAlloyWheel(wr, 0.2, tireMat, rimMat, isScooter ? 0x38bdf8 : 0xff2e93);
      wg.position.set(wx, wy, wz);
      root.add(wg);
      wheels.push(wg);
    });
  } else {
    // Sculpted Extruded Aerodynamic Supercar / Taxi / Police Cruiser
    const bodyGeo = makeSportsProfileGeo(1.9, 3.75);
    const hull = new THREE.Mesh(bodyGeo, paintMat);
    hull.castShadow = true;
    hull.receiveShadow = true;
    body.add(hull);

    // Rounded fender shoulders and side skirts soften the low sports profile.
    const fenderMat = new THREE.MeshPhysicalMaterial({ color: primaryHex, roughness: 0.23, metalness: 0.44, clearcoat: 0.84, clearcoatRoughness: 0.15 });
    [-1, 1].forEach((side) => {
      [-1, 1].forEach((axle) => {
        const flare = new THREE.Mesh(new THREE.SphereGeometry(1, 18, 12), fenderMat);
        flare.scale.set(0.22, 0.32, 0.5);
        flare.position.set(side * 0.88, 0.42, axle * 1.18);
        body.add(flare);
      });
      const skirt = new THREE.Mesh(new THREE.BoxGeometry(0.12, 0.17, 1.5), darkTrim);
      skirt.position.set(side * 0.94, 0.32, 0.03);
      body.add(skirt);
      const chromeLine = new THREE.Mesh(new THREE.BoxGeometry(0.035, 0.04, 1.28), chromeMat);
      chromeLine.position.set(side * 0.965, 0.47, 0.06);
      body.add(chromeLine);
    });

    // Sloped cabin silhouette, distinct roof panel, window pillars and side glass.
    const cabin = new THREE.Mesh(makeCabinProfileGeo(1.52, 1.9), paintMat);
    cabin.position.y = 0.48;
    cabin.castShadow = true;
    body.add(cabin);
    const roof = new THREE.Mesh(new THREE.BoxGeometry(1.42, 0.09, 0.82), paintMat);
    roof.position.set(0, 1.28, -0.03);
    body.add(roof);
    const paneMat = new THREE.MeshPhysicalMaterial({ color: 0x315a6c, emissive: 0x102732, emissiveIntensity: 0.12, roughness: 0.13, metalness: 0.28, clearcoat: 1, clearcoatRoughness: 0.06, side: THREE.DoubleSide });
    body.add(makeGlassPane([
      [-0.56, 0.79, 0.89], [0.56, 0.79, 0.89],
      [0.43, 1.22, 0.49], [-0.43, 1.22, 0.49],
    ], paneMat));
    body.add(makeGlassPane([
      [-0.54, 0.9, -0.85], [0.54, 0.9, -0.85],
      [0.48, 1.22, -0.48], [-0.48, 1.22, -0.48],
    ], paneMat));
    [-1, 1].forEach((side) => {
      const sideWindow = makeGlassPane([
        [side * 0.77, 1.21, -0.36], [side * 0.77, 1.21, 0.3],
        [side * 0.8, 0.91, 0.73], [side * 0.8, 0.91, -0.62],
      ], paneMat);
      body.add(sideWindow);
      const pillar = new THREE.Mesh(new THREE.BoxGeometry(0.075, 0.42, 0.09), paintMat);
      pillar.position.set(side * 0.76, 1.04, -0.02);
      body.add(pillar);
      const doorLine = new THREE.Mesh(new THREE.BoxGeometry(0.025, 0.38, 0.74), darkTrim);
      doorLine.position.set(side * 0.96, 0.52, 0.16);
      body.add(doorLine);
      const handle = new THREE.Mesh(new THREE.BoxGeometry(0.035, 0.045, 0.2), chromeMat);
      handle.position.set(side * 0.985, 0.62, 0.32);
      body.add(handle);
    });

    // Front splitter, sculpted grille and hood trim
    const splitter = new THREE.Mesh(new THREE.BoxGeometry(2.02, 0.08, 0.4), darkTrim);
    splitter.position.set(0, 0.22, -1.78);
    const grille = new THREE.Mesh(new THREE.BoxGeometry(0.72, 0.28, 0.08), darkTrim);
    grille.position.set(0, 0.42, -1.87);
    const grilleBarMat = new THREE.MeshStandardMaterial({ color: 0x9da8ad, metalness: 0.82, roughness: 0.24 });
    for (let i = 0; i < 4; i++) {
      const bar = new THREE.Mesh(new THREE.BoxGeometry(0.62, 0.018, 0.025), grilleBarMat);
      bar.position.set(0, 0.34 + i * 0.055, -1.92);
      body.add(bar);
    }
    const stripe = new THREE.Mesh(new THREE.BoxGeometry(0.46, 0.04, 1.3), accentMat);
    stripe.position.set(0, 0.66, -1.02);
    const hood = new THREE.Mesh(new THREE.BoxGeometry(1.45, 0.035, 0.62), paintMat);
    hood.position.set(0, 0.72, -1.22);
    body.add(splitter, grille, stripe, hood);

    const frontBumper = new THREE.Mesh(new THREE.BoxGeometry(1.84, 0.18, 0.14), chromeMat);
    frontBumper.position.set(0, 0.34, -1.93);
    const rearBumper = new THREE.Mesh(new THREE.BoxGeometry(1.84, 0.16, 0.12), chromeMat);
    rearBumper.position.set(0, 0.34, 1.9);
    body.add(frontBumper, rearBumper);

    // Side mirrors
    [-1.04, 1.04].forEach((mx) => {
      const mir = new THREE.Mesh(new THREE.BoxGeometry(0.18, 0.1, 0.14), paintMat);
      mir.position.set(mx, 0.72, -0.45);
      body.add(mir);
    });

    // Twin chrome exhausts
    [-0.45, 0.45].forEach((ex) => {
      const pipe = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.08, 0.18, 10), chromeMat);
      pipe.rotation.x = Math.PI / 2;
      pipe.position.set(ex, 0.28, 1.88);
      body.add(pipe);
    });

    // Roof attachment (Taxi sign, Police lightbar, or GT Wing)
    if (kind === "taxi") {
      const sign = new THREE.Mesh(new THREE.BoxGeometry(0.68, 0.22, 0.32), new THREE.MeshBasicMaterial({ color: 0xfef08a }));
      sign.position.set(0, 1.18, 0.05);
      body.add(sign);
    } else if (kind === "police") {
      const barBase = new THREE.Mesh(new THREE.BoxGeometry(1.2, 0.08, 0.28), darkTrim);
      barBase.position.set(0, 1.1, 0.05);
      const barL = new THREE.Mesh(new THREE.BoxGeometry(0.5, 0.16, 0.24), new THREE.MeshBasicMaterial({ color: 0xef4444 }));
      barL.position.set(-0.3, 1.18, 0.05);
      const barR = new THREE.Mesh(new THREE.BoxGeometry(0.5, 0.16, 0.24), new THREE.MeshBasicMaterial({ color: 0x3b82f6 }));
      barR.position.set(0.3, 1.18, 0.05);
      const pushBar = new THREE.Mesh(new THREE.BoxGeometry(1.5, 0.26, 0.16), darkTrim);
      pushBar.position.set(0, 0.38, -1.92);
      body.add(barBase, barL, barR, pushBar);
    } else {
      // GT Wing on twin pylons + cyan underglow
      const wing = new THREE.Mesh(new THREE.BoxGeometry(1.96, 0.07, 0.34), accentMat);
      wing.position.set(0, 1.02, 1.66);
      [-0.55, 0.55].forEach((px) => {
        const pylon = new THREE.Mesh(new THREE.BoxGeometry(0.06, 0.3, 0.2), darkTrim);
        pylon.position.set(px, 0.85, 1.66);
        body.add(pylon);
      });
      const underglow = new THREE.Mesh(
        new THREE.PlaneGeometry(1.8, 3.3),
        new THREE.MeshBasicMaterial({ color: 0x00f0ff, transparent: true, opacity: 0.45, side: THREE.DoubleSide })
      );
      underglow.rotation.x = -Math.PI / 2;
      underglow.position.y = 0.06;
      body.add(wing, underglow);
    }

    // Glass headlight lenses, warm projectors and separate rear lamps.
    const headlightMat = new THREE.MeshPhysicalMaterial({ color: 0xe8f2e8, emissive: 0xf2d8a2, emissiveIntensity: 0.26, roughness: 0.18, metalness: 0.08, clearcoat: 1 });
    const hlL = new THREE.Mesh(new THREE.BoxGeometry(0.42, 0.13, 0.055), headlightMat);
    hlL.position.set(-0.64, 0.54, -1.9);
    const hlR = hlL.clone();
    hlR.position.x = 0.62;
    const rearPanel = new THREE.Mesh(new THREE.BoxGeometry(1.42, 0.26, 0.06), darkTrim);
    rearPanel.position.set(0, 0.48, 1.88);
    const diffuser = new THREE.Mesh(new THREE.BoxGeometry(1.55, 0.18, 0.28), darkTrim);
    diffuser.position.set(0, 0.24, 1.72);
    const diffuserFinGeo = new THREE.BoxGeometry(0.055, 0.16, 0.24);
    [-0.48, -0.16, 0.16, 0.48].forEach((x) => {
      const fin = new THREE.Mesh(diffuserFinGeo, chromeMat);
      fin.position.set(x, 0.22, 1.75);
      body.add(fin);
    });
    const rearLampMat = new THREE.MeshBasicMaterial({ color: 0xff5264 });
    const tlL = new THREE.Mesh(new THREE.BoxGeometry(0.68, 0.11, 0.075), rearLampMat);
    tlL.position.set(-0.57, 0.56, 1.93);
    const tlR = tlL.clone();
    tlR.position.x = 0.55;
    const brakeStrip = new THREE.Mesh(new THREE.BoxGeometry(0.52, 0.035, 0.05), new THREE.MeshBasicMaterial({ color: 0xff8790 }));
    brakeStrip.position.set(0, 0.66, 1.91);
    const plate = new THREE.Mesh(new THREE.BoxGeometry(0.5, 0.16, 0.035), new THREE.MeshStandardMaterial({ color: 0xe8dfc8, roughness: 0.52 }));
    plate.position.set(0, 0.39, 1.94);
    body.add(hlL, hlR, rearPanel, diffuser, tlL, tlR, brakeStrip, plate);

    const wheelGlow = kind === "car" ? 0x00f0ff : kind === "police" ? 0x3b82f6 : null;
    [[-1.0, 0.38, -1.16], [1.0, 0.38, -1.16], [-1.0, 0.38, 1.16], [1.0, 0.38, 1.16]].forEach(([wx, wy, wz]) => {
      const wg = makeAlloyWheel(0.38, 0.28, tireMat, rimMat, wheelGlow);
      wg.position.set(wx, wy, wz);
      root.add(wg);
      wheels.push(wg);
    });
  }

  return { root, body, wheels, doors, doorPrompts };
}
export function makeArtDecoHotel(width, height, depth, baseColor, trimColor, winColor) {
  const g = new THREE.Group();
  const tex = makeBuildingTexture(baseColor, winColor);
  const mainMat = new THREE.MeshStandardMaterial({ map: tex, roughness: 0.35 });
  const trimMat = new THREE.MeshStandardMaterial({ color: trimColor, roughness: 0.48 });

  // Ground lobby podium
  const lobby = new THREE.Mesh(new THREE.BoxGeometry(width + 1.2, 2.5, depth + 1.2), trimMat);
  lobby.position.y = 1.25;
  lobby.castShadow = true;
  lobby.receiveShadow = true;
  g.add(lobby);
  const shopfront = new THREE.Mesh(new THREE.BoxGeometry(width * 0.72, 1.45, 0.08), new THREE.MeshStandardMaterial({ color: 0x193849, roughness: 0.2, metalness: 0.38 }));
  shopfront.position.set(0, 1.25, depth / 2 + 0.62);
  g.add(shopfront);

  // Main tower
  const tower = new THREE.Mesh(new THREE.BoxGeometry(width, height, depth), mainMat);
  tower.position.y = height / 2;
  tower.castShadow = true;
  tower.receiveShadow = true;
  g.add(tower);

  // Three setbacks create a recognizable Miami Art Deco crown.
  [[0.86, 1.1, height - 0.35], [0.66, 1.45, height + 0.85], [0.42, 1.5, height + 2.3]].forEach(([scale, tierH, y]) => {
    const tier = new THREE.Mesh(new THREE.BoxGeometry(width * scale, tierH, depth * scale), trimMat);
    tier.position.y = y;
    tier.castShadow = true;
    g.add(tier);
  });
  const roofline = new THREE.Mesh(new THREE.BoxGeometry(width + 0.3, 0.2, depth + 0.3), new THREE.MeshBasicMaterial({ color: trimColor }));
  roofline.position.y = height + 0.12;
  g.add(roofline);
  [-0.38, 0, 0.38].forEach((x) => {
    const fin = new THREE.Mesh(new THREE.BoxGeometry(Math.max(0.16, width * 0.035), height * 0.72, 0.18), trimMat);
    fin.position.set(x * width, height * 0.52 + 2.5, depth / 2 + 0.08);
    g.add(fin);
  });

  // Entrance canopy awning facing street
  const awning = new THREE.Mesh(new THREE.BoxGeometry(width * 0.55, 0.35, 2.2), trimMat);
  awning.position.set(0, 2.9, depth / 2 + 1.0);
  g.add(awning);

  return g;
}

export function makeRealisticPalmTree() {
  const g = new THREE.Group();
  const trunkMat = new THREE.MeshStandardMaterial({ color: 0x76533b, roughness: 0.92 });
  const frondMats = [0x397a52, 0x477f57, 0x2f6848].map((color) => new THREE.MeshStandardMaterial({ color, roughness: 0.78, side: THREE.DoubleSide }));

  // Curved 3-segment trunk
  const s1 = new THREE.Mesh(new THREE.CylinderGeometry(0.24, 0.34, 2.0, 8), trunkMat);
  s1.position.set(0, 1.0, 0);
  s1.rotation.z = 0.06;
  const s2 = new THREE.Mesh(new THREE.CylinderGeometry(0.19, 0.24, 2.0, 8), trunkMat);
  s2.position.set(-0.12, 2.9, 0);
  s2.rotation.z = 0.12;
  const s3 = new THREE.Mesh(new THREE.CylinderGeometry(0.14, 0.19, 1.8, 8), trunkMat);
  s3.position.set(-0.34, 4.6, 0);
  s3.rotation.z = 0.16;
  [s1, s2, s3].forEach((s) => {
    s.castShadow = true;
    g.add(s);
  });

  // Leaflets are combined into one mesh per frond to keep the palm detailed and light.
  for (let i = 0; i < 9; i++) {
    const a = (i / 9) * Math.PI * 2;
    const dir = new THREE.Vector3(Math.cos(a), 0, Math.sin(a));
    const side = new THREE.Vector3(-dir.z, 0, dir.x);
    const positions = [];
    const indices = [];
    const addLeaf = (base, tip, width) => {
      const start = positions.length / 3;
      const edge = tip.clone().addScaledVector(side, width);
      const baseEdge = base.clone().addScaledVector(side, width * 0.55);
      positions.push(base.x, base.y, base.z, tip.x, tip.y, tip.z, edge.x, edge.y, edge.z,
        base.x, base.y, base.z, edge.x, edge.y, edge.z, baseEdge.x, baseEdge.y, baseEdge.z);
      indices.push(start, start + 1, start + 2, start + 3, start + 4, start + 5);
    };
    for (let n = 0; n < 13; n++) {
      const t = 0.12 + n * 0.06;
      const center = new THREE.Vector3(-0.42, 5.3 - t * t * 2.0, 0).addScaledVector(dir, t * 4.6);
      const length = 0.78 * (1 - t * 0.5);
      for (const sign of [-1, 1]) {
        const base = center.clone().addScaledVector(side, sign * 0.04);
        const tip = center.clone().addScaledVector(side, sign * length).addScaledVector(dir, 0.38);
        addLeaf(base, tip, sign * 0.17);
      }
    }
    const geo = new THREE.BufferGeometry();
    geo.setAttribute("position", new THREE.Float32BufferAttribute(positions, 3));
    geo.setIndex(indices);
    geo.computeVertexNormals();
    const frond = new THREE.Mesh(geo, frondMats[i % frondMats.length]);
    frond.castShadow = true;
    g.add(frond);
  }
  return g;
}

export function buildCityWorld(scene) {
  const colliders = [];
  const addCollider = (cx, cz, halfW, halfD) => {
    colliders.push({
      minX: cx - halfW,
      maxX: cx + halfW,
      minZ: cz - halfD,
      maxZ: cz + halfD,
    });
  };

  // Dark violet grid water gives the city a clean toy-world stage.
  const gridCanvas = document.createElement("canvas");
  gridCanvas.width = 512;
  gridCanvas.height = 512;
  const gridCtx = gridCanvas.getContext("2d");
  const gridFill = gridCtx.createLinearGradient(0, 0, 512, 512);
  gridFill.addColorStop(0, "#4f96a8");
  gridFill.addColorStop(1, "#2a5078");
  gridCtx.fillStyle = gridFill;
  gridCtx.fillRect(0, 0, 512, 512);
  gridCtx.strokeStyle = "rgba(159, 221, 238, .48)";
  gridCtx.lineWidth = 1.6;
  for (let p = 0; p <= 512; p += 64) {
    gridCtx.beginPath();
    gridCtx.moveTo(p, 0);
    gridCtx.lineTo(p, 512);
    gridCtx.stroke();
    gridCtx.beginPath();
    gridCtx.moveTo(0, p);
    gridCtx.lineTo(512, p);
    gridCtx.stroke();
  }
  gridCtx.strokeStyle = "rgba(196, 244, 247, .2)";
  gridCtx.lineWidth = 1.2;
  for (let y = 24; y < 512; y += 64) {
    for (let x = 24; x < 512; x += 64) {
      gridCtx.beginPath();
      gridCtx.ellipse(x, y, 13, 4, 0, Math.PI * 0.08, Math.PI * 0.92);
      gridCtx.stroke();
    }
  }
  gridCtx.strokeStyle = "rgba(251, 125, 222, .88)";
  gridCtx.lineWidth = 2.5;
  for (let y = 32; y < 512; y += 64) {
    for (let x = 32; x < 512; x += 64) {
      gridCtx.beginPath();
      gridCtx.moveTo(x - 4, y - 4);
      gridCtx.lineTo(x + 4, y + 4);
      gridCtx.moveTo(x + 4, y - 4);
      gridCtx.lineTo(x - 4, y + 4);
      gridCtx.stroke();
    }
  }
  const gridTexture = new THREE.CanvasTexture(gridCanvas);
  gridTexture.colorSpace = THREE.SRGBColorSpace;
  gridTexture.wrapS = THREE.RepeatWrapping;
  gridTexture.wrapT = THREE.RepeatWrapping;
  gridTexture.repeat.set(2.5, 2.25);

  const ocean = new THREE.Mesh(
    new THREE.PlaneGeometry(420, 380),
    new THREE.MeshBasicMaterial({ map: gridTexture, color: 0xffffff })
  );
  ocean.rotation.x = -Math.PI / 2;
  ocean.position.set(0, -0.92, 0);
  scene.add(ocean);

  const addFloatingShelf = (cx, cz, width, depth, accent) => {
    const strataMat = new THREE.MeshStandardMaterial({
      color: 0x292234,
      emissive: accent,
      emissiveIntensity: 0.12,
      metalness: 0.3,
      roughness: 0.46,
    });
    const upperShelf = new THREE.Mesh(new THREE.BoxGeometry(width * 0.94, 0.68, depth * 0.94), strataMat);
    upperShelf.position.set(cx, -1.08, cz);
    upperShelf.castShadow = true;
    upperShelf.receiveShadow = true;
    const lowerShelf = new THREE.Mesh(new THREE.BoxGeometry(width * 0.84, 0.56, depth * 0.84), strataMat);
    lowerShelf.position.set(cx, -1.7, cz);
    lowerShelf.castShadow = true;
    scene.add(upperShelf, lowerShelf);

    const edge = new THREE.LineSegments(
      new THREE.EdgesGeometry(new THREE.BoxGeometry(width * 0.94, 0.68, depth * 0.94)),
      new THREE.LineBasicMaterial({ color: accent, transparent: true, opacity: 0.84 })
    );
    edge.position.set(cx, -1.08, cz);
    scene.add(edge);
  };

  const cityBaseMat = new THREE.MeshStandardMaterial({ color: 0xd8c9ad, roughness: 0.92 });
  const grassMat = new THREE.MeshStandardMaterial({ color: 0x567b57, roughness: 0.94 });
  const sandMat = new THREE.MeshStandardMaterial({ color: 0xd9bd87, roughness: 0.95 });

  // 1. WEST MAINLAND ISLAND
  const westIsland = new THREE.Mesh(new THREE.BoxGeometry(92, 0.8, 182), cityBaseMat);
  westIsland.position.set(-66, -0.35, 0);
  westIsland.receiveShadow = true;
  scene.add(westIsland);
  addFloatingShelf(-66, 0, 92, 182, 0xf067c8);

  // 2. EAST VICE BEACH ISLAND + GOLDEN BEACH
  const eastIsland = new THREE.Mesh(new THREE.BoxGeometry(50, 0.8, 168), cityBaseMat);
  eastIsland.position.set(61, -0.35, -2);
  eastIsland.receiveShadow = true;
  scene.add(eastIsland);
  addFloatingShelf(61, -2, 50, 168, 0x61d5f0);

  const beach = new THREE.Mesh(new THREE.BoxGeometry(18, 0.72, 170), sandMat);
  beach.position.set(86, -0.34, -2);
  beach.receiveShadow = true;
  scene.add(beach);
  addFloatingShelf(86, -2, 18, 170, 0xf7b86c);

  // 3. CENTRAL BAY ISLANDS: Starfish, Prawn & Leaf Links
  const starfish = new THREE.Mesh(new THREE.BoxGeometry(28, 0.8, 28), grassMat);
  starfish.position.set(10, -0.35, 0);
  starfish.receiveShadow = true;
  scene.add(starfish);
  addFloatingShelf(10, 0, 28, 28, 0xf7b86c);

  const prawn = new THREE.Mesh(new THREE.BoxGeometry(24, 0.8, 24), cityBaseMat);
  prawn.position.set(10, -0.35, -55);
  prawn.receiveShadow = true;
  scene.add(prawn);
  addFloatingShelf(10, -55, 24, 24, 0x61d5f0);

  const leafLinks = new THREE.Mesh(new THREE.BoxGeometry(20, 0.8, 28), grassMat);
  leafLinks.position.set(28, -0.35, -26);
  leafLinks.receiveShadow = true;
  scene.add(leafLinks);
  addFloatingShelf(28, -26, 20, 28, 0x68d69b);

  const shoreMat = new THREE.MeshBasicMaterial({ color: 0x6de1e3, transparent: true, opacity: 0.68 });
  const addShoreline = (cx, cz, width, depth) => {
    const shoreY = -0.77;
    const longShore = new THREE.BoxGeometry(0.32, 0.06, depth + 0.36);
    const shortShore = new THREE.BoxGeometry(width + 0.36, 0.06, 0.32);
    const west = new THREE.Mesh(longShore, shoreMat);
    const east = new THREE.Mesh(longShore, shoreMat);
    const north = new THREE.Mesh(shortShore, shoreMat);
    const south = new THREE.Mesh(shortShore, shoreMat);
    west.position.set(cx - width / 2 - 0.08, shoreY, cz);
    east.position.set(cx + width / 2 + 0.08, shoreY, cz);
    north.position.set(cx, shoreY, cz - depth / 2 - 0.08);
    south.position.set(cx, shoreY, cz + depth / 2 + 0.08);
    scene.add(west, east, north, south);
  };
  addShoreline(-66, 0, 92, 182);
  addShoreline(65.5, -2, 59, 168);
  addShoreline(10, 0, 28, 28);
  addShoreline(10, -55, 24, 24);
  addShoreline(28, -26, 20, 28);

  // CRISP ASPHALT ROADS + SIDEWALKS + CROSSWALKS
  const asphaltCanvas = document.createElement("canvas");
  asphaltCanvas.width = 256;
  asphaltCanvas.height = 256;
  const asphaltCtx = asphaltCanvas.getContext("2d");
  const asphaltTone = asphaltCtx.createLinearGradient(0, 0, 256, 256);
  asphaltTone.addColorStop(0, "#303543");
  asphaltTone.addColorStop(0.5, "#242a37");
  asphaltTone.addColorStop(1, "#343342");
  asphaltCtx.fillStyle = asphaltTone;
  asphaltCtx.fillRect(0, 0, 256, 256);
  for (let i = 0; i < 2200; i++) {
    const shade = Math.random() > 0.5 ? 255 : 8;
    const alpha = 0.025 + Math.random() * 0.07;
    asphaltCtx.fillStyle = `rgba(${shade},${shade},${shade},${alpha})`;
    asphaltCtx.fillRect(Math.random() * 256, Math.random() * 256, 1 + Math.random() * 2, 1 + Math.random() * 2);
  }
  const asphaltTexture = new THREE.CanvasTexture(asphaltCanvas);
  asphaltTexture.colorSpace = THREE.SRGBColorSpace;
  asphaltTexture.wrapS = THREE.RepeatWrapping;
  asphaltTexture.wrapT = THREE.RepeatWrapping;
  asphaltTexture.repeat.set(2, 2);
  const roadMat = new THREE.MeshStandardMaterial({ map: asphaltTexture, color: 0xffffff, roughness: 0.9, metalness: 0.12 });
  const whitePaintMat = new THREE.MeshBasicMaterial({ color: 0xe7e0d4 });
  const curbPink = new THREE.MeshStandardMaterial({ color: 0xc87978, roughness: 0.7 });
  const curbCyan = new THREE.MeshStandardMaterial({ color: 0x83aaa4, roughness: 0.7 });
  const sidewalkMat = new THREE.MeshStandardMaterial({ color: 0xc2b8a6, roughness: 0.94 });
  const doubleYellowMat = new THREE.MeshBasicMaterial({ color: 0xf6c76e });
  const laneWhiteMat = new THREE.MeshBasicMaterial({ color: 0xd9e1df });
  const avenueWidth = 12.5;
  const streetWidth = 12.5;
  const sidewalkWidth = 3.0;

  const addVerticalSidewalks = (x, length, centerZ) => {
    [-1, 1].forEach((side) => {
      const pavement = new THREE.Mesh(new THREE.PlaneGeometry(sidewalkWidth, length), sidewalkMat);
      pavement.rotation.x = -Math.PI / 2;
      pavement.position.set(x + side * (avenueWidth / 2 + sidewalkWidth / 2 + 0.42), 0.055, centerZ);
      pavement.receiveShadow = true;
      scene.add(pavement);
    });
  };

  const addHorizontalSidewalks = (centerX, z, length, roadWidth) => {
    [-1, 1].forEach((side) => {
      const pavement = new THREE.Mesh(new THREE.PlaneGeometry(length, sidewalkWidth), sidewalkMat);
      pavement.rotation.x = -Math.PI / 2;
      pavement.position.set(centerX, 0.055, z + side * (roadWidth / 2 + sidewalkWidth / 2 + 0.42));
      pavement.receiveShadow = true;
      scene.add(pavement);
    });
  };

  // East Island Avenues
  [62, 46].forEach((rx) => {
    const r = new THREE.Mesh(new THREE.PlaneGeometry(avenueWidth, 148), roadMat);
    r.rotation.x = -Math.PI / 2;
    r.position.set(rx, 0.06, -4);
    r.receiveShadow = true;
    scene.add(r);
    for (let z = -72; z <= 64; z += 8) {
      [-0.17, 0.17].forEach((offset) => {
        const centerLine = new THREE.Mesh(new THREE.PlaneGeometry(0.13, 3.3), doubleYellowMat);
        centerLine.rotation.x = -Math.PI / 2;
        centerLine.position.set(rx + offset, 0.082, z);
        scene.add(centerLine);
      });
      [-3.15, 3.15].forEach((offset) => {
        const divider = new THREE.Mesh(new THREE.PlaneGeometry(0.1, 2.4), laneWhiteMat);
        divider.rotation.x = -Math.PI / 2;
        divider.position.set(rx + offset, 0.082, z);
        scene.add(divider);
      });
    }
    const cL = new THREE.Mesh(new THREE.BoxGeometry(0.32, 0.18, 148), curbPink);
    cL.position.set(rx - avenueWidth / 2, 0.08, -4);
    const cR = new THREE.Mesh(new THREE.BoxGeometry(0.32, 0.18, 148), curbCyan);
    cR.position.set(rx + avenueWidth / 2, 0.08, -4);
    scene.add(cL, cR);
    addVerticalSidewalks(rx, 148, -4);
  });

  [-55, -16, 28, 55].forEach((rz) => {
    const r = new THREE.Mesh(new THREE.PlaneGeometry(34, streetWidth), roadMat);
    r.rotation.x = -Math.PI / 2;
    r.position.set(56, 0.065, rz);
    r.receiveShadow = true;
    scene.add(r);
    for (let x = 40; x <= 72; x += 8) {
      [-0.17, 0.17].forEach((offset) => {
        const centerLine = new THREE.Mesh(new THREE.PlaneGeometry(3.2, 0.13), doubleYellowMat);
        centerLine.rotation.x = -Math.PI / 2;
        centerLine.position.set(x, 0.084, rz + offset);
        scene.add(centerLine);
      });
      [-3.15, 3.15].forEach((offset) => {
        const divider = new THREE.Mesh(new THREE.PlaneGeometry(2.4, 0.1), laneWhiteMat);
        divider.rotation.x = -Math.PI / 2;
        divider.position.set(x, 0.084, rz + offset);
        scene.add(divider);
      });
    }
    addHorizontalSidewalks(56, rz, 34, streetWidth);
  });

  // West Mainland Avenues
  [-35, -55, -82].forEach((rx) => {
    const r = new THREE.Mesh(new THREE.PlaneGeometry(avenueWidth, 160), roadMat);
    r.rotation.x = -Math.PI / 2;
    r.position.set(rx, 0.06, 2);
    r.receiveShadow = true;
    scene.add(r);
    for (let z = -72; z <= 74; z += 8) {
      [-0.17, 0.17].forEach((offset) => {
        const centerLine = new THREE.Mesh(new THREE.PlaneGeometry(0.13, 3.3), doubleYellowMat);
        centerLine.rotation.x = -Math.PI / 2;
        centerLine.position.set(rx + offset, 0.082, z);
        scene.add(centerLine);
      });
      [-3.15, 3.15].forEach((offset) => {
        const divider = new THREE.Mesh(new THREE.PlaneGeometry(0.1, 2.4), laneWhiteMat);
        divider.rotation.x = -Math.PI / 2;
        divider.position.set(rx + offset, 0.082, z);
        scene.add(divider);
      });
    }
    addVerticalSidewalks(rx, 160, 2);
  });

  [-62, -32, 0, 22, 55, 74].forEach((rz) => {
    const r = new THREE.Mesh(new THREE.PlaneGeometry(72, streetWidth), roadMat);
    r.rotation.x = -Math.PI / 2;
    r.position.set(-56, 0.065, rz);
    r.receiveShadow = true;
    scene.add(r);
    for (let x = -90; x <= -22; x += 8) {
      [-0.17, 0.17].forEach((offset) => {
        const centerLine = new THREE.Mesh(new THREE.PlaneGeometry(3.2, 0.13), doubleYellowMat);
        centerLine.rotation.x = -Math.PI / 2;
        centerLine.position.set(x, 0.084, rz + offset);
        scene.add(centerLine);
      });
      [-3.15, 3.15].forEach((offset) => {
        const divider = new THREE.Mesh(new THREE.PlaneGeometry(2.4, 0.1), laneWhiteMat);
        divider.rotation.x = -Math.PI / 2;
        divider.position.set(x, 0.084, rz + offset);
        scene.add(divider);
      });
    }
    addHorizontalSidewalks(-56, rz, 72, streetWidth);
  });

  // Zebra Crosswalks (aligned to real intersections on both north & south sides)
  [[62, -55], [62, -16], [62, 28], [62, 55], [-55, -62], [-55, -32], [-55, 0], [-55, 22]].forEach(([cx, cz]) => {
    [-7.2, 7.2].forEach((dz) => {
      for (let s = -4.0; s <= 4.0; s += 1.15) {
        const bar = new THREE.Mesh(new THREE.PlaneGeometry(0.66, 2.0), whitePaintMat);
        bar.rotation.x = -Math.PI / 2;
        bar.position.set(cx + s, 0.085, cz + dz);
        scene.add(bar);
      }
    });
  });

  // 3 VICE CITY BRIDGES OVER THE BAY
  const bridgeRailMat = new THREE.MeshStandardMaterial({ color: 0xf8fafc, metalness: 0.3 });
  const bridgeWaterSpans = [
    [[-12, 8], [30, 6]], // z=0: West->Starfish [-20,-4] & Starfish->East [24,36]
    [[-11, 9], [29, 7]], // z=-55: West->Prawn [-20,-2] & Prawn->East [22,36]
    [[8, 28]],           // z=55: Viceport Causeway [-20,36]
  ];
  [0, -55, 55].forEach((bz, bi) => {
    const bDeck = new THREE.Mesh(new THREE.BoxGeometry(72, 0.4, 14.5), roadMat);
    bDeck.position.set(10, -0.05, bz);
    bDeck.receiveShadow = true;
    scene.add(bDeck);

    for (let x = -24; x <= 44; x += 8) {
      [-0.17, 0.17].forEach((offset) => {
        const centerLine = new THREE.Mesh(new THREE.PlaneGeometry(3.3, 0.13), doubleYellowMat);
        centerLine.rotation.x = -Math.PI / 2;
        centerLine.position.set(x, 0.16, bz + offset);
        scene.add(centerLine);
      });
      [-3.25, 3.25].forEach((offset) => {
        const divider = new THREE.Mesh(new THREE.PlaneGeometry(2.3, 0.1), laneWhiteMat);
        divider.rotation.x = -Math.PI / 2;
        divider.position.set(x, 0.16, bz + offset);
        scene.add(divider);
      });
    }

    const glowCol = bi === 0 ? 0xf43f5e : bi === 1 ? 0x06b6d4 : 0xfbbf24;
    [-7.2, 7.2].forEach((rz) => {
      const rail = new THREE.Mesh(new THREE.BoxGeometry(72, 0.55, 0.28), bridgeRailMat);
      rail.position.set(10, 0.35, bz + rz);
      const neon = new THREE.Mesh(
        new THREE.BoxGeometry(72, 0.16, 0.34),
        new THREE.MeshBasicMaterial({ color: glowCol })
      );
      neon.position.set(10, 0.68, bz + rz);
      scene.add(rail, neon);

      bridgeWaterSpans[bi].forEach(([spanCx, spanHalfW]) => {
        addCollider(spanCx, bz + rz, spanHalfW, 0.35);
      });
    });
  });

  const barricadeCanvas = document.createElement("canvas");
  barricadeCanvas.width = 512;
  barricadeCanvas.height = 128;
  const barricadeCtx = barricadeCanvas.getContext("2d");
  barricadeCtx.fillStyle = "#eee2d2";
  barricadeCtx.fillRect(0, 0, 512, 128);
  barricadeCtx.save();
  barricadeCtx.beginPath();
  barricadeCtx.rect(0, 0, 512, 128);
  barricadeCtx.clip();
  barricadeCtx.strokeStyle = "#e94f78";
  barricadeCtx.lineWidth = 38;
  for (let x = -160; x < 600; x += 96) {
    barricadeCtx.beginPath();
    barricadeCtx.moveTo(x, 142);
    barricadeCtx.lineTo(x + 96, -14);
    barricadeCtx.stroke();
  }
  barricadeCtx.restore();
  const barricadeTexture = new THREE.CanvasTexture(barricadeCanvas);
  barricadeTexture.colorSpace = THREE.SRGBColorSpace;
  const barricadeMat = new THREE.MeshStandardMaterial({ map: barricadeTexture, roughness: 0.54 });

  const closureCanvas = document.createElement("canvas");
  closureCanvas.width = 512;
  closureCanvas.height = 120;
  const closureCtx = closureCanvas.getContext("2d");
  closureCtx.fillStyle = "#171621";
  closureCtx.fillRect(0, 0, 512, 120);
  closureCtx.strokeStyle = "#ff6c9e";
  closureCtx.lineWidth = 9;
  closureCtx.strokeRect(5, 5, 502, 110);
  closureCtx.fillStyle = "#fff4ec";
  closureCtx.font = "900 46px Inter, Arial, sans-serif";
  closureCtx.textAlign = "center";
  closureCtx.textBaseline = "middle";
  closureCtx.fillText("ROAD CLOSED", 256, 48);
  closureCtx.fillStyle = "#9fe8ee";
  closureCtx.font = "700 17px Inter, Arial, sans-serif";
  closureCtx.fillText("NO THROUGH ROAD", 256, 91);
  const closureTexture = new THREE.CanvasTexture(closureCanvas);
  closureTexture.colorSpace = THREE.SRGBColorSpace;
  const closureSignMat = new THREE.MeshBasicMaterial({ map: closureTexture, side: THREE.DoubleSide });

  const addRoadClosure = (x, z, roadAxis, span) => {
    const barrier = new THREE.Group();
    const alongX = roadAxis === "z";
    const rail = new THREE.Mesh(
      new THREE.BoxGeometry(alongX ? span : 0.34, 0.62, alongX ? 0.34 : span),
      barricadeMat
    );
    rail.position.y = 0.58;
    rail.castShadow = true;
    barrier.add(rail);

    const postGeo = new THREE.CylinderGeometry(0.09, 0.12, 0.92, 8);
    [-span * 0.43, span * 0.43].forEach((offset) => {
      const post = new THREE.Mesh(postGeo, bridgeRailMat);
      post.position.set(alongX ? offset : 0, 0.46, alongX ? 0 : offset);
      post.castShadow = true;
      barrier.add(post);
      const beacon = new THREE.Mesh(
        new THREE.SphereGeometry(0.16, 10, 8),
        new THREE.MeshBasicMaterial({ color: 0xff9b67 })
      );
      beacon.position.set(alongX ? offset : 0, 1.03, alongX ? 0 : offset);
      barrier.add(beacon);
    });

    const sign = new THREE.Mesh(new THREE.PlaneGeometry(5.6, 1.1), closureSignMat);
    sign.position.set(alongX ? 0 : 0.23, 1.56, alongX ? 0.23 : 0);
    if (!alongX) sign.rotation.y = Math.PI / 2;
    sign.castShadow = true;
    barrier.add(sign);
    barrier.position.set(x, 0, z);
    scene.add(barrier);

    if (alongX) addCollider(x, z, span / 2 + sidewalkWidth, 0.42);
    else addCollider(x, z, 0.42, span / 2 + sidewalkWidth);
  };

  [-78, 70].forEach((z) => [46, 62].forEach((x) => addRoadClosure(x, z, "z", avenueWidth)));
  [-78, 82].forEach((z) => [-35, -55, -82].forEach((x) => addRoadClosure(x, z, "z", avenueWidth)));
  [-55, -16, 28, 55].forEach((z) => addRoadClosure(73, z, "x", streetWidth));
  [-62, -32, 0, 22, 55, 74].forEach((z) => {
    addRoadClosure(-92, z, "x", streetWidth);
    if (z !== 0 && z !== 55) addRoadClosure(-20, z, "x", streetWidth);
  });

  // YACHTS IN VICE CITY BAY
  const yachtBowShape = new THREE.Shape();
  yachtBowShape.moveTo(-1.6, 0);
  yachtBowShape.lineTo(1.6, 0);
  yachtBowShape.lineTo(0, 3.2);
  yachtBowShape.closePath();
  const yachtBowGeo = new THREE.ExtrudeGeometry(yachtBowShape, { depth: 1.2, bevelEnabled: false });
  yachtBowGeo.rotateX(Math.PI / 2);

  [[-4, 24], [22, -40], [30, 32]].forEach(([yx, yz]) => {
    const yacht = new THREE.Group();
    yacht.position.set(yx, 0.2, yz);
    const hullMat = new THREE.MeshStandardMaterial({ color: 0xf8fafc, roughness: 0.3 });
    const hull = new THREE.Mesh(new THREE.BoxGeometry(3.2, 1.2, 6.2), hullMat);
    hull.castShadow = true;
    const bow = new THREE.Mesh(yachtBowGeo, hullMat);
    bow.position.set(0, 0.6, -3.1);
    bow.rotation.y = Math.PI;
    bow.castShadow = true;
    const accentStripe = new THREE.Mesh(
      new THREE.BoxGeometry(3.26, 0.2, 6.3),
      new THREE.MeshStandardMaterial({ color: 0x0ea5e9, roughness: 0.25 })
    );
    accentStripe.position.y = 0.25;
    const deck = new THREE.Mesh(
      new THREE.BoxGeometry(2.85, 0.14, 5.8),
      new THREE.MeshStandardMaterial({ color: 0xb45309, roughness: 0.75 })
    );
    deck.position.y = 0.65;
    const cabin = new THREE.Mesh(
      new THREE.BoxGeometry(2.2, 0.9, 3.6),
      new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 0.25 })
    );
    cabin.position.set(0, 1.15, 0.7);
    cabin.castShadow = true;
    const windshield = new THREE.Mesh(
      new THREE.BoxGeometry(2.26, 0.42, 1.4),
      new THREE.MeshStandardMaterial({ color: 0x0f172a, roughness: 0.1, metalness: 0.9 })
    );
    windshield.position.set(0, 1.25, -0.35);
    const flybridge = new THREE.Mesh(
      new THREE.BoxGeometry(2.0, 0.18, 1.6),
      new THREE.MeshStandardMaterial({ color: 0x0ea5e9, roughness: 0.3 })
    );
    flybridge.position.set(0, 1.68, 1.2);
    yacht.add(hull, bow, accentStripe, deck, cabin, windshield, flybridge);
    scene.add(yacht);
  });

  // ESCOBAR INTERNATIONAL AIRPORT (-82, 62)
  const runway = new THREE.Mesh(
    new THREE.PlaneGeometry(16, 52),
    new THREE.MeshStandardMaterial({ color: 0x475569, roughness: 0.8 })
  );
  runway.rotation.x = -Math.PI / 2;
  runway.position.set(-98, 0.08, 58);
  runway.receiveShadow = true;
  scene.add(runway);
  for (let z = 36; z <= 80; z += 6) {
    const mk = new THREE.Mesh(new THREE.PlaneGeometry(0.45, 2.8), whitePaintMat);
    mk.rotation.x = -Math.PI / 2;
    mk.position.set(-98, 0.09, z);
    scene.add(mk);
  }
  const plane = new THREE.Group();
  plane.position.set(-96, 0.08, 46);
  const planeBodyMat = new THREE.MeshStandardMaterial({ color: 0xf8fafc, roughness: 0.3, metalness: 0.25 });
  const planeAccentMat = new THREE.MeshStandardMaterial({ color: 0xa855f7, roughness: 0.35 });
  const planeDarkMat = new THREE.MeshStandardMaterial({ color: 0x1e293b, roughness: 0.6 });
  const fuse = new THREE.Mesh(new THREE.CylinderGeometry(1.05, 1.1, 11.5, 14), planeBodyMat);
  fuse.rotation.x = Math.PI / 2;
  fuse.position.y = 1.6;
  fuse.castShadow = true;
  const noseCone = new THREE.Mesh(new THREE.ConeGeometry(1.05, 2.6, 14), planeBodyMat);
  noseCone.rotation.x = -Math.PI / 2;
  noseCone.position.set(0, 1.6, -7.05);
  noseCone.castShadow = true;
  const cockpitGlass = new THREE.Mesh(
    new THREE.BoxGeometry(1.1, 0.42, 0.9),
    new THREE.MeshStandardMaterial({ color: 0x090d16, roughness: 0.1, metalness: 0.9 })
  );
  cockpitGlass.position.set(0, 2.15, -5.4);
  const wings = new THREE.Mesh(new THREE.BoxGeometry(13.5, 0.18, 2.5), planeAccentMat);
  wings.position.set(0, 1.35, -0.2);
  wings.castShadow = true;
  [-2.8, 2.8].forEach((ex) => {
    const eng = new THREE.Mesh(new THREE.CylinderGeometry(0.38, 0.42, 1.8, 10), planeDarkMat);
    eng.rotation.x = Math.PI / 2;
    eng.position.set(ex, 0.98, -0.8);
    eng.castShadow = true;
    plane.add(eng);
  });
  const tailPlane = new THREE.Mesh(new THREE.BoxGeometry(4.6, 0.14, 1.4), planeAccentMat);
  tailPlane.position.set(0, 1.75, 5.2);
  const tailFin = new THREE.Mesh(new THREE.BoxGeometry(0.18, 2.4, 2.0), planeAccentMat);
  tailFin.position.set(0, 2.85, 5.0);
  tailFin.castShadow = true;
  // Tricycle landing gear touching runway
  [[0, -4.4], [-1.6, 0.6], [1.6, 0.6]].forEach(([gx, gz]) => {
    const strut = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.08, 1.05, 8), planeDarkMat);
    strut.position.set(gx, 0.72, gz);
    const tire = new THREE.Mesh(new THREE.CylinderGeometry(0.32, 0.32, 0.24, 12), planeDarkMat);
    tire.rotation.z = Math.PI / 2;
    tire.position.set(gx, 0.32, gz);
    tire.castShadow = true;
    plane.add(strut, tire);
  });
  plane.add(fuse, noseCone, cockpitGlass, wings, tailPlane, tailFin);
  scene.add(plane);

  // VICEPORT HARBOUR PIER & CARGO SHIP (-35, 74)
  const pier = new THREE.Mesh(
    new THREE.BoxGeometry(24, 0.7, 14),
    new THREE.MeshStandardMaterial({ color: 0xb45309, roughness: 0.85 })
  );
  pier.position.set(-18, 0.2, 74);
  pier.receiveShadow = true;
  scene.add(pier);
  const ship = new THREE.Group();
  ship.position.set(-4, 0, 78);
  const shipHullMat = new THREE.MeshStandardMaterial({ color: 0x0d9488, roughness: 0.5 });
  const shipHull = new THREE.Mesh(new THREE.BoxGeometry(10, 3.2, 20), shipHullMat);
  shipHull.position.y = 1.2;
  shipHull.castShadow = true;
  shipHull.receiveShadow = true;
  const shipWaterline = new THREE.Mesh(
    new THREE.BoxGeometry(10.12, 0.6, 20.12),
    new THREE.MeshStandardMaterial({ color: 0x991b1b, roughness: 0.6 })
  );
  shipWaterline.position.y = 0.2;
  const shipBowShape = new THREE.Shape();
  shipBowShape.moveTo(-5, 0);
  shipBowShape.lineTo(5, 0);
  shipBowShape.lineTo(0, 5.2);
  shipBowShape.closePath();
  const shipBowGeo = new THREE.ExtrudeGeometry(shipBowShape, { depth: 3.2, bevelEnabled: false });
  shipBowGeo.rotateX(Math.PI / 2);
  const shipBow = new THREE.Mesh(shipBowGeo, shipHullMat);
  shipBow.position.set(0, 2.8, -10);
  shipBow.rotation.y = Math.PI;
  shipBow.castShadow = true;
  // Stern deckhouse & bridge
  const deckHouse = new THREE.Mesh(
    new THREE.BoxGeometry(8.2, 2.8, 4.4),
    new THREE.MeshStandardMaterial({ color: 0xf8fafc, roughness: 0.4 })
  );
  deckHouse.position.set(0, 4.2, 6.8);
  deckHouse.castShadow = true;
  const bridge = new THREE.Mesh(
    new THREE.BoxGeometry(9.0, 1.5, 3.0),
    new THREE.MeshStandardMaterial({ color: 0xe2e8f0, roughness: 0.35 })
  );
  bridge.position.set(0, 6.2, 6.6);
  bridge.castShadow = true;
  const bridgeGlass = new THREE.Mesh(
    new THREE.BoxGeometry(9.1, 0.65, 2.0),
    new THREE.MeshStandardMaterial({ color: 0x0f172a, roughness: 0.1, metalness: 0.9 })
  );
  bridgeGlass.position.set(0, 6.3, 6.2);
  const funnel = new THREE.Mesh(
    new THREE.CylinderGeometry(0.65, 0.85, 2.2, 10),
    new THREE.MeshStandardMaterial({ color: 0xf97316, roughness: 0.5 })
  );
  funnel.position.set(0, 7.8, 7.4);
  funnel.castShadow = true;
  ship.add(shipHull, shipWaterline, shipBow, deckHouse, bridge, bridgeGlass, funnel);
  // Stacked shipping containers
  const containerColors = [0xf97316, 0x0ea5e9, 0xfacc15, 0xef4444];
  [-5.2, -1.2, 2.4].forEach((cz, ci) => {
    [-2.4, 2.4].forEach((cx, xi) => {
      for (let layer = 0; layer < 2; layer++) {
        const cMat = new THREE.MeshStandardMaterial({
          color: containerColors[(ci + xi + layer) % containerColors.length],
          roughness: 0.55,
        });
        const box = new THREE.Mesh(new THREE.BoxGeometry(4.2, 1.7, 3.2), cMat);
        box.position.set(cx, 3.65 + layer * 1.72, cz);
        box.castShadow = true;
        ship.add(box);
      }
    });
  });
  scene.add(ship);

  // MULTI-TIERED ART-DECO HOTELS & DOWNTOWN SKYSCRAPERS
  const bConfigs = [
    { bg: "#e39a88", trim: 0xffe0bb, win: "#a9d9de" },
    { bg: "#78b8b8", trim: 0xe4f1df, win: "#a4dce5" },
    { bg: "#d8a86d", trim: 0xffe2a2, win: "#c0e2df" },
    { bg: "#a18db1", trim: 0xf0d9e5, win: "#b8e0e6" },
    { bg: "#b1be8c", trim: 0xf3e5bc, win: "#c2e2db" },
    { bg: "#68a8ad", trim: 0xdaf0df, win: "#addde4" },
  ];

  const buildingSpots = [
    [78, 42.8, 10, 18], [78, 6, 10, 20], [78, -35, 10, 22], [78, -75, 9, 26], [78, 72, 9, 16],
    [10, -10.5, 6, 7], [10, -65, 4.4, 9],
    // Fill the central island blocks with low-rise homes and a golf clubhouse.
    [10, 10.5, 5, 10], [10, -46.5, 5, 12],
    [22, -34, 5.5, 12], [34, -34, 5, 10], [22, -18, 4.5, 11],
    [-101, -81, 12, 34], [-68, -81, 6, 18], [-22.4, -81, 4, 10],
    [-101, -46.5, 10, 27], [-68, -47, 6, 16], [-22.4, -47, 4, 11],
    [-101, -17.5, 10, 20], [-68, -16, 6, 15], [-22.4, -16, 4, 10],
    [-101, 38, 12, 13], [-68, 38, 6, 11], [-22.4, 38, 4, 9],
    [-101, 87, 6, 15], [-68, 87, 5, 10], [-22.4, 87, 4, 8],
    // A full extra row fills the previously open mid-city blocks between the avenues.
    [-45, -81, 9, 24], [-45, -46.5, 9, 21], [-45, -17.5, 8, 20],
    [-45, 38, 8, 17], [-45, 87, 6, 14],
  ];

  buildingSpots.forEach(([bx, bz, size, h], idx) => {
    const cfg = bConfigs[idx % bConfigs.length];
    const hotel = makeArtDecoHotel(size, h, size, cfg.bg, cfg.trim, cfg.win);
    hotel.position.set(bx, 0, bz);
    scene.add(hotel);
    addCollider(bx, bz, size / 2 + 0.4, size / 2 + 0.4);
  });

  // Curved Palm Trees along Ocean Beach & Starfish Island
  for (let pz = -68; pz <= 60; pz += 14) {
    const p = makeRealisticPalmTree();
    p.position.set(88, 0, pz);
    scene.add(p);
  }
  [[-2, 10], [22, 10], [-2, -10], [22, -10]].forEach(([px, pz]) => {
    const p = makeRealisticPalmTree();
    p.position.set(px, 0, pz);
    scene.add(p);
  });

  // District Landmarks (grounded on twin support poles, clear of roads/lamps/podiums)
  const signPoleMat = new THREE.MeshStandardMaterial({ color: 0x475569, metalness: 0.6, roughness: 0.4 });
  DISTRICTS.forEach((d) => {
    let sx = d.x - 5.2;
    let sz = d.z;
    if (d.id === "hospital") {
      sx = d.x;
      sz = d.z - 6.0;
    } else if (d.id === "police" || d.id === "suburbs") {
      sx = d.x;
    } else if (d.id === "starfish") {
      sx = d.x - 2.0;
      sz = d.z + 6.2;
    } else if (d.id === "prawn") {
      sx = d.x - 6.4;
      sz = d.z + 6.2;
    } else if (d.id === "entertainment") {
      sz = d.z + 2.6;
    }

    const signGroup = new THREE.Group();
    signGroup.position.set(sx, 0, sz);
    signGroup.rotation.y = -0.35;

    const tex = makeDistrictSignTexture(d);
    const board = new THREE.Mesh(
      new THREE.BoxGeometry(4.0, 1.6, 0.2),
      new THREE.MeshBasicMaterial({ map: tex })
    );
    board.position.y = 2.6;
    board.castShadow = true;

    [-1.35, 1.35].forEach((px) => {
      const post = new THREE.Mesh(new THREE.CylinderGeometry(0.09, 0.11, 2.6, 8), signPoleMat);
      post.position.set(px, 1.3, 0);
      post.castShadow = true;
      signGroup.add(post);
    });
    signGroup.add(board);
    scene.add(signGroup);
  });

  // Interactive Building Doorway Markers
  const doorMarkers = INTERACTIVE_BUILDINGS.map((b) => {
    const ring = new THREE.Mesh(
      new THREE.RingGeometry(1.4, 1.85, 28),
      new THREE.MeshBasicMaterial({ color: b.color, side: THREE.DoubleSide })
    );
    ring.rotation.x = -Math.PI / 2;
    ring.position.set(b.x, 0.1, b.z);
    scene.add(ring);
    return { data: b, ring };
  });

  // Traffic Light Signals (cantilever arm + 3-light housing)
  const trafficLights = [];
  const tlHousingMat = new THREE.MeshStandardMaterial({ color: 0x1e293b, roughness: 0.5 });
  const tlPoleMat = new THREE.MeshStandardMaterial({ color: 0x475569, metalness: 0.5 });
  [[62, -16], [62, 28], [-55, -62], [-55, 22]].forEach(([tx, tz]) => {
    const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.12, 0.14, 4.6, 8), tlPoleMat);
    pole.position.set(tx + 5.2, 2.3, tz + 5.2);
    pole.castShadow = true;

    const arm = new THREE.Mesh(new THREE.BoxGeometry(1.7, 0.12, 0.12), tlPoleMat);
    arm.position.set(tx + 4.4, 4.5, tz + 5.2);

    const housing = new THREE.Mesh(new THREE.BoxGeometry(0.46, 1.35, 0.46), tlHousingMat);
    housing.position.set(tx + 3.65, 3.95, tz + 5.2);
    housing.castShadow = true;

    // Top red & middle amber dim lenses + active signal bulb
    const redLens = new THREE.Mesh(
      new THREE.SphereGeometry(0.16, 8, 8),
      new THREE.MeshBasicMaterial({ color: 0x7f1d1d })
    );
    redLens.position.set(tx + 3.65, 4.35, tz + 5.2);
    const amberLens = new THREE.Mesh(
      new THREE.SphereGeometry(0.16, 8, 8),
      new THREE.MeshBasicMaterial({ color: 0x78350f })
    );
    amberLens.position.set(tx + 3.65, 3.95, tz + 5.2);

    const bulbMat = new THREE.MeshBasicMaterial({ color: 0x22c55e });
    const bulb = new THREE.Mesh(new THREE.SphereGeometry(0.26, 10, 10), bulbMat);
    bulb.position.set(tx + 3.65, 3.55, tz + 5.2);
    scene.add(pole, arm, housing, redLens, amberLens, bulb);
    trafficLights.push({ x: tx, z: tz, bulbMat });
  });

  // Streetlights (with horizontal overhang arms)
  const streetLampBulbs = [];
  const lampPoleMat = new THREE.MeshStandardMaterial({ color: 0x64748b, metalness: 0.45 });
  for (let lz = -60; lz <= 50; lz += 22) {
    [
      { lx: 56.6, dir: 1 },
      { lx: 67.4, dir: -1 },
      { lx: -60.4, dir: 1 },
      { lx: -49.6, dir: -1 },
    ].forEach(({ lx, dir }) => {
      const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.1, 4.2, 6), lampPoleMat);
      pole.position.set(lx, 2.1, lz);
      pole.castShadow = true;
      const arm = new THREE.Mesh(new THREE.BoxGeometry(1.3, 0.08, 0.08), lampPoleMat);
      arm.position.set(lx + dir * 0.65, 4.18, lz);
      const bulbMat = new THREE.MeshBasicMaterial({ color: 0xfef08a });
      const bulb = new THREE.Mesh(new THREE.SphereGeometry(0.22, 8, 8), bulbMat);
      bulb.position.set(lx + dir * 1.25, 4.08, lz);
      scene.add(pole, arm, bulb);
      streetLampBulbs.push(bulbMat);
    });
  }

  return { roadMat, doorMarkers, trafficLights, streetLampBulbs, colliders };
}
