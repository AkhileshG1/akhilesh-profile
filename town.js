// The town at the top of the page. Each building is a part of a system I have worked on; each parcel is one request.
import * as THREE from "three";
import { RoundedBoxGeometry } from "./vendor/RoundedBoxGeometry.js";

const still = matchMedia("(prefers-reduced-motion: reduce)").matches;
const stage = document.getElementById("stage"), poster = document.getElementById("poster");
const C = { land: 0x6cc592, edge: 0x2b7d61, road: 0xf1e7cd, wall: 0xffffff, sun: 0xffc53d, coral: 0xff7350, sky: 0x7cc7ea, ink: 0x123d33, leaf: 0x2f9a6c, leaf2: 0x23855b, no: 0xe5383b, ok: 0x35d98b };
const paint = {};
const mat = (color, glow = 0) => paint[`${color}/${glow}`] ??= new THREE.MeshStandardMaterial({ color, roughness: .78, emissive: color, emissiveIntensity: glow });

const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
renderer.setPixelRatio(Math.min(devicePixelRatio, 2));
renderer.shadowMap.enabled = true;
const scene = new THREE.Scene(), town = new THREE.Group();
scene.add(town);
scene.add(new THREE.HemisphereLight(0xffffff, 0xb9d9cb, 2.35));
const sun = new THREE.DirectionalLight(0xfff1d6, 1.9);
sun.position.set(-7, 15, 6);
sun.castShadow = true;
sun.shadow.mapSize.set(2048, 2048);
sun.shadow.radius = 5;
sun.shadow.bias = -.0004;
sun.shadow.normalBias = .04;
Object.assign(sun.shadow.camera, { left: -13, right: 13, top: 13, bottom: -13, near: 1, far: 40 });
scene.add(sun);
const camera = new THREE.OrthographicCamera(-10, 10, 10, -10, .1, 100);

const add = (geometry, color, x, y, z, parent = town, glow = 0) => {
  const m = new THREE.Mesh(geometry, mat(color, glow));
  m.position.set(x, y, z);
  m.castShadow = m.receiveShadow = true;
  parent.add(m);
  return m;
};
const box = (w, h, d, color, x, y, z, parent, r = .09) => add(new RoundedBoxGeometry(w, h, d, 3, Math.min(r, w / 2.1, h / 2.1, d / 2.1)), color, x, y + h / 2, z, parent);
const tube = (r, h, color, x, y, z, parent, top = r) => add(new THREE.CylinderGeometry(top, r, h, 36), color, x, y + h / 2, z, parent);

// Land and roads. The main street runs from the front end through the gateway to the services and the database.
box(17, .9, 16, C.edge, 0, -1.15, 0, town, .5);
box(16.6, .5, 15.6, C.land, 0, -.5, 0, town, .24);
const A = 3.2, B = 3.4, D = -2.3;                                    // street along x, street along z, side street
const road = (w, d, x, z) => { const m = box(w, .06, d, C.road, x, -.01, z, town, .03); m.castShadow = false; };
road(11.1, 1.5, -1.4, A); road(1.5, 8.8, B, -.45); road(7.6, 1.2, -.3, D);

const places = {};
const place = (key, x, z, top) => { const g = new THREE.Group(); g.position.set(x, 0, z); g.userData.key = key; town.add(g); places[key] = { g, top: new THREE.Vector3(x, top, z), lift: 0 }; return g; };
const windows = (g, cols, rows, x, y, z, dx, dy, side = false, color = C.ink) => {
  for (let i = 0; i < cols; i++) for (let j = 0; j < rows; j++) box(side ? .06 : .3, .34, side ? .3 : .06, (i * 7 + j * 3) % 4 === 1 ? C.sun : color, side ? x : x + i * dx, y + j * dy, side ? z + i * dx : z, g, .02);
};

// Front end: a shop with a striped awning.
let g = place("front", -5.9, 5.75, 2.5);
places.front.top.set(-6.8, 2.5, 6.6);
box(3, 1.7, 2.2, C.wall, 0, 0, 0, g); box(3.2, .22, 2.4, C.coral, 0, 1.7, 0, g);
for (let i = 0; i < 6; i++) box(.47, .12, .75, i % 2 ? C.wall : C.coral, -1.2 + i * .48, 1.2, 1.35, g, .04).rotation.x = .35;
box(1.5, .75, .08, C.sky, -.45, .3, 1.1, g, .03); box(.55, 1.05, .08, C.ink, .95, 0, 1.1, g, .03);
windows(g, 2, 1, 1.5, .65, -.45, .8, 1, true, C.sky);

// Gateway: an arch over the street, with a barrier.
g = place("gate", -2.6, A, 3.1);
box(.75, 2.1, .7, C.sun, 0, 0, -1.15, g); box(.75, 2.1, .7, C.sun, 0, 0, 1.15, g); box(.95, .6, 3.3, C.sun, 0, 2.05, 0, g);
box(.08, .26, 1.6, C.ink, .48, 2.22, 0, g, .03);
const lamp = add(new THREE.SphereGeometry(.17, 20, 14), C.ok, .5, 1.75, 1.15, g, .9);
const barrier = new THREE.Group(); barrier.position.set(.42, .62, .8); g.add(barrier);
for (let i = 0; i < 4; i++) box(.09, .13, .4, i % 2 ? C.wall : C.coral, 0, 0, -.2 - i * .4, barrier, .03);

// Services: three Spring Boot towers sharing a base.
g = place("services", .25, .45, 4.1);
box(4.1, .3, 2.7, C.sky, 0, 0, 0, g);
for (const [x, z, w, h] of [[-1.25, -.2, 1.1, 2.3], [.1, -.35, 1.2, 3.4], [1.4, .1, 1.05, 2.7]]) {
  box(w, h, 1.35, C.wall, x, .3, z, g); box(w + .12, .16, 1.47, C.sky, x, .3 + h, z, g, .05);
  windows(g, 2, Math.floor(h / .62), x - .24, .62, z + .68, .48, .6);
  windows(g, 2, Math.floor(h / .62), x + w / 2 + .01, .62, z - .28, .52, .6, true);
}

// Database: three silos with index bands that light up.
g = place("data", 6.2, -3.2, 3.5);
box(2.9, .22, 4.3, C.edge, 0, 0, 0, g);
const bands = [];
for (const [z, h] of [[-1.25, 2.4], [.05, 2.9], [1.3, 2.1]]) {
  tube(.78, h, C.wall, 0, .22, z, g); tube(.8, .2, C.coral, 0, .22 + h, z, g, .55);
  for (const y of [.75, 1.45]) bands.push(tube(.815, .2, C.sun, 0, y, z, g));
}

// AI: a lab with a dome, and a small core turning above it.
g = place("ai", -1.5, -5.35, 4.2);
box(3.3, 1.5, 2.6, C.wall, 0, 0, 0, g); box(3.5, .2, 2.8, C.coral, 0, 1.5, 0, g);
add(new THREE.SphereGeometry(1.1, 36, 18, 0, Math.PI * 2, 0, Math.PI / 2), C.sky, 0, 1.7, 0, g);
windows(g, 4, 1, -1.15, .6, 1.31, .75, 1);
windows(g, 3, 1, 1.66, .6, -.7, .7, 1, true);
const core = add(new THREE.IcosahedronGeometry(.42, 0), C.sun, 0, 3.4, 0, g, .35);

// Support: a watchtower whose lamp notices when something is slow.
g = place("support", -6.5, -3.6, 5.2);
tube(.85, 3.5, C.wall, 0, 0, 0, g, .6); tube(1.1, .2, C.ink, 0, 3.5, 0, g); tube(.9, .75, C.sky, 0, 3.7, 0, g); tube(1.15, .5, C.coral, 0, 4.45, 0, g, .12);
for (const y of [1, 2]) tube(.79 - y * .065, .28, C.coral, 0, y, 0, g);
const beacon = add(new THREE.SphereGeometry(.24, 20, 14), C.ok, 0, 5.05, 0, g, .9);

for (const [x, z, s] of [[-7.3, 1.2, 1], [-5.5, .5, .8], [-3.4, .2, .95], [6.6, 1.5, 1.1], [5.4, 3.2, .85], [7.1, 4.6, .95], [5.6, 6.4, 1.1], [1.6, 5.9, .9], [-.9, 6.5, 1.1], [3.3, 6.7, .8], [1.7, -5.2, 1.05], [2.6, -6.7, .85], [-4.4, -6.6, 1], [-7.4, -6.5, .8], [-7.4, 3.4, .7]]) {
  tube(.1 * s, .5 * s, C.ink, x, 0, z, town); tube(.58 * s, 1.5 * s, s > .9 ? C.leaf : C.leaf2, x, .4 * s, z, town, .03);
}
box(1.5, .3, .35, C.sun, 4.9, .25, 4.9, town); box(.12, .25, .3, C.ink, 4.4, 0, 4.9, town); box(.12, .25, .3, C.ink, 5.4, 0, 4.9, town);

// Requests. A request drives to the services and then to the database, which answers one at a time.
// With the two covering indexes an answer takes 0.8 s; without them it takes 5 s and a queue forms. Both are real seconds.
const OUT = .34, parcels = [], shape = new RoundedBoxGeometry(.46, .46, .46, 3, .09);
const routes = {
  data: [[-6.4, A - OUT], [B + OUT, A - OUT], [B + OUT, -3.2]],
  ai: [[-6.4, A - OUT], [B - OUT, A - OUT], [B - OUT, D], [-1.5, D], [-1.5, D - .75]],
  no: [[-6.4, A - OUT], [-3.3, A - OUT]],
};
const ready = {};
for (const [key, points] of Object.entries(routes)) {
  const p = points.map(([x, z]) => new THREE.Vector2(x, z)), steps = p.slice(1).map((q, i) => q.distanceTo(p[i]));
  ready[key] = { p, steps, length: steps.reduce((a, b) => a + b, 0) };
}
const along = (route, d) => { const { p, steps } = ready[route]; let i = 0; while (i < steps.length - 1 && d > steps[i]) d -= steps[i++]; return p[i].clone().lerp(p[i + 1], Math.min(1, Math.max(0, d / steps[i]))); };
let indexed = true, count = 0, wait = 0, served = 0, gone = 0, raise = 0;
const serviceTime = () => indexed ? .8 : 5;

function spawn() {
  count += 1;
  const route = count % 7 === 4 ? "no" : count % 4 === 2 ? "ai" : "data";
  const mesh = new THREE.Mesh(shape, mat(route === "ai" ? C.coral : route === "no" ? C.no : C.sun, .18));
  mesh.castShadow = true;
  town.add(mesh);
  parcels.push({ mesh, route, d: 0, state: "go", t: 0 });
}
function step(dt) {
  wait -= dt;
  const ahead = {};
  if (wait <= 0 && parcels.filter(p => p.route === "data" && p.state === "go").length < 13) { spawn(); wait = 1.15; }
  raise = Math.max(0, raise - dt);
  for (const p of parcels) {
    const end = ready[p.route].length;
    if (p.state === "go") {
      const limit = Math.min(end, (ahead[p.route] ?? Infinity) - .66);
      p.d = Math.max(p.d, Math.min(limit, p.d + dt * 3.1));
      ahead[p.route] = p.d;
      if (p.route !== "no" && p.d > 2.4 && p.d < 5) raise = .25;
      if (p.d >= end - .001) { p.state = p.route === "no" ? "refused" : "served"; p.t = 0; }
    } else {
      p.t += dt;
      if (p.state === "served") {
        ahead[p.route] = end;
        if (p.t >= (p.route === "ai" ? .9 : serviceTime())) { p.state = "gone"; p.t = 0; if (p.route === "data") { served += 1; document.dispatchEvent(new CustomEvent("served")); } }
      } else if (p.t > .7) p.state = "dead";
    }
    const at = along(p.route, p.d), k = p.state === "gone" || p.state === "refused" ? Math.min(1, p.t / .7) : 0;
    const shake = p.state === "served" ? Math.sin(p.t * 26) * .03 : 0;
    p.mesh.position.set(at.x + (p.state === "refused" ? -k * 1.3 : shake) + (p.state === "gone" && p.route === "data" ? k * 1.7 : 0), .3 + (p.state === "refused" ? Math.sin(k * Math.PI) * 1.1 : k * .35), at.y - (p.state === "gone" && p.route === "ai" ? k * 1.5 : 0));
    p.mesh.rotation.z = p.state === "refused" ? k * 4 : 0;
    p.mesh.scale.setScalar(Math.max(.001, Math.min(1, p.d * 2 + .2) * (1 - k)));
  }
  for (let i = parcels.length; i--;) if (parcels[i].state === "dead") { town.remove(parcels[i].mesh); parcels.splice(i, 1); }
  const refused = parcels.some(p => p.state === "refused"), queue = parcels.filter(p => p.route === "data" && p.state === "go" && p.d > 11).length;
  lamp.material = mat(refused ? C.no : C.ok, .9);
  beacon.material = mat(!indexed && queue > 2 ? C.no : C.ok, !indexed && queue > 2 ? .6 + .5 * Math.sin(gone * 9) : .9);
  barrier.rotation.x += ((raise > 0 && !refused ? -1.35 : 0) - barrier.rotation.x) * Math.min(1, dt * 10);
  for (const b of bands) b.visible = indexed;
  core.rotation.y += dt * .8; core.rotation.x += dt * .35; core.position.y = 3.4 + Math.sin(gone * 1.6) * .12;
  gone += dt;
}

// The view: from the south-east, turning a little with the pointer.
let turn = 0, aim = 0, width = 0, height = 0, chosen = null;
const labels = [...document.querySelectorAll("#labels button")], spot = new THREE.Vector3();
function view() {
  const a = Math.PI / 4 + turn;
  camera.position.set(Math.sin(a) * 30, 23, Math.cos(a) * 30);
  camera.lookAt(0, .75, 0);
  const half = Math.max(12.2, 8.6 * width / height) , tall = half * height / width;
  Object.assign(camera, { left: -half, right: half, top: tall, bottom: -tall });
  camera.updateProjectionMatrix();
  camera.updateMatrixWorld();
}
function draw() {
  for (const [key, p] of Object.entries(places)) { p.lift += ((key === chosen ? .35 : 0) - p.lift) * .16; p.g.position.y = p.lift; }
  view();
  renderer.render(scene, camera);
  for (const b of labels) {
    const p = places[b.dataset.place];
    spot.copy(p.top); spot.y += p.lift; spot.project(camera);
    b.style.transform = `translate(-50%,-100%) translate(${((spot.x + 1) / 2 * width).toFixed(1)}px,${((1 - spot.y) / 2 * height).toFixed(1)}px)`;
  }
}
function resize() {
  width = stage.clientWidth; height = stage.clientHeight;
  renderer.setSize(width, height, false);
  if (still) draw();
}
stage.prepend(renderer.domElement);
new ResizeObserver(resize).observe(stage);
resize();

let before = 0, seen = true, frame = 0;
const loop = now => {
  frame = 0;
  const dt = Math.min(.05, (now - before) / 1000 || 0);
  before = now;
  turn += (aim - turn) * .05;
  step(dt); draw();
  play();
};
const play = () => { if (!frame && seen && !document.hidden && !still) frame = requestAnimationFrame(loop); };
new IntersectionObserver(e => { seen = e[0].isIntersecting; play(); }).observe(stage);
document.addEventListener("visibilitychange", play);
stage.parentElement.addEventListener("pointermove", e => { if (e.pointerType === "mouse") aim = (.5 - e.clientX / innerWidth) * .34; });

// Clicking a building in the picture does the same as pressing its label.
const ray = new THREE.Raycaster(), point = new THREE.Vector2();
const under = e => {
  const r = renderer.domElement.getBoundingClientRect();
  point.set((e.clientX - r.left) / r.width * 2 - 1, 1 - (e.clientY - r.top) / r.height * 2);
  ray.setFromCamera(point, camera);
  for (let o = ray.intersectObjects(town.children, true)[0]?.object; o; o = o.parent) if (o.userData.key) return o.userData.key;
};
renderer.domElement.addEventListener("click", e => { const key = under(e); if (key) labels.find(b => b.dataset.place === key).click(); });
renderer.domElement.addEventListener("pointermove", e => { renderer.domElement.style.cursor = under(e) ? "pointer" : ""; });
document.addEventListener("place", e => { chosen = e.detail; if (still) { for (let i = 0; i < 30; i++) draw(); } });
document.addEventListener("indexes", e => { indexed = e.detail; if (still) { for (let i = 0; i < 400; i++) step(.05); draw(); } });

for (let i = 0; i < 170; i++) step(.05);                             // start with traffic already on the road
draw();
document.documentElement.classList.add("town");
play();
