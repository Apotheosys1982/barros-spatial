// rounds.js
import * as T2 from "three";

// kit.js
import * as T from "three";
import { mergeGeometries } from "three/addons/utils/BufferGeometryUtils.js";
import { RoundedBoxGeometry } from "three/addons/geometries/RoundedBoxGeometry.js";
var pi = Math.PI;
var tau = pi * 2;
var V = (...a) => new T.Vector3(...a);
function mesh(parent, g, m, x = 0, y = 0, z = 0) {
  const o = new T.Mesh(g, m);
  o.position.set(x, y, z);
  parent.add(o);
  o.castShadow = !m.transparent && !m.isMeshBasicMaterial;
  o.receiveShadow = true;
  return o;
}

// assets/fire.webp
var fire_default = "data:image/webp;base64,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";

// rounds.js
function contact(p, q, prev, next, radius) {
  const delta = q.clone().sub(p).sub(next).add(prev);
  const rel = p.clone().sub(prev), c = rel.lengthSq() - radius * radius;
  if (c <= 0) return 0;
  const a = delta.lengthSq(), b = rel.dot(delta), d = b * b - a * c;
  if (a < 1e-10 || b >= 0 || d < 0) return Infinity;
  const t = (-b - Math.sqrt(d)) / a;
  return t <= 1 ? t : Infinity;
}
function sweep(world, p, q, bots) {
  let fraction = world.obstruct(p.toArray(), q.toArray(), 0.023), bot = null;
  for (const b of bots) {
    if (!b.active || !b.model.visible) continue;
    const now = b.model.position;
    const f = contact(p, q, b.last || now, now, b.radius || 0.55);
    if (f < fraction) {
      fraction = f;
      bot = b;
    }
  }
  return { fraction, bot };
}
function rounds(scene, world, bots, cue, reboot, architecture = []) {
  const ray = new T2.Raycaster();
  const details = architecture.flatMap((group) => group.children.filter((o) => o.isMesh && !o.material.transparent && !o.material.isMeshBasicMaterial));
  const geom = new T2.SphereGeometry(1, 10, 8), black = new T2.MeshBasicMaterial({ color: 460296 });
  const pieces = [], pool = [];
  const sparkGeo = new T2.SphereGeometry(1, 6, 4);
  let strikes = 0, hits = 0, expired = 0;
  const parts = Array.from({ length: 112 }, () => {
    const mat = new T2.MeshBasicMaterial({ transparent: true, blending: T2.AdditiveBlending, depthWrite: false });
    const o = mesh(scene, sparkGeo, mat, 0, 0, 0);
    o.visible = o.castShadow = false;
    return { o, v: V(), life: 0 };
  });
  let slot = 0;
  const contacts = [];
  function sparks(point, dir, electric = false) {
    for (let i = 0; i < 19; i++) {
      const a = parts[slot++ % parts.length], o = a.o;
      a.v.set(Math.random() - 0.5, Math.random() - 0.24, Math.random() - 0.5).normalize().multiplyScalar(1.5 + Math.random() * 5.4);
      a.electric = electric;
      if (dir) a.v.addScaledVector(dir, -2.8);
      a.life = a.max = 0.115 + Math.random() * 0.23;
      o.position.copy(point);
      o.visible = true;
      o.scale.set(0.012, 0.012, 0.1);
      o.material.color.setRGB(5.2, 4.2, 1.85);
      o.material.opacity = 1;
      o.lookAt(point.clone().add(a.v));
    }
  }
  function advance(dt) {
    for (const a of parts) if (a.life > 0) {
      const o = a.o;
      a.life -= dt;
      if (a.life <= 0) {
        o.visible = false;
        continue;
      }
      const u = a.life / a.max;
      a.v.y -= dt * 10;
      o.position.addScaledVector(a.v, dt);
      o.lookAt(o.position.clone().add(a.v));
      o.scale.set(8e-3 + 5e-3 * u, 8e-3 + 5e-3 * u, 0.015 + 0.095 * u);
      o.material.color.setRGB(4.7, 1.65 + 2.45 * u, 0.14 + 1.96 * u * u);
      if (a.electric) o.material.color.setRGB(0.21 + u, 1.42 + u, 5);
      o.material.opacity = u;
    }
    for (let i = pieces.length - 1; i >= 0; i--) {
      const a = pieces[i], p = a.p, q = p.clone().addScaledVector(a.dir, dt * 58);
      let { fraction, bot } = sweep(world, p, q, bots);
      const step = dt * 58;
      if (step > 0 && a.stop < step * fraction) {
        fraction = Math.max(0, a.stop / step);
        bot = null;
      }
      a.stop -= step;
      a.life -= dt;
      if (fraction < 1 || a.life <= 0) {
        if (fraction < 1) {
          strikes++;
          const point = p.clone().lerp(q, fraction).addScaledVector(a.dir, -0.023);
          contacts.push(point.toArray());
          if (contacts.length > 12) contacts.shift();
          sparks(point, a.dir);
          cue("strike", point);
          if (bot) {
            hits++;
            reboot(bot, a.dir);
          }
        } else expired++;
        a.o.visible = false;
        pool.push(a.o);
        pieces.splice(i, 1);
      } else {
        p.copy(q);
        a.o.position.copy(p).addScaledVector(a.offset, Math.max(0, 1 - (1 - a.life) / 0.09));
      }
    }
  }
  function launch(cam, hand, n = 0) {
    const dir = cam.getWorldDirection(V()), p = cam.position.clone();
    const a = Math.floor(n / 3) * 2.39996 + [0, 2.08, 4.31][n % 3], j = [3e-3, 65e-4, 7e-3][n % 3];
    dir.add(V(Math.cos(a) * j, Math.sin(a) * j, 0).applyQuaternion(cam.quaternion)).normalize();
    const o = pool.pop() || mesh(scene, geom, black, 0, 0, 0);
    const offset = hand.origin().applyQuaternion(cam.quaternion);
    o.position.copy(p).add(offset);
    o.scale.set(0.033, 0.033, 0.136);
    o.quaternion.copy(cam.quaternion);
    o.visible = true;
    o.castShadow = false;
    ray.set(p, dir);
    ray.far = 58;
    const stop = ray.intersectObjects(details, false)[0]?.distance ?? Infinity;
    pieces.push({ o, p, dir, offset, life: 1, stop });
  }
  function clear() {
    for (const a of pieces) {
      a.o.visible = false;
      pool.push(a.o);
    }
    contacts.length = 0;
    pieces.length = 0;
    strikes = hits = expired = 0;
    for (const a of parts) {
      a.life = 0;
      a.o.visible = false;
    }
  }
  return { contacts, advance, launch, clear, sparks, stats: () => ({ flying: pieces.length, strikes, hits, expired, sparks: parts.filter((a) => a.life > 0).length }) };
}
async function flame(hand) {
  const map = await new T2.TextureLoader().loadAsync(fire_default);
  map.colorSpace = T2.SRGBColorSpace;
  const mat = new T2.SpriteMaterial({ map, transparent: true, blending: T2.AdditiveBlending, depthTest: false, depthWrite: false });
  const fire = new T2.Sprite(mat);
  hand.add(fire);
  fire.renderOrder = 2;
  fire.visible = false;
  for (const surface of hand.getObjectByName("Wrist").children) {
    surface.material.onBeforeCompile = (s) => {
      s.fragmentShader = s.fragmentShader.replace("vec3(.035,.33,.48)", "vec3(.59,.17,.018)");
    };
  }
  let last = 0;
  return (ads, remaining, index) => {
    fire.visible = remaining > 0 && ads < 0.48;
    if (!fire.visible) return;
    if (last !== index) {
      last = index;
      mat.rotation = index * 2.4;
    }
    const p = remaining / 0.064;
    mat.opacity = Math.min(1, p * 1.7);
    mat.color.setRGB(2, 1.21, 0.72);
    fire.position.set(0.036, -0.071, -0.77);
    fire.scale.setScalar((0.385 - 0.18 * ads) * (0.75 + 0.25 * p));
  };
}
export {
  contact,
  flame,
  rounds,
  sweep
};
