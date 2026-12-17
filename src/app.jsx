/** @jsxRuntime automatic */
// R3F: <Canvas> memegang renderer & kamera; adegan bab (main.js) dipasang sekali, lalu hero diberi
// lantai pantul, kabut panggung, dan pendar lampu (bloom) ala panggung sinematik.
import { useEffect, useMemo, useRef, useState } from 'react';
import { createRoot } from 'react-dom/client';
import * as THREE from 'three';
import { Canvas, createPortal, useFrame, useThree } from '@react-three/fiber';
import { MeshReflectorMaterial } from '@react-three/drei';
import { Bloom, EffectComposer, ToneMapping, Vignette } from '@react-three/postprocessing';
import { ToneMappingMode } from 'postprocessing';
import { setup, mobile, still } from './main.js';

function Chapters({ onHero }) {
  const three = useThree();
  const api = useRef(null);
  useEffect(() => {
    api.current = setup(three);
    onHero(api.current.hero);
  }, []);
  useFrame(() => api.current?.tick());
  return null;
}

// kabut panggung (noise di GPU), menipis di semua tepi supaya tidak ada garis potong
const quadVert = /* glsl */ `varying vec2 vUv; void main(){ vUv = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position,1.0); }`;
const smokeFrag = /* glsl */ `
  uniform float uTime; uniform vec3 uTint;
  varying vec2 vUv;
  float h(vec2 p){ return fract(sin(dot(p, vec2(127.1,311.7))) * 43758.5453); }
  float n(vec2 p){ vec2 i=floor(p), f=fract(p); f=f*f*(3.0-2.0*f);
    return mix(mix(h(i),h(i+vec2(1,0)),f.x), mix(h(i+vec2(0,1)),h(i+vec2(1,1)),f.x), f.y); }
  float fbm(vec2 p){ float v=0.0, a=0.5; for(int k=0;k<5;k++){ v+=a*n(p); p*=2.03; a*=0.5; } return v; }
  void main(){
    vec2 uv = vUv; float t = uTime * 0.06;
    float d = smoothstep(0.4, 0.95, fbm(uv * vec2(3.0, 2.0) + vec2(t, -t * 0.5)));
    float band = smoothstep(0.0, 0.18, uv.y) * smoothstep(0.85, 0.2, uv.y);   // tebal dekat lantai, tanpa tepi keras
    float edge = smoothstep(0.0, 0.25, uv.x) * smoothstep(1.0, 0.75, uv.x);
    float glow = smoothstep(0.7, 0.0, distance(uv, vec2(0.5, 0.5)));
    gl_FragColor = vec4(uTint * (0.5 + glow), d * band * edge * (0.3 + glow * 0.7) * 0.4);
  }`;

function Smoke() {
  const uniforms = useMemo(() => ({ uTime: { value: 0 }, uTint: { value: new THREE.Color(0xffd2a8) } }), []);
  const mat = useRef(null);
  useFrame(({ clock }) => { if (!still && mat.current) mat.current.uniforms.uTime.value = clock.elapsedTime; });
  return (
    <mesh position={[0, 0.3, -2.4]} renderOrder={-1}>
      <planeGeometry args={[13, 6]} />
      <shaderMaterial ref={mat} vertexShader={quadVert} fragmentShader={smokeFrag} uniforms={uniforms}
        transparent depthWrite={false} blending={THREE.AdditiveBlending} fog={false} />
    </mesh>
  );
}

// kabut video asli (Google Flow, Omni): hitam = transparan, jadi bisa ditumpuk di depan & belakang panggung
const fogFrag = /* glsl */ `
  uniform sampler2D uMap; uniform float uOpacity, uRise; uniform vec2 uBand; uniform vec3 uTint; varying vec2 vUv;
  void main(){
    vec2 st = uRise > 0.5 ? vec2(vUv.y, 1.0 - vUv.x) : vUv; // uRise: asap bergerak ke atas
    float l = max(dot(texture2D(uMap, st).rgb, vec3(0.299, 0.587, 0.114)) - 0.07, 0.0) / 0.93; // buang abu latar video
    float m = smoothstep(0.0, 0.2, vUv.x) * smoothstep(1.0, 0.8, vUv.x) * smoothstep(0.0, uBand.x, vUv.y) * smoothstep(1.0, uBand.y, vUv.y);
    gl_FragColor = vec4(uTint * l, l * m * uOpacity);
  }`;

function FogLayer({ texture, position, size, opacity, band, rise = false }) {
  const mat = useRef(null);
  const uniforms = useMemo(() => ({ uMap: { value: null }, uOpacity: { value: 0 }, uBand: { value: new THREE.Vector2() }, uRise: { value: 0 }, uTint: { value: new THREE.Color(0xffe2c4) } }), []);
  useEffect(() => {
    const u = mat.current.uniforms; // uniforms milik material (disalin saat dibuat)
    u.uMap.value = texture; u.uOpacity.value = opacity; u.uRise.value = rise ? 1 : 0; u.uBand.value.set(band[0], band[1]);
  }, [texture]);
  return (
    <mesh position={position} renderOrder={-1}>
      <planeGeometry args={size} />
      <shaderMaterial ref={mat} vertexShader={quadVert} fragmentShader={fogFrag} uniforms={uniforms}
        transparent depthWrite={false} blending={THREE.AdditiveBlending} fog={false} toneMapped={false} />
    </mesh>
  );
}

function Fog() {
  const [tex, setTex] = useState(null);
  const [failed, setFailed] = useState(false);
  useEffect(() => {
    const v = Object.assign(document.createElement('video'), { src: '/media/fog.mp4', muted: true, loop: true, playsInline: true, crossOrigin: 'anonymous' });
    v.addEventListener('loadeddata', () => {
      const t = new THREE.VideoTexture(v);
      t.colorSpace = THREE.SRGBColorSpace;
      setTex(t);
      if (!still) v.play().catch(() => {});
    }, { once: true });
    v.addEventListener('error', () => setFailed(true), { once: true });
    v.load();
    return () => v.pause();
  }, []);
  if (failed) return <Smoke />; // video tidak ada: kabut noise
  if (!tex) return null;
  return (
    <>
      {/* asap tipis naik dari bawah panggung: depan & belakang, memudar sebelum setinggi dada */}
      <FogLayer texture={tex} rise position={[0, -0.25, 2.15]} size={[3.6, 2.2]} opacity={0.3} band={[0.12, 0.25]} />
      <FogLayer texture={tex} rise position={[0, -0.1, -1.4]} size={[4, 2.6]} opacity={0.22} band={[0.1, 0.3]} />
    </>
  );
}

function HeroFX({ hero }) {
  return createPortal(
    <>
      {/* lantai panggung hitam mengkilap: memantulkan foto, lampu sorot dan mic */}
      <mesh rotation-x={-Math.PI / 2} position={[0, -0.988, 0]}>
        <circleGeometry args={[1.9, 96]} />
        <MeshReflectorMaterial resolution={mobile ? 512 : 1024} blur={[60, 20]} mixBlur={0.6} mixStrength={9}
          mirror={0.9} roughness={0.25} metalness={0.6} depthScale={0.6} minDepthThreshold={0.4}
          maxDepthThreshold={1.2} color="#0b0a09" />
      </mesh>
      <Fog />
    </>,
    hero,
  );
}

function App() {
  const [hero, setHero] = useState(null);
  return (
    <Canvas
      dpr={[1, mobile ? 1.5 : 2]}
      camera={{ fov: mobile ? 55 : 40, near: 0.1, far: 200 }}
      gl={{ antialias: !mobile, alpha: true, powerPreference: 'high-performance' }}
      fallback={null}
    >
      <Chapters onHero={setHero} />
      {hero && <HeroFX hero={hero} />}
      <EffectComposer multisampling={mobile ? 0 : 4}>
        <Bloom mipmapBlur luminanceThreshold={0.78} luminanceSmoothing={0.2} intensity={mobile ? 0.6 : 0.85} />
        <Vignette offset={0.25} darkness={0.7} />
        <ToneMapping mode={ToneMappingMode.ACES_FILMIC} />
      </EffectComposer>
    </Canvas>
  );
}

createRoot(document.getElementById('scene')).render(<App />);
