// station.js
import * as T2 from "three";

// lib/kit.js
function positive(n) {
  return Number.isFinite(n) && n > 0;
}
function opening({ id, x, z, width, sill, height, side = false, panes = 1, frame = "iron" }) {
  if (!id || ![x, z, sill].every(Number.isFinite) || sill < 0 || ![width, height].every(positive) || height < 0.12 || !Number.isInteger(panes) || panes < 1 || width / panes < 0.12) throw RangeError("invalid opening");
  const parts = [], pitch = width / panes, mid = sill + 0.5 * height;
  function part(type, finish, u, y, v, w, h, d) {
    parts.push({ id: id + "/" + type, finish, box: side ? [x + v, y, z + u, d, h, w] : [x + u, y, z + v, w, h, d] });
  }
  for (let i = 0; i <= panes; i++) part("post" + i, frame, pitch * i - width / 2, mid, 0, 0.054, height, 0.133);
  for (let t of [0, height]) {
    part(t ? "head" : "rail", frame, 0, sill + t, 0, width, 0.065, 0.148);
    part(t ? "head-cap" : "sill-cap", "bronze", 0, sill + t + (t ? -0.041 : 0.041), 0.018, width, 0.01, 0.092);
  }
  for (let i = 0; i < panes; i++) {
    const u = pitch * (i + 0.5) - width / 2;
    part("pane" + i, "glass", u, mid, 0, pitch - 0.054, height - 0.065, 0.012);
    for (const edge of [-1, 1]) {
      part("vertical" + i + "/" + edge, "gasket", u + edge * (pitch / 2 - 0.031), mid, 0, 9e-3, height - 0.063, 0.024);
      part("horizontal" + i + "/" + edge, "gasket", u, mid + edge * (height / 2 - 0.036), 0, pitch - 0.066, 8e-3, 0.024);
    }
  }
  if (sill >= 0.062) part("drip", "travertine", 0, sill - 0.039, 0, width + 0.11, 0.045, 0.29);
  return { id, x, z, width, height, sill, frame, panes, side, parts };
}

// kit.js
import * as T from "three";
import { mergeGeometries } from "three/addons/utils/BufferGeometryUtils.js";
import { RoundedBoxGeometry } from "three/addons/geometries/RoundedBoxGeometry.js";
var pi = Math.PI;
var tau = pi * 2;
var V = (...a) => new T.Vector3(...a);
function rng(s) {
  return () => (s = Math.imul(s, 1664525) + 1013904223 >>> 0) / 4294967296;
}
function group(parent, x = 0, y = 0, z = 0) {
  const o = new T.Group();
  parent.add(o);
  o.position.set(x, y, z);
  return o;
}
function mesh(parent, g, m, x = 0, y = 0, z = 0) {
  const o = new T.Mesh(g, m);
  o.position.set(x, y, z);
  parent.add(o);
  o.castShadow = !m.transparent && !m.isMeshBasicMaterial;
  o.receiveShadow = true;
  return o;
}
function box(o, m, x, y, z, w, h, d, r = 0) {
  const g = r ? new RoundedBoxGeometry(w, h, d, 1, r) : new T.BoxGeometry(w, h, d);
  const u = g.attributes.uv, n = g.attributes.normal, s = m.userData.span || 1;
  if (m.userData.span) for (let i = 0; i < u.count; i++) {
    const a = Math.abs(n.getX(i)) > 0.55 ? d : w, b = Math.abs(n.getZ(i)) > 0.55 || Math.abs(n.getX(i)) > 0.55 ? h : d;
    u.setXY(i, u.getX(i) * a / s + x * 0.39 + z * 0.21, u.getY(i) * b / s + y * 0.23);
  }
  return mesh(o, g, m, x, y, z);
}
function cyl(o, m, x, y, z, r, h, n = 24, rb = r) {
  return mesh(o, new T.CylinderGeometry(r, rb, h, n), m, x, y, z);
}
function arc(o, m, x, y, z, r, t, start = 0, len = tau, n = 40) {
  const a = mesh(o, new T.TorusGeometry(r, t, 8, n, len), m, x, y, z);
  a.rotation.z = start;
  return a;
}
function beam(o, m, a, b, w, d = w) {
  const p = V(...a), q = V(...b), u = p.clone().lerp(q, 0.5);
  const k = box(o, m, ...u.toArray(), w, p.distanceTo(q), d);
  k.quaternion.setFromUnitVectors(V(0, 1, 0), q.sub(p).normalize());
  return k;
}
function batch(o) {
  const sets = /* @__PURE__ */ new Map();
  o.updateWorldMatrix(true, true);
  const inv = o.matrixWorld.clone().invert();
  o.traverse((a) => {
    if (!a.isMesh) return;
    let g = a.geometry.index ? a.geometry.toNonIndexed() : a.geometry;
    g.applyMatrix4(new T.Matrix4().multiplyMatrices(inv, a.matrixWorld));
    if (!sets.has(a.material)) sets.set(a.material, []);
    sets.get(a.material).push(g);
  });
  o.clear();
  for (const [m, gs] of sets) {
    const g = mergeGeometries(gs);
    g.computeBoundingSphere();
    mesh(o, g, m);
    for (const v of gs) v.dispose();
  }
  return o;
}
function lamp(parent, x, y, z, size, color, alpha = 0.4) {
  const a = document.createElement("canvas");
  a.height = a.width = 96;
  const c = a.getContext("2d"), g = c.createRadialGradient(48, 48, 0, 48, 48, 48);
  for (const [v, k] of [[0, 1], [0.09, 0.75], [0.24, 0.32], [0.52, 0.09], [1, 0]]) g.addColorStop(v, "rgba(255,255,255," + k + ")");
  c.fillStyle = g;
  c.fillRect(0, 0, 96, 96);
  const s = new T.Sprite(new T.SpriteMaterial({ map: new T.CanvasTexture(a), color, blending: T.AdditiveBlending, opacity: alpha, depthWrite: false, transparent: true }));
  parent.add(s);
  s.position.set(x, y, z);
  s.scale.setScalar(size);
  return s;
}
function label(text, color = "#e7f5fa", bg = "#162637", w = 512) {
  const a = document.createElement("canvas");
  a.width = w;
  a.height = 128;
  const c = a.getContext("2d");
  c.fillStyle = bg;
  c.fillRect(0, 0, w, 128);
  c.textAlign = "center";
  c.textBaseline = "middle";
  c.fillStyle = color;
  c.font = "bold 86px Helvetica Neue,Arial";
  c.fillText(text, w / 2, 69, w - 30);
  const map = new T.CanvasTexture(a);
  map.colorSpace = T.SRGBColorSpace;
  map.anisotropy = 4;
  return new T.MeshBasicMaterial({ map });
}

// plan.json
var plan_default = {
  id: "whiteout-01",
  version: "1.0",
  kit: "polar-1",
  units: "m",
  axes: "Y up, south +Z",
  spawn: [0, 0, 23],
  bounds: [37, 56],
  gate: [0, 1.84, 1, 4.8, 3.68, 0.38],
  stations: [[-6, 11, "FEED"], [-8, -6, "WEST"], [8, -6, "EAST"], [0, -14, "NORTH"], [5, 17, "UPLINK"]],
  enemies: [[-3, 14], [4, 8], [-5, -4], [6, -10], [0, -12], [4, 11], [-3, 6]],
  sequence: [2, 3, 1],
  light: [[-1, 4.8, -6, 0.1, 16, 24], [0, 2.9, 4, 28, 11, 3], [-8, 3.7, -7, 24, 12, 4], [8, 3.7, -7, 24, 12, 4], [0, 4, -13, 16, 8, 3]],
  moon: [-0.54, 0.75, 0.38],
  grid: [-13, 0.12, -16, 13, 6.4, 5],
  seed: 7401
};

// station.js
function shell() {
  const parts = [];
  const push = (id, m, ...args) => parts.push({ id, m, args });
  for (let s of [-1, 1]) {
    push("face" + s, "wall", s * 7.7, 2.08, 1, 10.6, 4.16, 0.55);
    push("side" + s, "wall", s * 12.85, 3.4, -7.5, 0.3, 6.8, 17);
    push("bridge" + s, "wall", s * 2.9, 1.9, 2.5, 0.48, 3.8, 3.1);
    for (let i = 0; i < 3; i++) push("rack" + s + i, "rail", s * 11, 1, -2 - i * 5, 1.45, 2, 2.3);
    for (let i = 0; i < 2; i++) push("case" + s + i, "iron", s * (i ? 5 : 7), 0.58, i ? -10 : -2, 2, 1.16, 1.15);
  }
  push("rearWest", "wall", -4.5, 3.4, -15.9, 17, 6.8, 0.3);
  push("rearEast", "wall", 10.5, 3.4, -15.9, 5, 6.8, 0.3);
  push("rearTop", "wall", 6, 5.4, -15.9, 4, 2.8, 0.3);
  push("lintel", "iron", 0, 3.96, 1, 4.85, 0.56, 0.5);
  push("porch", "wall", 0, 3.92, 2.68, 6.3, 0.32, 3.58);
  push("roof", "wall", 0, 6.78, -7.5, 26.55, 0.38, 17.7);
  push("vault", "orange", 0, 0.28, 2.85, 5.45, 0.56, 0.32);
  push("reactor", "rail", 0, 2.93, -8, 3, 5.86, 3);
  for (let [i, [x, z]] of plan_default.stations.entries()) push("unit" + i, "iron", x, 0.88, z, 1.18, 1.76, 0.86);
  return parts;
}
function station(scene, m) {
  const out = group(scene), hall = group(scene), random = rng(24);
  const { rail, iron, wall, orange, gold, hot, snow, white, blue, black, glass } = m;
  const lights = [];
  const glow = (...a) => lights.push(lamp(scene, ...a));
  for (const { id, m: k, args } of shell()) if (id !== "reactor") box(/case|rack/.test(id) ? hall : out, m[k], ...args, /case|unit/.test(id) ? 0.06 : 0);
  const win = (x, y, z, w, n, o = out) => {
    const lite = opening({ id: "lite", x, z, width: w, sill: y, height: 1.54, panes: n, frame: "rail" });
    for (const p of lite.parts) box(o, p.finish === "glass" ? glass : rail, ...p.box);
    for (let i = 0; i < n; i++) {
      const u = x - w / 2 + (i + 0.5) * w / n;
      box(o, random() > 0.18 ? m.warm : m.dim, u, y + 0.76, z - 0.49, w / n - 0.02, 1.53, 0.05);
      box(o, rail, u, y + 0.96, z - 0.08, 0.036, 1.09, 0.06);
      box(o, rail, u, y + 0.78, z - 0.068, w / n, 0.034, 0.05);
      box(o, hot, u, y + 1.34, z - 0.24, w / n * 0.55, 0.04, 0.05);
      for (let j = 0; j < 3; j++) {
        let h = 0.12 + random() * 0.48;
        box(o, iron, u + random() * 0.96 - 0.48, y + h / 2, z - 0.18, 0.18 + random() * 0.32, h, 0.1);
      }
    }
  };
  win(0, 4.5, 1.04, 25.6, 18);
  for (const y of [4.27, 6.28]) {
    box(out, rail, 0, y, 1, 26.6, 0.43, 1.25);
    box(out, snow, 0, y + 0.24, 1.34, 26.65, 0.1, 0.65);
  }
  box(out, snow, 0, 7, -7.5, 26.8, 0.19, 17.8);
  for (let i = -12; i <= 12; i++) {
    box(out, rail, i, 7.41, 1, 0.04, 0.82, 0.04);
    if (i % 2 === 0) box(out, iron, i, 6.3, 1.65, 0.14, 0.38, 0.1);
  }
  for (let y of [7.46, 7.82]) box(out, rail, 0, y, 1, 24, 0.042, 0.045);
  for (let i = 0; i < 126; i++) cyl(out, snow, random() * 26 - 13, 6.47, 1.68, 0.015 + 0.023 * random(), 0.09 + 0.39 * random(), 5, 3e-3);
  for (let s of [-1, 1]) {
    for (let i = 0; i < 5; i++) {
      const x = s * (3.4 + i * 2.29);
      for (let j = 0; j < 3; j++) box(out, j === 1 ? iron : wall, x, j * 1.29 + 0.77, 1.32, 2.25, 1.26, 0.12);
      beam(out, rail, [x, 0.01, 2.53], [x, 4.19, 1.5], 0.62, 0.71);
      beam(out, iron, [x, 0, 2.93], [x, 4.17, 1.89], 0.36, 0.095);
      for (let j = 0; j < 6; j++) box(out, black, x, 0.35 + 0.59 * j, 2.89 - j * 0.144, 0.55, 0.048, 0.1);
      box(out, hot, x, 1.27, 2.68, 0.14, 0.46, 0.077);
      glow(x, 1.32, 2.81, 2.5, 16750653, 0.66);
    }
    for (let j = 0; j < 4; j++) {
      let z = 4.34 - j * 0.85;
      for (const [k, d, depth] of [[rail, 0.51, 0.46], [iron, 0.34, 0.53], [j === 0 ? hot : gold, 0.09, 0.555]]) {
        beam(out, k, [s * 2.42, 0.16, z], [s * 2.58, 1.25, z], d, depth);
        beam(out, k, [s * 2.58, 1.25, z], [s * 1.8, 3.55, z], d, depth);
        box(out, k, 0, 3.56, z, 3.72, d, depth);
      }
    }
    for (let i = 0; i < 7; i++) {
      let z = 5.6 + i * 2.8, x = s * (3.51 + i * 0.27);
      box(out, iron, x, 0.54, z, 0.19, 1.08, 0.19);
      box(out, hot, x, 1.01, z, 0.2, 0.18, 0.2);
      box(out, orange, x, 0.77, z, 0.21, 0.045, 0.21);
      glow(x, 1, z, 1.75, 16758107, 0.52);
    }
    for (let i = 0; i < 8; i++) {
      const x = s * (4 + i * 0.98);
      box(out, rail, x, 7.7, -3.1, 0.095, 1.45, 1);
    }
  }
  box(out, wall, -2, 7.77, -6, 15, 1.7, 5);
  win(-2, 7.18, -3.43, 14.8, 10);
  box(out, snow, -2, 8.74, -6, 15.36, 0.15, 5.45);
  box(out, label("K E S T R E L   /   0 7"), 0, 4.23, 1.79, 4, 0.45, 0.06);
  let tower = group(out, 9, 6.8, -2.7);
  cyl(tower, wall, 0, 1.8, 0, 2.35, 4.8, 32);
  for (let [y, r, h, k] of [[3.85, 4.03, 0.44, iron], [4.14, 4.12, 0.18, rail], [4.92, 3.85, 1.46, m.warm], [5.81, 4.1, 0.47, rail], [6.08, 4.18, 0.16, snow], [6.29, 3.42, 0.36, iron], [6.55, 3.1, 0.18, snow]]) cyl(tower, k, 0, y, 0, r, h, 48);
  for (let i = 0; i < 36; i++) {
    const a = group(tower);
    a.rotation.y = tau * i / 36;
    box(a, iron, 0, 4.92, 3.88, 0.095, 1.55, 0.16);
    box(a, rail, 0, 5.12, 3.866, 0.68, 0.048, 0.04);
    box(a, rail, 0, 5.76, 4.09, 0.045, 0.45, 0.09);
    if (i % 3 === 0) {
      beam(a, rail, [0, 0.25, 2.18], [0, 3.74, 3.91], 0.37, 0.35);
      box(a, iron, 0, 1.96, 2.37, 0.3, 3.76, 0.36);
      box(a, hot, 0, 3.66, 3.54, 0.26, 0.065, 0.14);
    }
  }
  for (let [x, y, z, h] of [[8, 13.4, -2, 2.3], [10, 13.4, -3, 4.1], [11, 13.4, -2, 1.9], [-7, 8.8, -6, 3.2], [-10, 7, -4, 4.6], [1, 8.8, -4, 2.8]]) {
    cyl(out, iron, x, y + h / 2, z, 0.027, h, 8, 0.094);
    for (let j = 0; j < 4; j++) box(out, rail, x, y + j * h / 5, z, 0.38 - j * 0.055, 0.07, 0.22);
    for (let s of [-1, 1]) beam(out, iron, [x + s * 0.61, y, z], [x, y + h * 0.65, z], 0.032);
    cyl(out, m.red, x, y + h, z, 0.084, 0.16, 8);
    glow(x, y + h, z, 1.2, 16720915, 0.94);
  }
  const dish = group(tower, -1.65, 7.25, 0);
  dish.rotation.x = -0.75;
  dish.rotation.y = -0.6;
  mesh(dish, new T2.SphereGeometry(1.46, 32, 8, 0, tau, 0, 0.92), white).rotation.x = -pi / 2;
  for (let i = 0; i < 3; i++) beam(dish, rail, [Math.cos(tau * i / 3), Math.sin(tau * i / 3), -1], [0, 0, 0.44], 0.05);
  cyl(tower, iron, -1.65, 6.9, -0.6, 0.21, 1.3);
  for (let i = -6; i <= 6; i++) for (let j = 0; j < 9; j++) box(hall, m.floor, i * 2, -0.06, 0.2 - j * 2, 1.985, 0.145, 1.985);
  for (let s of [-1, 1]) {
    for (let x of [2.02, 2.18, 9.9]) box(hall, gold, s * x, 0.019, -7.5, 0.05, 0.012, 16.8);
    for (let j = 0; j < 6; j++) {
      const z = -0.5 - j * 2.7;
      box(hall, iron, s * 12, 3.1, z, 0.55, 6.2, 0.34);
      beam(hall, rail, [s * 12, 4.1, z], [s * 10, 6.5, z], 0.32);
      box(hall, rail, s * 11.8, 3.46, z, 1.74, 0.32, 2.73);
      box(hall, hot, s * 10.94, 3.32, z, 0.12, 0.066, 1.94);
      box(hall, m.warm, s * 12.29, 4.7, z, 0.08, 1.63, 2.51);
      box(hall, rail, s * 12, 4.9, z, 0.11, 0.08, 2.4);
      for (let y of [3.92, 4.26]) box(hall, gold, s * 10.98, y, z, 0.06, 0.05, 2.74);
      box(hall, gold, s * 10.98, 3.95, z, 0.055, 0.86, 0.055);
      box(hall, rail, s * 6.5, 6.35, z, 12.9, 0.26, 0.32);
      for (let x of [4, 8]) box(hall, hot, s * x, 6.155, z, 2.7, 0.045, 0.21);
    }
    for (let i = 0; i < 3; i++) for (let j = 0; j < 8; j++) {
      const z = -2 - i * 5;
      box(hall, black, s * 10.24, 0.26 + j * 0.2, z, 0.11, 0.14, 2.1);
      box(hall, j % 3 ? blue : hot, s * 10.17, 0.26 + j * 0.2, z + 0.7, 0.04, 0.032, 0.23);
    }
    for (let i = 0; i < 2; i++) {
      let x = s * (i ? 5 : 7), z = i ? -10 : -2;
      for (let t of [-0.77, 0.77]) box(hall, black, x + t, 0.61, z, 0.106, 1.18, 1.21);
      box(hall, orange, x, 1.16, z, 2.05, 0.09, 1.23);
      const tank = box(hall, glass, x, 1.67, z, 1.94, 1, 1.02);
      for (let j = 0; j < 9; j++) {
        const h = 0.25 + 0.52 * random(), c = cyl(hall, j % 3 ? white : blue, x + random() * 1.48 - 0.74, 1.23 + h / 2, z + random() * 0.5 - 0.25, 0.015, h, 5, 0.135);
        c.rotation.z = random() - 0.5;
      }
      box(hall, hot, x, 2.2, z, 1.88, 0.044, 0.97);
    }
  }
  for (let j = 0; j < 11; j++) {
    if (j !== 7 && j !== 8) box(hall, iron, j * 2.36 - 11.8, 3, -15.64, 0.26, 6, 0.26);
    box(hall, m.warm, j * 2.36 - 11.8, 4.85, -15.71, 2.21, 1.6, 0.12);
  }
  for (let [r, y, h, k] of [[1.84, 0.14, 0.27, rail], [1.57, 0.42, 0.42, iron], [1.65, 0.64, 0.08, blue], [1.41, 0.91, 0.53, rail], [1.19, 2.95, 3.76, glass], [0.35, 3.1, 4.4, blue], [1.38, 5.1, 0.36, iron], [1.65, 5.34, 0.12, blue], [1.95, 5.6, 0.35, rail], [3.45, 6.02, 0.43, iron], [3.3, 5.78, 0.07, rail]]) cyl(hall, k, 0, y, -8, r, h, 48);
  arc(hall, hot, 0, 5.721, -8, 3.18, 0.041, 0, tau, 80).rotation.x = pi / 2;
  arc(hall, blue, 0, 5.716, -8, 2, 0.037, 0, tau, 80).rotation.x = pi / 2;
  for (let i = 0; i < 16; i++) {
    const a = group(hall, 0, 0, -8);
    a.rotation.y = i * pi / 8;
    box(a, rail, 0, 0.84, 1.42, 0.24, 0.72, 0.39);
    box(a, blue, 0, 0.9, 1.63, 0.11, 0.14, 0.02);
    if (i % 2 === 0) {
      cyl(a, iron, 0, 3, 1.21, 0.064, 4.55, 10);
      const c = new T2.CatmullRomCurve3([V(0, 6.32, 5.55), V(0, 5.07, 2.97), V(0, 5.76, 1.7)]);
      mesh(a, new T2.TubeGeometry(c, 16, 0.072, 6, false), black);
    }
  }
  for (let i = 0; i < 16; i++) {
    const a = arc(hall, blue, 0, 1.18 + i * 0.245, -8, 0.78 + 0.15 * Math.sin(i), 0.013);
    a.rotation.x = pi / 2 + 0.26;
  }
  glow(0, 2.8, -7, 6, 1432831, 0.4);
  const doors = [];
  for (let s of [-1, 1]) {
    const a = group(scene, 0, 0, 1);
    box(a, iron, s * 1.21, 1.84, 0, 2.42, 3.68, 0.38);
    for (let j = 0; j < 4; j++) box(a, wall, s * 1.22, 0.47 + j * 0.9, 0.2, 2.23, 0.84, 0.085);
    box(a, orange, s * 0.12, 1.84, 0.226, 0.17, 3.6, 0.07);
    box(a, hot, s * 0.41, 2, 0.255, 0.038, 2.91, 0.046);
    doors.push(batch(a));
  }
  for (let s of [-1, 1]) box(out, rail, s * 1.45, 0.571, 2.85, 2.44, 0.05, 0.38);
  batch(out);
  batch(hall);
  return { hall, out, doors, lights };
}
export {
  shell,
  station
};
