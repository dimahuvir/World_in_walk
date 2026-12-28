import { useEffect, useRef, useState } from "react";
import { SEASONS, seasonFor } from "./Season";

// Настоящий 3D-питомец «Вингс» (three.js). Если 3D не запустился — показывается запасной плоский птенец (fallback).
const BODY = ["#fff4dc", "#ffe27a", "#ffc94a", "#f6a53b", "#ffd23f"];
const WING = ["#f3b73e", "#f3b73e", "#f3b73e", "#e8902a", "#ffb81f"];
const SCARF = ["", "", "#4fc36d", "#ff6b6b", "#8b5cf6"];
const SCALE = [1, 0.8, 0.9, 1.0, 1.08];
const WING_SIZE = [null, [0.2, 0.52], [0.24, 0.62], [0.28, 0.72], [0.34, 0.86]];

// какой праздничный стиль сейчас выбран ("" — выключен)
const currentSeason = () => {
  const choice = localStorage.getItem("wiw_season") || "auto";
  return choice === "off" ? "" : SEASONS[choice] ? choice : seasonFor();
};

// шарф по сезону: основной цвет и полоска
const SEASON_SCARF = { newyear: ["#2f9a55", "#ffffff"], winter: ["#e8434c", "#ffffff"], valentine: ["#ff5f8f", "#ffd0dd"], autumn: ["#a5562a", "#f2b04a"], halloween: ["#f08a1f", "#3a2158"] };

// шапка-колпак: кольца вдоль изогнутой оси, к концу сужаются
function bentCone(THREE, from, bend, to, radius) {
  const curve = new THREE.QuadraticBezierCurve3(new THREE.Vector3(...from), new THREE.Vector3(...bend), new THREE.Vector3(...to));
  const rows = 28;
  const sides = 36;
  const points = [];
  const index = [];
  const axis = new THREE.Vector3(0, 0, 1);
  for (let i = 0; i <= rows; i += 1) {
    const t = i / rows;
    const center = curve.getPoint(t);
    const along = curve.getTangent(t);
    const side = new THREE.Vector3().crossVectors(along, axis).normalize();
    const front = new THREE.Vector3().crossVectors(side, along).normalize();
    const r = radius * Math.pow(1 - t, 0.9) + 0.05;
    for (let k = 0; k <= sides; k += 1) {
      const a = (k / sides) * Math.PI * 2;
      const v = center.clone().addScaledVector(side, Math.cos(a) * r).addScaledVector(front, Math.sin(a) * r);
      points.push(v.x, v.y, v.z);
    }
  }
  for (let i = 0; i < rows; i += 1) {
    for (let k = 0; k < sides; k += 1) {
      const a = i * (sides + 1) + k;
      const b = a + sides + 1;
      index.push(a, b, a + 1, a + 1, b, b + 1);
    }
  }
  const geo = new THREE.BufferGeometry();
  geo.setAttribute("position", new THREE.Float32BufferAttribute(points, 3));
  geo.setIndex(index);
  geo.computeVertexNormals();
  return geo;
}

function buildPet(THREE, stage, outfit, season) {
  const mat = (color, rough = 0.55, extra = {}) => new THREE.MeshStandardMaterial({ color, roughness: rough, metalness: 0, ...extra });
  const sph = new THREE.SphereGeometry(1, 48, 36);
  const mesh = (geo, material, pos = [0, 0, 0], scale = [1, 1, 1], rot = [0, 0, 0]) => {
    const m = new THREE.Mesh(geo, material);
    m.position.set(...pos);
    m.scale.set(...scale);
    m.rotation.set(...rot);
    m.castShadow = true;
    m.receiveShadow = true;
    return m;
  };
  const s = Math.max(0, Math.min(4, stage));
  const root = new THREE.Group();
  const hop = new THREE.Group();
  root.add(hop);
  const parts = { hop, root, wings: [], feet: [], eyesOpen: null, eyesHappy: null, eyesSleepy: null, brows: null, body: null, egg: null, scarfTail: null };
  const bird = new THREE.Group();
  hop.add(bird);

  // снег под ногами зимой
  if (season === "winter" || season === "newyear") {
    const snow = mat("#f4f9ff", 0.95);
    [[0, 0.3, 1.75, 0.13, 1.25], [-1.45, 0.45, 0.65, 0.2, 0.5], [1.5, 0.35, 0.6, 0.18, 0.5], [0.55, 1.35, 0.55, 0.1, 0.35], [-0.6, 1.3, 0.45, 0.09, 0.3]].forEach(([x, z, rx, ry, rz]) => {
      const heap = mesh(sph, snow, [x, -0.02, z], [rx, ry, rz]);
      heap.castShadow = false;
      root.add(heap);
    });
  }

  if (s === 0) {
    // яйцо
    const pts = [];
    for (let i = 0; i <= 48; i += 1) {
      const t = (i / 48) * Math.PI;
      const r = Math.sin(t) * (0.92 + 0.14 * Math.cos(t));
      pts.push(new THREE.Vector2(r * 1.05, 1.3 - Math.cos(t) * 1.28));
    }
    const egg = new THREE.Group();
    const shell = new THREE.Mesh(new THREE.LatheGeometry(pts, 64), mat(BODY[0], 0.45));
    shell.castShadow = true;
    shell.receiveShadow = true;
    egg.add(shell);
    [[-0.4, 0.2, 0.9, 0.17], [0.55, -0.05, 0.8, 0.2], [-0.2, -0.5, 0.85, 0.15], [0.35, 0.55, 0.75, 0.12], [-0.65, -0.1, 0.7, 0.11], [0.05, 0.05, 0.99, 0.1]].forEach(([nx, ny, nz, r]) => {
      const n = new THREE.Vector3(nx, ny, nz).normalize();
      const spot = mesh(sph, mat("#f1cf8f", 0.7), [n.x * 0.98, 1.3 + n.y * 1.16, n.z * 0.98], [r, r, 0.03]);
      spot.quaternion.setFromUnitVectors(new THREE.Vector3(0, 0, 1), n);
      egg.add(spot);
    });
    bird.add(egg);
    parts.egg = egg;
    return parts;
  }

  const k = SCALE[s];
  bird.scale.setScalar(k);
  const body = new THREE.Group();
  bird.add(body);
  parts.body = body;
  const bodyColor = BODY[s];

  // за спиной: плащ (4 стадия) и рюкзак (с 3 стадии)
  if (s === 4) {
    const shape = new THREE.Shape();
    shape.moveTo(-0.8, 0);
    shape.lineTo(0.8, 0);
    shape.lineTo(1.5, -1.9);
    shape.quadraticCurveTo(0, -2.2, -1.5, -1.9);
    shape.closePath();
    const cape = new THREE.Mesh(new THREE.ShapeGeometry(shape), mat("#d9355f", 0.7, { side: THREE.DoubleSide }));
    cape.position.set(0, 2.25, -0.95);
    cape.rotation.x = 0.18;
    cape.castShadow = true;
    body.add(cape);
  }
  if (s >= 3) body.add(mesh(sph, mat("#a0612f", 0.7), [0, 1.2, -1.2], [0.7, 0.75, 0.38]));

  // тело и животик
  body.add(mesh(sph, mat(bodyColor, 0.7), [0, 1.4, 0], [1.25, 1.28, 1.15]));
  body.add(mesh(sph, mat(s === 4 ? "#fff9e0" : "#fff0c0", 0.8), [0, 1.15, 0.45], [0.88, 0.9, 0.75]));

  // хохолок (под кепкой не нужен)
  if (s >= 2 && outfit < 2 && !season) {
    const tufts = s >= 3 ? [[0, 2.62, 0.12, 0.34, 0], [-0.2, 2.55, 0.1, 0.28, 0.45], [0.2, 2.55, 0.1, 0.28, -0.45]] : [[0, 2.62, 0.12, 0.3, 0]];
    tufts.forEach(([x, y, rx, ry, rz]) => body.add(mesh(sph, mat(bodyColor, 0.7), [x, y, 0.02], [rx, ry, rx], [0, 0, rz])));
  }

  // глаза: три варианта (открытые, весёлые, сонные) переключаются по настроению
  const eyesOpen = new THREE.Group();
  const eyesHappy = new THREE.Group();
  const eyesSleepy = new THREE.Group();
  const brows = new THREE.Group();
  [-1, 1].forEach((side) => {
    const x = side * 0.46;
    const eye = new THREE.Group();
    eye.position.set(x, 1.77, 0);
    eye.add(mesh(sph, mat("#ffffff", 0.25), [0, 0, 1.0], [0.24, 0.27, 0.16]));
    eye.add(mesh(sph, mat("#1d2433", 0.2), [0, 0, 1.13], [0.14, 0.17, 0.08]));
    eye.add(mesh(sph, mat("#ffffff", 0.1), [-side * 0.03, 0.07, 1.2], [0.05, 0.05, 0.03]));
    eyesOpen.add(eye);
    const happy = new THREE.Mesh(new THREE.TorusGeometry(0.18, 0.05, 12, 24, Math.PI), mat("#1d2433", 0.4));
    happy.position.set(x, 1.74, 1.12);
    eyesHappy.add(happy);
    const sleepy = new THREE.Mesh(new THREE.TorusGeometry(0.18, 0.045, 12, 24, Math.PI), mat("#1d2433", 0.4));
    sleepy.position.set(x, 1.84, 1.12);
    sleepy.rotation.z = Math.PI;
    eyesSleepy.add(sleepy);
    const brow = mesh(new THREE.CapsuleGeometry(0.03, 0.26, 6, 12), mat("#1d2433", 0.4), [x * 1.05, 2.08, 1.02], [1, 1, 1], [0, 0, side * (Math.PI / 2 - 0.45)]);
    brows.add(brow);
    body.add(mesh(sph, mat("#ff9fb0", 0.9, { transparent: true, opacity: 0.8 }), [side * 0.82, 1.4, 0.92], [0.2, 0.13, 0.08], [0, side * 0.6, 0]));
  });
  body.add(eyesOpen, eyesHappy, eyesSleepy, brows);
  parts.eyesOpen = eyesOpen;
  parts.eyesHappy = eyesHappy;
  parts.eyesSleepy = eyesSleepy;
  parts.brows = brows;

  // клюв
  body.add(mesh(new THREE.ConeGeometry(0.2, 0.42, 32), mat("#ff9a3c", 0.4), [0, 1.57, 1.28], [1, 1, 0.8], [Math.PI / 2 + 0.15, 0, 0]));

  // крылья: плечо спрятано внутри тела, наружу выходит только само крылышко
  const wingSize = WING_SIZE[s];
  [-1, 1].forEach((side) => {
    const pivot = new THREE.Group();
    pivot.position.set(side * 0.92, 1.82, 0.16);
    const arm = new THREE.Group();
    arm.rotation.z = side * 0.48;
    const [w, h] = wingSize;
    const length = 0.34 + h * 0.6;
    const wingMat = mat(WING[s], 0.7);
    arm.add(mesh(sph, wingMat, [0, -length * 0.55, 0], [w + 0.09, length * 0.66, 0.4]));
    // перышки на кончике
    [[-0.12, 0.05], [0.02, 0], [0.15, 0.09]].forEach(([dx, up]) => {
      arm.add(mesh(sph, wingMat, [side * dx, -length * 1.1 + up, 0.04], [0.09 + w * 0.12, 0.2, 0.13], [0, 0, side * dx * 1.4]));
    });
    pivot.add(arm);
    pivot.userData.base = side * 0.05;
    pivot.rotation.z = pivot.userData.base;
    pivot.userData.side = side;
    body.add(pivot);
    parts.wings.push(pivot);
  });

  // шарфик: растёт со стадиями; в холодные и праздничные дни — по сезону
  const seasonScarf = SEASON_SCARF[season];
  if (seasonScarf || (s >= 2 && season !== "summer")) {
    const color = seasonScarf ? seasonScarf[0] : SCARF[s];
    body.add(mesh(new THREE.TorusGeometry(1.1, 0.17, 24, 72), mat(color, 0.85), [0, 1.0, 0.04], [1.02, 1, 1.0], [Math.PI / 2 - 0.1, 0, 0]));
    const tail = new THREE.Group();
    tail.position.set(0.7, 0.6, 0.97);
    tail.add(mesh(new THREE.CapsuleGeometry(0.15, 0.52, 8, 16), mat(color, 0.85), [0, 0, 0], [1, 1, 0.6]));
    if (seasonScarf) {
      body.add(mesh(new THREE.TorusGeometry(1.12, 0.055, 12, 72), mat(seasonScarf[1], 0.85), [0, 1.0, 0.04], [1.085, 1.065, 1], [Math.PI / 2 - 0.1, 0, 0]));
      [-0.16, 0.14].forEach((y) => tail.add(mesh(new THREE.CylinderGeometry(0.158, 0.158, 0.09, 20), mat(seasonScarf[1], 0.85), [0, y, 0], [1, 1, 0.62])));
    }
    tail.rotation.set(0.15, 0, 0.25);
    body.add(tail);
    parts.scarfTail = tail;
  }

  // праздничный головной убор
  function seasonHat() {
    const add = (...args) => body.add(mesh(...args));
    const brim = (color, y = 2.28, r = 0.93, tube = 0.17) => add(new THREE.TorusGeometry(r, tube, 20, 64), mat(color, 0.95), [0, y, 0], [1.02, 0.98, 1], [Math.PI / 2 - 0.1, 0, 0]);
    const dome = (color, height = 0.72) => add(new THREE.SphereGeometry(1, 48, 32, 0, Math.PI * 2, 0, Math.PI / 2), mat(color, 0.8), [0, 2.27, 0], [0.97, height, 0.93], [0.1, 0, 0]);
    const flower = (x, y, z, color, size) => {
      [0, 1, 2, 3, 4].forEach((i) => {
        const a = (i / 5) * Math.PI * 2;
        add(sph, mat(color, 0.6), [x + Math.cos(a) * size, y + Math.sin(a) * size, z], [size * 0.75, size * 0.75, size * 0.4]);
      });
      add(sph, mat("#ffd23f", 0.5), [x, y, z + size * 0.4], [size * 0.55, size * 0.55, size * 0.4]);
    };
    if (season === "newyear") {
      add(bentCone(THREE, [0, 2.25, 0], [0.05, 3.75, 0], [1.3, 2.9, 0.15], 0.93), mat("#e22b36", 0.75, { side: THREE.DoubleSide }));
      brim("#ffffff");
      add(sph, mat("#ffffff", 0.95), [1.34, 2.84, 0.16], [0.23, 0.23, 0.23]);
    } else if (season === "winter") {
      dome("#3f8fd8", 0.86);
      brim("#dff0ff", 2.28, 0.93, 0.15);
      add(sph, mat("#ffffff", 0.95), [0, 3.18, 0], [0.26, 0.26, 0.26]);
    } else if (season === "summer") {
      dome("#f0c96a", 0.62);
      add(new THREE.CylinderGeometry(1.42, 1.48, 0.07, 56), mat("#f0c96a", 0.9), [0, 2.3, 0], [1, 1, 0.95], [0.1, 0, 0]);
      brim("#e8434c", 2.4, 0.94, 0.08);
    } else if (season === "halloween") {
      add(bentCone(THREE, [0, 2.3, 0], [0, 3.2, 0], [0.45, 3.55, 0], 0.82), mat("#3a2158", 0.7, { side: THREE.DoubleSide }));
      add(new THREE.CylinderGeometry(1.35, 1.4, 0.07, 56), mat("#3a2158", 0.7), [0, 2.3, 0], [1, 1, 0.95], [0.1, 0, 0]);
      brim("#f08a1f", 2.42, 0.78, 0.08);
    } else if (season === "autumn") {
      add(sph, mat("#b5531f", 0.9), [0.08, 2.52, -0.02], [1.14, 0.4, 1.05], [0, 0, -0.14]);
      brim("#7a3416", 2.34, 0.87, 0.09);
      add(new THREE.CapsuleGeometry(0.06, 0.2, 6, 12), mat("#7a3416", 0.8), [0.14, 2.98, 0], [1, 1, 1], [0, 0, -0.3]);
    } else if (season === "easter") {
      [-1, 1].forEach((side) => {
        add(sph, mat("#ffffff", 0.8), [side * 0.45, 3.05, 0], [0.24, 0.68, 0.16], [0, 0, -side * 0.24]);
        add(sph, mat("#ff9fbb", 0.8), [side * 0.45, 3.05, 0.13], [0.12, 0.48, 0.06], [0, 0, -side * 0.24]);
      });
      brim("#8b7ff0", 2.36, 0.88, 0.07);
    } else if (season === "valentine") {
      brim("#c2255c", 2.34, 0.9, 0.07);
      [-1, 1].forEach((side) => {
        add(new THREE.CylinderGeometry(0.03, 0.03, 0.6, 8), mat("#c2255c", 0.6), [side * 0.45, 2.82, 0.1], [1, 1, 1], [0, 0, -side * 0.3]);
        [-1, 1].forEach((half) => add(sph, mat("#ff4d77", 0.4), [side * 0.55 + half * 0.09, 3.14, 0.1], [0.14, 0.2, 0.12], [0, 0, -half * 0.55]));
      });
    } else {
      // весна и 8 Марта — венок из цветов
      brim("#5cae48", 2.34, 0.9, 0.08);
      const colors = season === "women" ? ["#ff6f91", "#ffffff", "#e8457a"] : ["#ffffff", "#ff9fc0", "#c59bff"];
      [-0.75, -0.4, 0, 0.4, 0.75].forEach((x, i) => flower(x, 2.42 + (0.75 - Math.abs(x)) * 0.14, 0.9 * Math.sqrt(1 - x * x * 0.8), colors[i % 3], i === 2 ? 0.14 : 0.11));
    }
  }

  // наряд дня
  if (outfit === 1 && !season) {
    body.add(mesh(new THREE.TorusGeometry(0.98, 0.09, 16, 64), mat("#ff5a5f", 0.6), [0, 2.2, 0], [1.0, 1.0, 0.92], [Math.PI / 2 - 0.12, 0, 0]));
    body.add(mesh(new THREE.CapsuleGeometry(0.07, 0.4, 6, 12), mat("#ff5a5f", 0.6), [0.92, 2.1, -0.55], [1, 1, 1], [0.2, 0, -0.9]));
    body.add(mesh(new THREE.CapsuleGeometry(0.07, 0.34, 6, 12), mat("#ff5a5f", 0.6), [0.95, 2.28, -0.5], [1, 1, 1], [0.3, 0, -0.3]));
  }
  if (season) {
    seasonHat();
  } else if (outfit >= 2) {
    body.add(mesh(new THREE.SphereGeometry(1, 48, 32, 0, Math.PI * 2, 0, Math.PI / 2), mat("#3a66d4", 0.5), [0, 2.27, 0], [1.02, 0.78, 0.98], [0.12, 0, 0]));
    body.add(mesh(new THREE.CylinderGeometry(0.98, 1.02, 0.1, 48, 1), mat("#27479b", 0.5), [0, 2.25, 0.05], [1, 1, 0.98], [0.12, 0, 0]));
    body.add(mesh(new THREE.SphereGeometry(1, 40, 20, 0, Math.PI * 2, 0, Math.PI / 2), mat("#27479b", 0.5), [0, 2.21, 0.98], [0.78, 0.09, 0.62], [0.18, 0, 0]));
    body.add(mesh(sph, mat("#ffd23f", 0.4), [0, 3.07, 0.02], [0.07, 0.07, 0.07]));
  } else if (s === 4) {
    const crown = new THREE.Group();
    crown.position.set(0, 2.78, 0.02);
    crown.add(mesh(new THREE.CylinderGeometry(0.34, 0.3, 0.2, 24, 1, true), mat("#ffcf3a", 0.35, { side: THREE.DoubleSide })));
    for (let i = 0; i < 5; i += 1) {
      const a = (i / 5) * Math.PI * 2;
      crown.add(mesh(new THREE.ConeGeometry(0.07, 0.24, 12), mat("#ffcf3a", 0.35), [Math.sin(a) * 0.3, 0.2, Math.cos(a) * 0.3]));
    }
    body.add(crown);
  }
  if (s === 4 && !season) {
    const halo = mesh(new THREE.TorusGeometry(0.5, 0.045, 12, 40), mat("#ffe27a", 0.3, { emissive: "#ffd23f", emissiveIntensity: 0.6 }), [0, outfit >= 2 ? 3.38 : 3.2, 0.02], [1, 1, 1], [Math.PI / 2, 0, 0]);
    body.add(halo);
  }
  if (outfit >= 3) {
    [-1, 1].forEach((side) => body.add(mesh(sph, mat("#1d2735", 0.2), [side * 0.46, 1.77, 1.2], [0.3, 0.22, 0.1])));
    body.add(mesh(new THREE.CapsuleGeometry(0.03, 0.3, 6, 12), mat("#1d2735", 0.3), [0, 1.78, 1.22], [1, 1, 1], [0, 0, Math.PI / 2]));
  }
  if (outfit >= 4) {
    [-1, 1].forEach((side) => body.add(mesh(new THREE.CapsuleGeometry(0.04, 0.5, 6, 12), mat("#e0245e", 0.5), [side * 0.18, 1.1, 1.1], [1, 1, 0.5], [0, 0, side * 0.5])));
    body.add(mesh(new THREE.CylinderGeometry(0.22, 0.22, 0.07, 32), mat("#ffd23f", 0.25, { metalness: 0.4 }), [0, 0.78, 1.17], [1, 1, 1], [Math.PI / 2 + 0.2, 0, 0]));
  }

  // стакан воды: виден, только когда птенец пьёт вместе с тобой
  const glass = new THREE.Group();
  glass.position.set(0, 1.02, 1.72);
  const cup = mesh(new THREE.CylinderGeometry(0.3, 0.24, 0.62, 28, 1, true), mat("#dff1ff", 0.1, { transparent: true, opacity: 0.55, side: THREE.DoubleSide }));
  cup.castShadow = false;
  const drinkWater = mesh(new THREE.CylinderGeometry(0.27, 0.22, 0.5, 28), mat("#3f9cf0", 0.15), [0, -0.04, 0]);
  const straw = mesh(new THREE.CylinderGeometry(0.035, 0.035, 0.8, 12), mat("#ff5a5f", 0.5), [0, 0.24, -0.08], [1, 1, 1], [-0.25, 0, 0]);
  glass.add(cup, drinkWater, straw);
  glass.visible = false;
  body.add(glass);
  parts.glass = glass;
  parts.drinkWater = drinkWater;

  // ноги и кроссовки: профиль подошвы и верха, выдавленный в объём
  const extrude = (draw, width, bevel) => {
    const shape = new THREE.Shape();
    draw(shape);
    const geo = new THREE.ExtrudeGeometry(shape, { depth: width, bevelEnabled: true, bevelThickness: bevel, bevelSize: bevel, bevelSegments: 5, curveSegments: 24 });
    geo.translate(0, 0, -width / 2);
    return geo;
  };
  const soleGeo = extrude((p) => {
    p.moveTo(-0.5, 0.04);
    p.quadraticCurveTo(0, -0.01, 0.42, 0.03);
    p.quadraticCurveTo(0.68, 0.07, 0.72, 0.2);
    p.lineTo(-0.52, 0.18);
    p.closePath();
  }, 0.44, 0.05);
  const upperGeo = extrude((p) => {
    p.moveTo(-0.47, 0.18);
    p.quadraticCurveTo(-0.55, 0.42, -0.42, 0.57);
    p.quadraticCurveTo(-0.27, 0.46, -0.08, 0.55);
    p.quadraticCurveTo(0.12, 0.4, 0.38, 0.37);
    p.quadraticCurveTo(0.66, 0.34, 0.66, 0.18);
    p.closePath();
  }, 0.32, 0.09);
  const stripeGeo = extrude((p) => {
    p.moveTo(-0.38, 0.23);
    p.quadraticCurveTo(0.02, 0.25, 0.3, 0.38);
    p.quadraticCurveTo(0.08, 0.2, -0.36, 0.33);
    p.closePath();
  }, 0.51, 0.008);
  const red = mat("#e8434c", 0.45);
  const white = mat("#ffffff", 0.4);
  const turn = [0, -Math.PI / 2, 0];
  [-1, 1].forEach((side) => {
    const g = new THREE.Group();
    g.position.set(side * 0.58, 0, 0.74);
    const shoe = new THREE.Group();
    shoe.rotation.y = side * 0.55;
    shoe.add(mesh(new THREE.CylinderGeometry(0.09, 0.09, 0.4, 16), mat("#ff9a3c", 0.5), [0, 0.6, -0.26]));
    shoe.add(mesh(soleGeo, white, [0, 0.01, 0], [1, 1, 1], turn));
    shoe.add(mesh(upperGeo, red, [0, 0, 0], [1, 1, 1], turn));
    shoe.add(mesh(stripeGeo, white, [0, 0, 0], [1, 1, 1], turn));
    shoe.add(mesh(sph, white, [0, 0.23, 0.55], [0.22, 0.12, 0.17])); // носок
    shoe.add(mesh(sph, white, [0, 0.55, -0.06], [0.14, 0.1, 0.07], [-0.5, 0, 0])); // язычок
    [[0.04, 0.55], [0.17, 0.5], [0.3, 0.475]].forEach(([z, y]) => {
      shoe.add(mesh(new THREE.CapsuleGeometry(0.028, 0.24, 6, 10), white, [0, y, z], [1, 1, 1], [0, 0, Math.PI / 2]));
    });
    shoe.add(mesh(new THREE.TorusGeometry(0.15, 0.045, 10, 28), white, [0, 0.55, -0.3], [1, 1.15, 1], [Math.PI / 2 - 0.2, 0, 0]));
    g.add(shoe);
    bird.add(g);
    parts.feet.push(g);
  });
  return parts;
}

export default function PetStage3D({ stage = 1, mood = "normal", outfit = 0, active = false, width = 96, height = 84, wander = true, facing = 0, hopKey = 0, drinkKey = 0, fallback = null }) {
  const canvasRef = useRef(null);
  const propsRef = useRef({});
  const [failed, setFailed] = useState(false);
  propsRef.current = { mood, active, wander, facing, hopKey, drinkKey };

  useEffect(() => {
    let disposed = false;
    let raf = 0;
    let cleanup = () => {};
    (async () => {
      try {
        const THREE = await import("three");
        if (disposed) return;
        const canvas = canvasRef.current;
        const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true, powerPreference: "low-power" });
        renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
        renderer.setSize(width, height, false);
        renderer.setClearColor(0x000000, 0);
        renderer.shadowMap.enabled = true;
        renderer.shadowMap.type = THREE.PCFShadowMap;
        const scene = new THREE.Scene();
        scene.add(new THREE.HemisphereLight("#ffffff", "#e9e2c8", 1.9));
        const sun = new THREE.DirectionalLight("#fff6e6", 1.7);
        sun.position.set(3, 6, 5);
        sun.castShadow = true;
        sun.shadow.mapSize.set(1024, 1024);
        Object.assign(sun.shadow.camera, { left: -4, right: 4, top: 4, bottom: -4 });
        scene.add(sun);
        const rim = new THREE.DirectionalLight("#cfe6ff", 0.9);
        rim.position.set(-4, 3, -4);
        scene.add(rim);
        const ground = new THREE.Mesh(new THREE.CircleGeometry(7, 48), new THREE.ShadowMaterial({ opacity: 0.22 }));
        ground.rotation.x = -Math.PI / 2;
        ground.receiveShadow = true;
        scene.add(ground);
        const camera = new THREE.PerspectiveCamera(28, width / height, 0.1, 100);
        camera.position.set(0, 2.5, 8.4);
        camera.lookAt(0, 1.6, 0);
        const halfW = Math.tan((28 * Math.PI) / 360) * 8.4 * (width / height);
        const range = Math.max(0, halfW - 1.9);

        let pet = null;
        let builtKey = "";
        const rebuild = (stg, out, season) => {
          if (pet) {
            scene.remove(pet.root);
            pet.root.traverse((o) => { if (o.geometry) o.geometry.dispose(); if (o.material) o.material.dispose(); });
          }
          pet = buildPet(THREE, stg, out, season);
          scene.add(pet.root);
        };
        const st = { x: 0, targetX: 0, yaw: 0, nextMove: 1.5, hop: 0, lastHopKey: propsRef.current.hopKey, drink: 0, lastDrinkKey: propsRef.current.drinkKey, blinkAt: 2.5, blinkUntil: 0 };
        let visible = true;
        let season = currentSeason();
        let seasonCheck = 0;
        const observer = "IntersectionObserver" in window ? new IntersectionObserver((entries) => { visible = entries[0].isIntersecting; }) : null;
        if (observer) observer.observe(canvas);
        const reduced = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
        let last = performance.now();
        const tick = (now) => {
          raf = requestAnimationFrame(tick);
          if (!visible || document.hidden) { last = now; return; }
          const dt = Math.min(0.05, (now - last) / 1000);
          last = now;
          const t = now / 1000;
          const p = propsRef.current;
          if (t > seasonCheck) { season = currentSeason(); seasonCheck = t + 1; }
          const key = `${stageRef.current}|${outfitRef.current}|${season}`;
          if (key !== builtKey) { builtKey = key; rebuild(stageRef.current, outfitRef.current, season); }
          if (p.hopKey !== st.lastHopKey) { st.lastHopKey = p.hopKey; st.hop = 1; }
          if (p.drinkKey !== st.lastDrinkKey) { st.lastDrinkKey = p.drinkKey; st.drink = 1; st.targetX = st.x; if (pet.egg) st.hop = 0.6; }
          st.drink = Math.max(0, st.drink - dt / 2.6);
          const drinking = st.drink > 0;
          // самостоятельная прогулка по сцене
          let moving = false;
          if (p.wander && range > 0.05 && !reduced && !drinking) {
            if (Math.abs(st.targetX - st.x) > 0.03) {
              moving = true;
              st.x += Math.sign(st.targetX - st.x) * Math.min(Math.abs(st.targetX - st.x), dt * 0.9);
            } else if (t > st.nextMove) {
              st.targetX = (Math.random() * 2 - 1) * range;
              st.nextMove = t + 3 + Math.random() * 4;
            }
          }
          const dir = Math.sign(st.targetX - st.x) || 1;
          const targetYaw = drinking ? 0.45 : moving ? dir * 0.95 : p.wander ? Math.sin(t * 0.7) * 0.22 : p.facing;
          st.yaw += (targetYaw - st.yaw) * Math.min(1, dt * 6);
          const stepping = moving || p.active;
          pet.root.position.x = st.x;
          pet.root.rotation.y = st.yaw;
          // подпрыгивание: тап, радость
          st.hop = Math.max(0, st.hop - dt * 2.2);
          const hopY = Math.sin(st.hop * Math.PI) * 0.7 + (p.mood === "happy" && !stepping ? Math.abs(Math.sin(t * 4)) * 0.12 : 0);
          pet.hop.position.y = hopY;
          if (pet.egg) {
            pet.egg.rotation.z = Math.sin(t * (p.active ? 9 : 1.6)) * (p.active ? 0.09 : 0.05);
          } else {
            const sleepy = p.mood === "sleepy";
            const breathe = Math.sin(t * (sleepy ? 1.2 : 2.2)) * 0.02;
            pet.body.scale.set(1 + breathe, 1 - breathe, 1 + breathe);
            pet.body.rotation.z = stepping ? Math.sin(t * 12) * 0.07 : Math.sin(t * 0.8) * 0.02;
            pet.body.rotation.x = sleepy ? 0.14 : p.mood === "sad" ? 0.08 : 0;
            pet.glass.visible = drinking;
            if (drinking) {
              pet.body.rotation.x = 0.1 + Math.sin(t * 7) * 0.03;
              const level = Math.max(0.08, st.drink);
              pet.drinkWater.scale.y = level;
              pet.drinkWater.position.y = -0.29 + 0.25 * level;
            }
            const flap = sleepy ? 0 : p.active ? 0.5 : p.mood === "happy" ? 0.3 : 0.1;
            const speed = p.active ? 18 : p.mood === "happy" ? 8 : 2.6;
            pet.wings.forEach((w) => { w.rotation.z = w.userData.base + w.userData.side * Math.abs(Math.sin(t * speed + (w.userData.side > 0 ? 0 : 0.3))) * flap; });
            pet.feet.forEach((f, i) => { f.position.y = stepping ? Math.max(0, Math.sin(t * 13 + i * Math.PI)) * 0.2 : 0; });
            if (pet.scarfTail) pet.scarfTail.rotation.z = 0.25 + Math.sin(t * (stepping ? 9 : 2)) * 0.12;
            // моргание
            if (t > st.blinkAt) { st.blinkUntil = t + 0.13; st.blinkAt = t + 2.5 + Math.random() * 3; }
            const blink = t < st.blinkUntil ? 0.1 : 1;
            pet.eyesOpen.children.forEach((e) => { e.scale.y = blink; });
            const closedKind = p.mood === "sleepy" ? "sleepy" : p.mood === "happy" || p.mood === "good" ? "happy" : "open";
            pet.eyesOpen.visible = closedKind === "open";
            pet.eyesHappy.visible = closedKind === "happy";
            pet.eyesSleepy.visible = closedKind === "sleepy";
            pet.brows.visible = p.mood === "sad";
          }
          renderer.render(scene, camera);
        };
        raf = requestAnimationFrame(tick);
        cleanup = () => {
          cancelAnimationFrame(raf);
          if (observer) observer.disconnect();
          scene.traverse((o) => { if (o.geometry) o.geometry.dispose(); if (o.material) o.material.dispose(); });
          renderer.dispose();
          renderer.forceContextLoss();
        };
      } catch (error) {
        if (!disposed) setFailed(true);
      }
    })();
    return () => {
      disposed = true;
      cleanup();
    };
  }, [width, height]);

  // стадия и наряд читаются прямо в кадре, поэтому модель пересобирается без перезапуска сцены
  const stageRef = useRef(stage);
  const outfitRef = useRef(outfit);
  stageRef.current = stage;
  outfitRef.current = outfit;

  if (failed) return fallback;
  return <canvas ref={canvasRef} width={width} height={height} aria-hidden="true" style={{ display: "block", width, height, touchAction: "manipulation" }} />;
}
