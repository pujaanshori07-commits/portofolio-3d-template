// Portofolio 3D: satu adegan belakang panggung, kamera berjalan mengikuti scroll lewat 6 bab (cue).
// Unslop: objek nyata dari dunia event (panggung, lampu, road case, cue light), tanpa putaran tanpa arti.
import * as THREE from 'three';
const still = matchMedia('(prefers-reduced-motion: reduce)').matches;
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js';
import { RoundedBoxGeometry } from 'three/examples/jsm/geometries/RoundedBoxGeometry.js';
import { GLTFLoader } from 'three/examples/jsm/loaders/GLTFLoader.js';

const mq = matchMedia('(max-width: 760px)');
const mobile = mq.matches;
// tata letak 3D HP/desktop ditentukan saat load; lewat batasnya (putar HP, ubah jendela) -> muat ulang
mq.addEventListener('change', () => location.reload());
const SPACING = 14;
const SIDE = mobile ? 0 : 2.4;
const BG = 0x161513;
const WARM = 0xffe2c4;
const ACCENT = 0xf97316;
// palet 3D: silver untuk struktur, slate untuk permukaan, oranye untuk aksen
const SILVER = 0xd4d4d8, SLATE = 0x3d3934, SLATE_2 = 0x4a4540; // slate hangat
const chapters = [...document.querySelectorAll('.chapter')];
const sideOf = (el) => (el.classList.contains('center') ? 0 : el.classList.contains('right') ? -SIDE : SIDE);

revealPanels();

// menu HP: satu tombol membuka daftar bab; tertutup lagi saat link dipilih atau Esc
{
  const top = document.querySelector('.top'), btn = document.querySelector('.menu-btn');
  const set = (open) => { top.classList.toggle('open', open); btn.setAttribute('aria-expanded', String(open)); };
  btn.addEventListener('click', () => set(!top.classList.contains('open')));
  top.querySelectorAll('.links a').forEach((a) => a.addEventListener('click', () => set(false)));
  addEventListener('keydown', (e) => { if (e.key === 'Escape') set(false); });
}

// ---------- adegan: renderer, scene & kamera datang dari <Canvas> R3F (src/app.jsx) ----------
export { still, mobile, SPACING };
export function setup({ gl: renderer, scene, camera }) {
scene.fog = new THREE.FogExp2(BG, mobile ? 0.04 : 0.03);
const pmrem = new THREE.PMREMGenerator(renderer);
scene.environment = pmrem.fromScene(new RoomEnvironment(), 0.04).texture;
scene.environmentIntensity = 1.15; // RoomEnvironment = setara preset "studio": pantulan untuk logam & clearcoat
scene.add(new THREE.HemisphereLight(0xfff1e0, 0x2a2622, 1.0));
scene.add(new THREE.AmbientLight(0xffffff, 0.35));
const sun = new THREE.DirectionalLight(0xfff4e8, 1.8); // menegaskan bevel & tepi mesh Sculta
sun.position.set(4, 6, 5);
scene.add(sun);

// ---------- materials ----------
const glossy = new THREE.MeshPhysicalMaterial({ color: SLATE, metalness: 0.2, roughness: 0.5, clearcoat: 0.6, clearcoatRoughness: 0.2 });
const metal = new THREE.MeshStandardMaterial({ color: SILVER, metalness: 0.7, roughness: 0.3 });
const matte = new THREE.MeshStandardMaterial({ color: SLATE_2, roughness: 0.5 });
const neutralBar = (k) => new THREE.MeshStandardMaterial({ color: new THREE.Color(SLATE_2).offsetHSL(0, 0, k * 0.06), roughness: 0.5 });
const lamp = (c, i) => new THREE.MeshStandardMaterial({ color: c, emissive: c, emissiveIntensity: i, roughness: 0.4 });

// ---------- worlds ----------
const worlds = chapters.map((el, i) => {
  const g = new THREE.Group();
  g.position.set(sideOf(el), mobile ? (i === 0 ? -1.7 : i === 2 ? 2.7 : 2.1) : 0, -i * SPACING); // HP: hero = teks atas, panggung bawah; bab lain sebaliknya
  scene.add(g);
  const key = new THREE.PointLight(WARM, 26, 10);
  key.position.set(2, 2.5, 3);
  g.add(key);
  return g;
});

function truss(width, height, z = -0.6) {
  const t = new THREE.Group();
  for (const x of [-width / 2, width / 2]) {
    const post = new THREE.Mesh(new THREE.BoxGeometry(0.07, height, 0.07), metal);
    post.position.set(x, height / 2 - 1, z);
    t.add(post);
  }
  const beam = new THREE.Mesh(new THREE.BoxGeometry(width + 0.07, 0.07, 0.07), metal);
  beam.position.set(0, height - 1, z);
  t.add(beam);
  return t;
}

// 0 Hero: panggung kosong, satu lampu sorot, satu stand mic. "Cue 00 · house lights down"
{
  const w = worlds[0];
  const stage = new THREE.Mesh(new THREE.CylinderGeometry(1.9, 2.0, 0.22, 72), new THREE.MeshPhysicalMaterial({ color: 0x0c0b0a, metalness: 0.3, roughness: 0.35, clearcoat: 1 })); // atasnya ditutup lantai pantul (app.jsx)
  stage.position.y = -1.1;
  const rig = truss(3.4, 3.2);
  const stand = new THREE.Group();
  const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.018, 0.018, 1.45, 12), metal);
  pole.position.y = -0.27;
  const base = new THREE.Mesh(new THREE.CylinderGeometry(0.2, 0.22, 0.03, 32), metal);
  base.position.y = -0.98;
  const mic = new THREE.Mesh(new THREE.CapsuleGeometry(0.05, 0.12, 6, 16), glossy);
  mic.position.set(0, 0.5, 0.04);
  mic.rotation.x = 0.5;
  stand.add(pole, base, mic);
  stand.position.x = 0.62;
  stand.rotation.y = -0.4;
  // lampu sorot sungguhan + berkasnya
  const spot = new THREE.SpotLight(WARM, 90, 9, 0.34, 0.55, 1.2);
  spot.position.set(0, 2.2, -0.6);
  spot.target.position.set(0, -1, 0);
  const fixture = new THREE.Mesh(new THREE.CylinderGeometry(0.12, 0.16, 0.3, 24), glossy);
  fixture.position.set(0, 2.05, -0.6);
  const beam = new THREE.Mesh(new THREE.ConeGeometry(0.85, 3.1, 48, 1, true),
    new THREE.MeshBasicMaterial({ color: WARM, transparent: true, opacity: 0.1, depthWrite: false, side: THREE.DoubleSide }));
  beam.position.set(0, 0.45, -0.3);
  const pool = new THREE.Mesh(new THREE.CircleGeometry(0.9, 48), new THREE.MeshBasicMaterial({ color: WARM, transparent: true, opacity: 0.2, depthWrite: false }));
  pool.rotation.x = -Math.PI / 2;
  pool.position.y = -0.985;
  w.add(stage, rig, stand, spot, spot.target, fixture, beam, pool);
  addPerson(w);
}

// Foto cutout di atas panggung: billboard + rim hangat + bayangan kaki
function addPerson(w) {
  const tex = new THREE.TextureLoader().load('/media/photo.png', (t) => { // GANTI FOTO: public/media/photo.png (PNG latar transparan)
    const H = 2.35, W = H * (t.image.width / t.image.height);
    const geo = new THREE.PlaneGeometry(W, H);
    const rim = new THREE.Mesh(geo, new THREE.MeshBasicMaterial({ map: t, color: 0xffb27a, transparent: true, opacity: 0.18, depthWrite: false }));
    rim.scale.setScalar(1.025);
    rim.position.set(0.008, 0.012, -0.01);
    // warna sedikit dihangatkan supaya menyatu dengan lampu panggung
    const body = new THREE.Mesh(geo, new THREE.MeshBasicMaterial({ map: t, color: 0xfff0e2, transparent: true, alphaTest: 0.04 }));
    person.add(rim, body);
    person.position.y = -0.99 + H / 2 - 0.02;
    dirty = true;
    document.body.classList.add('ready');
  });
  tex.colorSpace = THREE.SRGBColorSpace;
  const c = document.createElement('canvas'); c.width = c.height = 128;
  const g = c.getContext('2d'), rg = g.createRadialGradient(64, 64, 0, 64, 64, 64);
  rg.addColorStop(0, 'rgba(0,0,0,0.75)'); rg.addColorStop(1, 'rgba(0,0,0,0)');
  g.fillStyle = rg; g.fillRect(0, 0, 128, 128);
  const shadow = new THREE.Mesh(new THREE.PlaneGeometry(1.1, 0.38), new THREE.MeshBasicMaterial({ map: new THREE.CanvasTexture(c), transparent: true, depthWrite: false }));
  shadow.rotation.x = -Math.PI / 2;
  shadow.position.set(0, -0.98, 0.04);
  const person = new THREE.Group();
  w.add(shadow, person);
  w.userData.person = person;
}

// 1 Events: konser kecil. Road case jadi panggung, satu performer, penonton stickman lompat-lompat
const crowd = [];
{
  const w = worlds[1];
  const bar = new THREE.Mesh(new THREE.BoxGeometry(3.4, 0.07, 0.07), metal);
  bar.position.set(0, 1.7, -0.6);
  w.add(bar);
  [-1.2, -0.6, 0, 0.6, 1.2].forEach((x, k) => {
    const can = new THREE.Group();
    const body = new THREE.Mesh(new THREE.CylinderGeometry(0.13, 0.15, 0.32, 24), glossy);
    const hot = k === 2 ? ACCENT : WARM;
    const face = new THREE.Mesh(new THREE.CircleGeometry(0.11, 24), new THREE.MeshBasicMaterial({ color: hot }));
    face.position.y = -0.165;
    face.rotation.x = Math.PI / 2;
    const beam = new THREE.Mesh(new THREE.ConeGeometry(0.45, 2.2, 32, 1, true),
      new THREE.MeshBasicMaterial({ color: hot, transparent: true, opacity: 0.07, depthWrite: false, side: THREE.DoubleSide }));
    beam.position.y = -1.27;
    can.add(body, face, beam);
    can.position.set(x, 1.48, -0.6);
    can.rotation.set(0.35, 0, -x * 0.2);
    w.add(can);
  });
  const wash = new THREE.SpotLight(WARM, 60, 7, 0.7, 0.6, 1.2);
  wash.position.set(0, 1.6, 0.6);
  wash.target.position.set(0, -0.6, -0.4);
  w.add(wash, wash.target);
  // panggung dari road case
  const caseGeo = new RoundedBoxGeometry(1.1, 0.5, 0.7, 4, 0.04);
  [-1.1, 0, 1.1].forEach((x) => {
    const c = new THREE.Mesh(caseGeo, matte);
    c.position.set(x, -0.95, -0.6);
    c.add(new THREE.Mesh(new THREE.BoxGeometry(1.12, 0.03, 0.72), metal));
    w.add(c);
  });
  const skin = new THREE.MeshStandardMaterial({ color: 0xe9e0d2, roughness: 0.5, emissive: 0x2a241d });
  const singerMat = new THREE.MeshStandardMaterial({ color: ACCENT, roughness: 0.4, emissive: 0x4a1d06 });
  const singer = stickman(singerMat, 0.62);
  singer.position.set(0, -0.7, -0.6);
  singer.userData.singer = true;
  w.add(singer);
  crowd.push(singer);
  // penonton: 3 baris, membelakangi kamera, menghadap panggung
  for (let row = 0; row < 3; row++) {
    const n = 7 - row;
    for (let k = 0; k < n; k++) {
      const p = stickman(skin, 0.42 + Math.random() * 0.06);
      p.position.set((k - (n - 1) / 2) * 0.42 + (Math.random() - 0.5) * 0.12, -1.2, 0.95 - row * 0.32);
      p.userData.phase = Math.random() * Math.PI * 2;
      p.userData.wave = Math.random() < 0.5;
      w.add(p);
      crowd.push(p);
    }
  }
}

// Stickman sederhana: kepala bola, badan & tungkai tabung. Lengan di pivot bahu supaya bisa diangkat
function stickman(mat, h) {
  const g = new THREE.Group();
  const t = h * 0.045;
  const limb = (len) => { const m = new THREE.Mesh(new THREE.CylinderGeometry(t, t, len, 8), mat); m.position.y = -len / 2; return m; };
  const head = new THREE.Mesh(new THREE.SphereGeometry(h * 0.13, 16, 12), mat);
  head.position.y = h * 0.87;
  const torso = new THREE.Mesh(new THREE.CylinderGeometry(t * 1.2, t * 1.2, h * 0.38, 8), mat);
  torso.position.y = h * 0.55;
  const arms = [-1, 1].map((sd) => {
    const piv = new THREE.Group();
    piv.position.set(sd * t, h * 0.72, 0);
    piv.add(limb(h * 0.34));
    piv.rotation.z = sd * 0.3;
    g.add(piv);
    return piv;
  });
  [-1, 1].forEach((sd) => {
    const piv = new THREE.Group();
    piv.position.set(sd * t, h * 0.36, 0);
    piv.add(limb(h * 0.36));
    piv.rotation.z = sd * 0.18;
    g.add(piv);
  });
  g.add(head, torso);
  g.userData.arms = arms;
  return g;
}

function animateCrowd(t) {
  for (const p of crowd) {
    const ph = p.userData.phase || 0, beat = t * 5.2 + ph;
    const [l, r] = p.userData.arms;
    if (p.userData.singer) { // performer: satu tangan pegang mic, satu menunjuk penonton
      l.rotation.z = -0.6; l.rotation.x = -1.2;
      r.rotation.z = 2.2 + Math.sin(t * 2.6) * 0.5;
      p.rotation.y = Math.sin(t * 0.9) * 0.4;
      continue;
    }
    p.position.y = -1.2 + Math.abs(Math.sin(beat)) * 0.07;
    const up = p.userData.wave ? 2.7 + Math.sin(beat * 0.5) * 0.35 : 2.9;
    l.rotation.z = -up; r.rotation.z = up;
  }
}

// 2 Content: HP dengan grafik penjualan, batang terakhir = aksen
{
  const w = worlds[2];
  const phone = new THREE.Mesh(new RoundedBoxGeometry(1.1, 2.2, 0.12, 6, 0.14), glossy);
  phone.rotation.set(0.08, -0.42, 0.05);
  const screen = new THREE.Mesh(new THREE.PlaneGeometry(0.96, 2.0), new THREE.MeshBasicMaterial({ color: 0x1d1b19 }));
  screen.position.z = 0.065;
  phone.add(screen);
  const bars = [0.35, 0.5, 0.7, 0.95, 1.3].map((h, k) => {
    const b = new THREE.Mesh(new THREE.BoxGeometry(0.13, 1, 0.02), k === 4 ? lamp(ACCENT, 0.15) : neutralBar(k));
    b.userData.h = h;
    b.position.set(-0.34 + k * 0.17, -0.85, 0.075);
    phone.add(b);
    return b;
  });
  const grid = [0, 1, 2, 3].map((k) => {
    const l = new THREE.Mesh(new THREE.PlaneGeometry(0.82, 0.004), new THREE.MeshBasicMaterial({ color: 0x4a4641 }));
    l.position.set(0, -0.85 + k * 0.4, 0.07);
    return l;
  });
  phone.add(...grid);
  w.add(phone);
  w.userData.bars = bars;
}

// 3 Tech: kartu workflow (GLB) + palu
{
  const w = worlds[3];
  new GLTFLoader().load('/media/workflow.glb', (gltf) => {
    const m = gltf.scene;
    m.scale.setScalar(mobile ? 0.75 : 0.95);
    const box = new THREE.Box3().setFromObject(m);
    m.position.sub(box.getCenter(new THREE.Vector3()));
    m.rotation.y = 0.25;
    // material bawaan Sculta diganti palet: ikon & paket = aksen menyala, garis = silver, kartu = slate
    m.traverse((o) => {
      if (!o.isMesh) return;
      const n = `${o.name} ${o.material?.name || ''}`.toLowerCase();
      o.material = /icon|packet/.test(n)
        ? new THREE.MeshStandardMaterial({ color: /agent/.test(n) ? 0xf59e0b : ACCENT, emissive: /agent/.test(n) ? 0xf59e0b : ACCENT, emissiveIntensity: 0.12, metalness: 0.2, roughness: 0.35 })
        : /link/.test(n) ? metal
        : new THREE.MeshPhysicalMaterial({ color: SLATE_2, metalness: 0.25, roughness: 0.5, clearcoat: 0.5, clearcoatRoughness: 0.25 });
    });
    w.add(m);
    dirty = true; // model datang belakangan: gambar ulang
  });
  const gavel = new THREE.Group();
  const head = new THREE.Mesh(new THREE.CylinderGeometry(0.15, 0.15, 0.56, 32), metal);
  head.rotation.z = Math.PI / 2;
  const handle = new THREE.Mesh(new THREE.CylinderGeometry(0.032, 0.032, 0.85, 16), glossy);
  handle.position.y = -0.43;
  const block = new THREE.Mesh(new THREE.CylinderGeometry(0.28, 0.3, 0.1, 40), matte);
  block.position.set(0.25, -0.95, 0);
  gavel.add(head, handle);
  gavel.position.set(0.9, 1.3, -0.3);
  gavel.rotation.z = -0.55;
  w.add(gavel);
}

// 4 About: meja kerja, laptop terbuka + kamera video
{
  const w = worlds[4];
  const desk = new THREE.Mesh(new RoundedBoxGeometry(2.8, 0.08, 1.4, 4, 0.03), matte);
  desk.position.y = -0.9;
  const laptop = new THREE.Group();
  const lbase = new THREE.Mesh(new RoundedBoxGeometry(1.2, 0.05, 0.8, 4, 0.02), glossy);
  const lid = new THREE.Mesh(new RoundedBoxGeometry(1.2, 0.78, 0.04, 4, 0.02), glossy);
  lid.position.set(0, 0.38, -0.42);
  lid.rotation.x = -0.18;
  const lscreen = new THREE.Mesh(new THREE.PlaneGeometry(1.08, 0.66), new THREE.MeshBasicMaterial({ color: 0x2a2724 }));
  lscreen.position.z = 0.022;
  lid.add(lscreen);
  laptop.add(lbase, lid);
  laptop.position.set(-0.35, -0.83, 0);
  laptop.rotation.y = 0.35;
  const cam = new THREE.Group();
  const cbody = new THREE.Mesh(new RoundedBoxGeometry(0.42, 0.3, 0.26, 4, 0.04), glossy);
  const lens = new THREE.Mesh(new THREE.CylinderGeometry(0.1, 0.11, 0.22, 32), metal);
  lens.rotation.x = Math.PI / 2;
  lens.position.z = 0.22;
  const tally = new THREE.Mesh(new THREE.SphereGeometry(0.018, 12, 8), lamp(ACCENT, 1.2)); // lampu rekam
  tally.position.set(0.15, 0.1, 0.13);
  cam.add(cbody, lens, tally);
  cam.position.set(0.85, -0.7, 0.25);
  cam.rotation.y = -0.6;
  w.add(desk, laptop, cam);
}

// 5 Contact: cue light, lampu "Standby" lalu "Go" menyala saat bab ini tiba
{
  const w = worlds[5];
  const box = new THREE.Mesh(new RoundedBoxGeometry(1.2, 2.0, 0.4, 6, 0.08), glossy);
  // MeshBasic: lampu tidak ikut disinari key light, jadi warnanya tetap (Standard + ACES jadi pucat)
  const OFF = new THREE.Color(0x2a1a10), STBY = new THREE.Color(0x8a7a66), GO = new THREE.Color(ACCENT);
  const standby = new THREE.Mesh(new THREE.CylinderGeometry(0.3, 0.3, 0.06, 40), new THREE.MeshBasicMaterial({ color: STBY.clone() }));
  standby.rotation.x = Math.PI / 2;
  standby.position.set(0, 0.45, 0.21);
  const go = new THREE.Mesh(new THREE.CylinderGeometry(0.3, 0.3, 0.06, 40), new THREE.MeshBasicMaterial({ color: OFF.clone() }));
  go.rotation.x = Math.PI / 2;
  go.position.set(0, -0.4, 0.21);
  const goLight = new THREE.PointLight(ACCENT, 0, 4);
  goLight.position.set(0, -0.4, 0.8);
  const stand = new THREE.Mesh(new THREE.CylinderGeometry(0.03, 0.03, 1.2, 12), metal);
  stand.position.y = -1.6;
  w.add(box, standby, go, goLight, stand);
  w.position.y += 0.5;
  w.userData = { go, goLight, standby, OFF, STBY, GO };
}

// ---------- debu panggung yang bereaksi ke scroll ----------
// Mengalir sendiri seperti arus (maju ke kamera, berkelok). Saat di-scroll: berputar mengikuti jalur kamera,
// membesar & menyala sesuai kecepatan scroll, sebagian kecil percikan oranye. Semua dihitung di GPU.
const dust = (() => {
  const n = mobile ? 1600 : 4200;
  const pos = new Float32Array(n * 3), seed = new Float32Array(n), warm = new Float32Array(n);
  const span = SPACING * (chapters.length + 1);
  for (let i = 0; i < n; i++) {
    const r = 1.0 + Math.pow(Math.random(), 1.6) * 7.5; // rapat di dekat jalur kamera
    const a = Math.random() * Math.PI * 2;
    pos.set([Math.cos(a) * r, Math.sin(a) * r * 0.6, 8 - Math.random() * span], i * 3);
    seed[i] = Math.random();
    warm[i] = Math.random() < 0.08 ? 1 : 0;
  }
  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.BufferAttribute(pos, 3));
  geo.setAttribute('aSeed', new THREE.BufferAttribute(seed, 1));
  geo.setAttribute('aWarm', new THREE.BufferAttribute(warm, 1));
  const mat = new THREE.ShaderMaterial({
    transparent: true, depthWrite: false, blending: THREE.AdditiveBlending,
    uniforms: {
      uScroll: { value: 0 }, uVel: { value: 0 }, uTime: { value: 0 }, uSpan: { value: span },
      uSize: { value: (mobile ? 3.0 : 2.6) * renderer.getPixelRatio() },
      uCream: { value: new THREE.Color(0xe9dfcf) }, uWarm: { value: new THREE.Color(ACCENT) },
    },
    vertexShader: /* glsl */ `
      attribute float aSeed; attribute float aWarm;
      uniform float uScroll, uVel, uSize, uTime, uSpan;
      varying float vAlpha, vWarm;
      void main() {
        vec3 p = position;
        // arus: debu terus mengalir ke arah kamera, lalu muncul lagi di ujung jauh (wrap)
        float t = uTime;
        p.z = 8.0 - mod(8.0 - (p.z + t * (0.35 + aSeed * 0.55)), uSpan);
        // berkelok seperti aliran air: medan sin/cos pelan, tiap butir beda fase
        p.x += sin(p.z * 0.35 + t * 0.45 + aSeed * 6.2831) * 0.55;
        p.y += cos(p.x * 0.42 + t * 0.32 + aSeed * 4.0) * 0.38;
        float ang = (uScroll * (0.18 + aSeed * 0.32) + t * 0.04) * (aSeed > 0.5 ? 1.0 : -1.0);
        p.xy = mat2(cos(ang), -sin(ang), sin(ang), cos(ang)) * p.xy;
        p.y += sin(uScroll * 2.1 + aSeed * 6.2831) * 0.35;
        float v = clamp(abs(uVel) * 18.0, 0.0, 1.0);
        p.z += uVel * 40.0 * (0.4 + aSeed); // tertarik searah gerak kamera
        vec4 mv = modelViewMatrix * vec4(p, 1.0);
        gl_Position = projectionMatrix * mv;
        gl_PointSize = uSize * (1.0 + v * (1.5 + aWarm * 2.0)) * (10.0 / -mv.z);
        vAlpha = (0.2 + v * 0.35) * smoothstep(34.0, 7.0, -mv.z) * smoothstep(0.4, 1.6, -mv.z);
        vWarm = aWarm;
      }`,
    fragmentShader: /* glsl */ `
      uniform vec3 uCream, uWarm;
      varying float vAlpha, vWarm;
      void main() {
        float d = length(gl_PointCoord - 0.5);
        float a = smoothstep(0.5, 0.0, d);
        gl_FragColor = vec4(mix(uCream, uWarm, vWarm), a * vAlpha * (0.8 + vWarm * 0.6));
      }`,
  });
  const pts = new THREE.Points(geo, mat);
  pts.frustumCulled = false;
  scene.add(pts);
  return { mat, vel: 0 };
})();

// ---------- scroll -> kamera ----------
let target = 0, current = 0, dirty = true;
const bar = document.getElementById('progress-bar');
const navLinks = [...document.querySelectorAll('.top nav a')];
function readScroll() {
  const mid = scrollY + innerHeight / 2;
  let p = 0;
  for (let i = 0; i < chapters.length; i++) {
    const top = chapters[i].offsetTop, h = chapters[i].offsetHeight;
    if (mid >= top) p = i + Math.min(1, (mid - top) / h);
  }
  target = Math.max(0, Math.min(chapters.length - 1, p - 0.5));
  const max = document.documentElement.scrollHeight - innerHeight;
  bar.style.width = `${max > 0 ? (scrollY / max) * 100 : 0}%`;
  const on = chapters[Math.round(target)]?.id;
  navLinks.forEach((a) => a.classList.toggle('is-on', a.getAttribute('href') === `#${on}`));
  dirty = true;
}
addEventListener('scroll', readScroll, { passive: true });

function placeCamera(p) {
  const i = Math.floor(p), f = p - i;
  const a = worlds[i], b = worlds[Math.min(i + 1, worlds.length - 1)];
  const e = f * f * (3 - 2 * f);
  const wx = THREE.MathUtils.lerp(a.position.x, b.position.x, e);
  const z = THREE.MathUtils.lerp(a.position.z, b.position.z, e);
  camera.position.set(wx * 0.35 + par.x * 0.35, 0.5 + Math.sin(e * Math.PI) * 0.5 - par.y * 0.2, z + (mobile ? 7.5 : 6.4));
  camera.lookAt(wx * 0.6, mobile ? 0.7 : 0, z);
}

// parallax mouse: kamera bergeser sedikit, panggung & foto terasa berlapis
const par = { x: 0, y: 0, tx: 0, ty: 0 };
if (!still && matchMedia('(pointer: fine)').matches) {
  addEventListener('pointermove', (e) => { par.tx = e.clientX / innerWidth - 0.5; par.ty = e.clientY / innerHeight - 0.5; }, { passive: true });
}

// ---------- render: hanya saat kamera bergerak ----------
function tick() {
  const settled = Math.abs(target - current) < 0.0005;
  const prev = current;
  if (!settled) { current = still ? target : current + (target - current) * 0.1; dirty = true; }
  dust.vel += ((current - prev) - dust.vel) * 0.15; // kecepatan scroll yang dihaluskan
  if (Math.abs(dust.vel) > 0.00005) dirty = true; // biarkan debu melambat sampai tenang
  if (!still) { dust.mat.uniforms.uTime.value = performance.now() / 1000; dirty = true; } // arus jalan terus (rAF otomatis berhenti saat tab tersembunyi)
  if (Math.abs(par.tx - par.x) + Math.abs(par.ty - par.y) > 0.0005) { par.x += (par.tx - par.x) * 0.08; par.y += (par.ty - par.y) * 0.08; dirty = true; }
  // konser hanya digerakkan saat bab Events dekat kamera
  if (!still && Math.abs(current - 1) < 1.1) { animateCrowd(performance.now() / 1000); dirty = true; }
  if (dirty) {
    placeCamera(current);
    dust.mat.uniforms.uScroll.value = current;
    dust.mat.uniforms.uVel.value = still ? 0 : dust.vel;
    worlds.forEach((w, i) => { w.visible = Math.abs(i - current) < 0.7; }); // adegan berikut baru muncul saat kamera sudah setengah jalan, tidak bocor di belakang judul
    const person = worlds[0].userData.person; // billboard: foto selalu menghadap kamera (putar di sumbu Y saja)
    if (person) person.rotation.y = Math.atan2(camera.position.x - worlds[0].position.x, camera.position.z - worlds[0].position.z);
    // grafik tumbuh saat bab Konten di depan kamera
    const grow = THREE.MathUtils.clamp(1 - Math.abs(current - 2) * 1.4, 0, 1);
    worlds[2].userData.bars.forEach((b) => { const h = Math.max(0.02, b.userData.h * grow); b.scale.y = h; b.position.y = -0.85 + h / 2; });
    // cue light: Standby redup, Go menyala saat tiba di Kontak
    const go = THREE.MathUtils.clamp((current - 4.2) / 0.8, 0, 1);
    const cue = worlds[5].userData;
    cue.go.material.color.lerpColors(cue.OFF, cue.GO, go);
    cue.goLight.intensity = go * 3;
    cue.standby.material.color.lerpColors(cue.STBY, cue.OFF, go);
    dirty = false;
  }
}

addEventListener('resize', readScroll);
readScroll();
current = target;
animateCrowd(0); // pose awal penonton (juga untuk reduced motion)
setTimeout(() => document.body.classList.add('ready'), 2500); // cadangan kalau foto gagal dimuat
return { tick, hero: worlds[0], state: () => current };
}

// ---------- panel masuk, video debu, foto ----------
function revealPanels() {
  const io = new IntersectionObserver((es) => es.forEach((e) => e.isIntersecting && e.target.classList.add('is-in')), { threshold: 0.2 });
  document.querySelectorAll('.panel').forEach((p) => io.observe(p));
}

const video = document.getElementById('bg-video');
if (!still && !mobile) {
  video.src = '/media/particles.mp4';
  video.addEventListener('error', () => video.remove(), { once: true });
} else video.remove();

const photo = new Image();
photo.alt = 'Portrait';
photo.onload = () => { const slot = document.getElementById('photo-slot'); slot.textContent = ''; slot.append(photo); };
photo.src = '/media/photo.png';
