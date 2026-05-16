import { Suspense, useEffect, useLayoutEffect, useMemo, useRef, useState } from "react";
import { useAchievements } from "../context/useAchievements";
import { Canvas, useFrame, useThree } from "@react-three/fiber";
import { Html, OrbitControls, Outlines, Stars, useTexture } from "@react-three/drei";
import { EffectComposer, Bloom } from "@react-three/postprocessing";
import * as THREE from "three";
import "./SolarSystemScene.css";

const PLANETS = [
  {
    id: "mercury",
    name: "Меркурий",
    type: "Планета земного типа",
    fact: "Ближайшая к Солнцу планета: суровые перепады температур и почти отсутствие атмосферы.",
    stats: [
      { label: "Масса", value: "~3,3×10²³ кг (≈0,055 массы Земли)" },
      { label: "Диаметр", value: "~4 879 км" },
      { label: "Состав", value: "железное ядро, силикатная мантия и кора; поверхность усеяна кратерами" },
      { label: "Атмосфера", value: "экстремально разрежённая: следы He, Na, K и др." },
      { label: "Спутники", value: "нет" },
    ],
    size: 0.09,
    distance: 2.35,
    orbitalSpeed: 0.18,
    spinSpeed: 0.22,
    phase: 0.2,
    hasRings: false,
    color: "#9a9a9a",
    roughness: 0.82,
    metalness: 0.35,
    emissive: "#2a2a2a",
    emissiveIntensity: 0.05,
  },
  {
    id: "venus",
    name: "Венера",
    type: "Планета земного типа",
    fact: "Плотная облачная оболочка из серной кислоты; поверхность горячее, чем у Меркурия.",
    stats: [
      { label: "Масса", value: "~4,87×10²⁴ кг (≈0,815 массы Земли)" },
      { label: "Диаметр", value: "~12 104 км" },
      { label: "Состав", value: "металлическое ядро, силикатная мантия и кора; вулканический рельеф" },
      { label: "Атмосфера", value: "CO₂ ~96%, облака капель серной кислоты; давление ~90× земного" },
      { label: "Спутники", value: "нет" },
    ],
    size: 0.2,
    distance: 2.85,
    orbitalSpeed: 0.14,
    spinSpeed: 0.1,
    phase: 1.0,
    hasRings: false,
    color: "#d4c9a8",
    roughness: 0.55,
    metalness: 0.06,
    emissive: "#5a4a30",
    emissiveIntensity: 0.07,
  },
  {
    id: "earth",
    name: "Земля",
    type: "Планета земного типа",
    fact: "Единственная известная планета с жизнью и жидкой водой на поверхности.",
    stats: [
      { label: "Масса", value: "~5,97×10²⁴ кг (эталонная масса планеты)" },
      { label: "Диаметр", value: "~12 742 км" },
      { label: "Состав", value: "железо-никелевое ядро, силикатная мантия, гранитная кора; ~71% поверхности — вода" },
      { label: "Атмосфера", value: "N₂ ~78%, O₂ ~21%, следы CO₂, водяной пар" },
      { label: "Спутники", value: "1 — Луна" },
    ],
    size: 0.24,
    distance: 3.45,
    orbitalSpeed: 0.11,
    spinSpeed: 0.48,
    phase: 2.1,
    hasRings: false,
    color: "#1a6b9c",
    roughness: 0.68,
    metalness: 0.04,
    emissive: "#082238",
    emissiveIntensity: 0.18,
  },
  {
    id: "mars",
    name: "Марс",
    type: "Планета земного типа",
    fact: "Имеет два спутника — Фобос и Деймос; на поверхности — крупнейший вулкан Солнечной системы.",
    stats: [
      { label: "Масса", value: "~6,39×10²³ кг (≈0,107 массы Земли)" },
      { label: "Диаметр", value: "~6 779 км" },
      { label: "Состав", value: "железное ядро, силикатная мантия; оксидированная «ржавая» поверхность" },
      { label: "Атмосфера", value: "CO₂ ~95%, N₂ и Ar; очень разрежённая" },
      { label: "Спутники", value: "2 — Фобос и Деймос" },
    ],
    size: 0.17,
    distance: 4.15,
    orbitalSpeed: 0.09,
    spinSpeed: 0.42,
    phase: 3.3,
    hasRings: false,
    color: "#b8522f",
    roughness: 0.9,
    metalness: 0.02,
    emissive: "#3d1508",
    emissiveIntensity: 0.06,
  },
  {
    id: "jupiter",
    name: "Юпитер",
    type: "Газовый гигант",
    fact: "Крупнейшая планета Солнечной системы; у неё десятки спутников, включая Европу с подповерхностным океаном.",
    stats: [
      { label: "Масса", value: "~1,90×10²⁷ кг (≈318 масс Земли)" },
      { label: "Диаметр", value: "~139 820 км (экватор)" },
      { label: "Состав", value: "в основном водород и гелий; возможно каменисто-ледяное ядро" },
      { label: "Атмосфера", value: "H₂, He; полосы облаков, мощные штормы (в т.ч. Большое красное пятно)" },
      { label: "Спутники", value: "более 90; среди них Европа, Ганимед, Ио, Каллисто" },
    ],
    size: 0.95,
    distance: 5.75,
    orbitalSpeed: 0.052,
    spinSpeed: 0.95,
    phase: 0.8,
    hasRings: false,
    color: "#c4a574",
    roughness: 0.42,
    metalness: 0.14,
    emissive: "#4a3018",
    emissiveIntensity: 0.1,
  },
  {
    id: "saturn",
    name: "Сатурн",
    type: "Газовый гигант",
    fact: "Знаменит яркой системой колец из льда и пыли; меньше плотность, чем у воды.",
    stats: [
      { label: "Масса", value: "~5,68×10²⁶ кг (≈95 масс Земли)" },
      { label: "Диаметр", value: "~116 460 км (экватор)" },
      { label: "Состав", value: "газовая оболочка H/He; ядро из льда и камня; средняя плотность ниже воды" },
      { label: "Атмосфера", value: "H₂, He; полосы и бури" },
      { label: "Кольца", value: "частицы водяного льда и пыли, десятки тысяч километров в ширину" },
      { label: "Спутники", value: "более 140; крупнейший — Титан" },
    ],
    size: 0.76,
    distance: 8.95,
    orbitalSpeed: 0.042,
    spinSpeed: 0.78,
    phase: 4.2,
    hasRings: true,
    color: "#d4bc8c",
    roughness: 0.58,
    metalness: 0.08,
    emissive: "#4a3d22",
    emissiveIntensity: 0.08,
  },
  {
    id: "uranus",
    name: "Уран",
    type: "Ледяной гигант",
    fact: "Ось вращения почти лежит в плоскости орбиты; атмосфера с метаном даёт бирюзовый оттенок.",
    stats: [
      { label: "Масса", value: "~8,68×10²⁵ кг (≈14,5 масс Земли)" },
      { label: "Диаметр", value: "~50 724 км" },
      { label: "Состав", value: "ледяное ядро (вода, аммиак, метан) под массивной газовой оболочкой" },
      { label: "Атмосфера", value: "H₂, He, метан (CH₄) — поглощает красный свет, отсюда голубизна" },
      { label: "Спутники", value: "27; крупнейшие — Титания, Оберон, Умбриэль" },
    ],
    size: 0.44,
    distance: 11.35,
    orbitalSpeed: 0.03,
    spinSpeed: 0.52,
    phase: 5.0,
    hasRings: false,
    color: "#7cb8c4",
    roughness: 0.48,
    metalness: 0.12,
    emissive: "#1a3540",
    emissiveIntensity: 0.09,
  },
  {
    id: "neptune",
    name: "Нептун",
    type: "Ледяной гигант",
    fact: "Самая дальняя из классических планет; известны сильнейшие ветры и тёмные бури в атмосфере.",
    stats: [
      { label: "Масса", value: "~1,02×10²⁶ кг (≈17,1 массы Земли)" },
      { label: "Диаметр", value: "~49 244 км" },
      { label: "Состав", value: "лёд и камень в глубине; снаружи — плотная газовая оболочка" },
      { label: "Атмосфера", value: "H₂, He, метан; ветры до ~2100 км/ч — самые сильные среди планет" },
      { label: "Спутники", value: "14; крупнейший — Тритон" },
    ],
    size: 0.42,
    distance: 13.75,
    orbitalSpeed: 0.024,
    spinSpeed: 0.48,
    phase: 2.7,
    hasRings: false,
    color: "#3a6ea5",
    roughness: 0.5,
    metalness: 0.1,
    emissive: "#0a1830",
    emissiveIntensity: 0.1,
  },
];

/**
 * Текстура из набора 2K для Урана — почти ровный градиент; на сфере выглядит как сплошной цвет.
 * Генерируем экваториальную карту с полосами (стилизация метановой дымки) и шумом.
 */
function createUranusAtmosphereTexture() {
  const w = 2048;
  const h = 1024;
  const canvas = document.createElement("canvas");
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext("2d");
  if (!ctx) {
    return new THREE.CanvasTexture(canvas);
  }

  const grad = ctx.createLinearGradient(0, 0, 0, h);
  grad.addColorStop(0, "#c8eef6");
  grad.addColorStop(0.2, "#8fd0e0");
  grad.addColorStop(0.45, "#62b0c8");
  grad.addColorStop(0.55, "#4e9eb8");
  grad.addColorStop(0.78, "#458898");
  grad.addColorStop(1, "#3a7488");
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, w, h);

  const img = ctx.getImageData(0, 0, w, h);
  const d = img.data;
  let seed = 12345;
  const rnd = () => {
    seed = (seed * 16807) % 2147483647;
    return seed / 2147483647;
  };

  for (let y = 0; y < h; y++) {
    const lat = y / (h - 1);
    const bands =
      Math.sin(lat * Math.PI * 26) * 14 +
      Math.sin(lat * Math.PI * 9 + 0.7) * 9 +
      Math.sin(lat * Math.PI * 3.5) * 5;
    for (let x = 0; x < w; x++) {
      const i = (y * w + x) * 4;
      const n = (rnd() - 0.5) * 16;
      d[i] = Math.max(0, Math.min(255, d[i] + bands * 0.35 + n));
      d[i + 1] = Math.max(0, Math.min(255, d[i + 1] + bands * 0.42 + n * 0.95));
      d[i + 2] = Math.max(0, Math.min(255, d[i + 2] + bands * 0.48 + n));
    }
  }
  ctx.putImageData(img, 0, 0);

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.ClampToEdgeWrapping;
  tex.needsUpdate = true;
  return tex;
}

/** Несколько сфер звёзд с разным радиусом, мерцанием (twinkleSpeed) и лёгким дрейфом для глубины */
function RotatingStarLayer({
  radius,
  depth,
  count,
  factor,
  saturation,
  fade,
  twinkleSpeed,
  driftY,
}) {
  const groupRef = useRef(null);
  useFrame((_, delta) => {
    if (groupRef.current && driftY) {
      groupRef.current.rotation.y += delta * driftY;
    }
  });
  return (
    <group ref={groupRef}>
      <Stars
        radius={radius}
        depth={depth}
        count={count}
        factor={factor}
        saturation={saturation}
        fade={fade}
        speed={twinkleSpeed}
      />
    </group>
  );
}

function StarfieldBackdrop() {
  return (
    <>
      <RotatingStarLayer
        radius={260}
        depth={110}
        count={15000}
        factor={2.4}
        saturation={0.13}
        fade
        twinkleSpeed={0.32}
        driftY={0.011}
      />
      <RotatingStarLayer
        radius={175}
        depth={78}
        count={9500}
        factor={3.6}
        saturation={0.19}
        fade
        twinkleSpeed={0.48}
        driftY={-0.016}
      />
      <RotatingStarLayer
        radius={108}
        depth={48}
        count={6000}
        factor={5.2}
        saturation={0.24}
        fade
        twinkleSpeed={0.68}
        driftY={0.007}
      />
    </>
  );
}

function OrbitTorus({ radius }) {
  const tube = 0.028;
  const geometry = useMemo(
    () => new THREE.TorusGeometry(radius, tube, 12, 128),
    [radius]
  );

  return (
    <mesh geometry={geometry} rotation={[Math.PI / 2, 0, 0]} renderOrder={-2}>
      <meshStandardMaterial
        color="#a8b8d0"
        emissive="#446688"
        emissiveIntensity={0.08}
        metalness={0.2}
        roughness={0.45}
        transparent
        opacity={0.42}
        side={THREE.DoubleSide}
        depthWrite={false}
      />
    </mesh>
  );
}

function SunMaterialTextured() {
  const map = useTexture("/textures/planets/sun.jpg");
  useLayoutEffect(() => {
    map.colorSpace = THREE.SRGBColorSpace;
    map.anisotropy = 8;
  }, [map]);
  return (
    <meshStandardMaterial
      map={map}
      color="#ffffff"
      emissive="#ffaa22"
      emissiveIntensity={2.4}
      emissiveMap={map}
      roughness={0.38}
      metalness={0}
      toneMapped
    />
  );
}

function Sun() {
  return (
    <mesh castShadow={false} receiveShadow={false}>
      <sphereGeometry args={[0.72, 64, 64]} />
      <Suspense
        fallback={
          <meshStandardMaterial
            color="#ffdd88"
            emissive="#ffaa22"
            emissiveIntensity={3.2}
            roughness={0.35}
            metalness={0}
          />
        }
      >
        <SunMaterialTextured />
      </Suspense>
    </mesh>
  );
}

/** Несколько колец + щель Кассини; без UV-текстуры, чтобы кольца стабильно читались в сцене */
const SATURN_RING_LAYERS = [
  {
    inner: 1.22,
    outer: 1.38,
    color: "#5c5044",
    opacity: 0.52,
    emissive: "#1a1510",
    emissiveIntensity: 0.04,
    roughness: 0.72,
    metalness: 0.12,
  },
  {
    inner: 1.4,
    outer: 1.66,
    color: "#e6d8c4",
    opacity: 0.94,
    emissive: "#5a4a38",
    emissiveIntensity: 0.1,
    roughness: 0.48,
    metalness: 0.22,
  },
  {
    inner: 1.675,
    outer: 1.76,
    color: "#0c0a08",
    opacity: 0.65,
    emissive: "#000000",
    emissiveIntensity: 0,
    roughness: 0.9,
    metalness: 0.05,
  },
  {
    inner: 1.78,
    outer: 2.12,
    color: "#c4a888",
    opacity: 0.78,
    emissive: "#3a3024",
    emissiveIntensity: 0.07,
    roughness: 0.58,
    metalness: 0.18,
  },
];

function SaturnRings({ planetSize }) {
  return (
    <>
      {SATURN_RING_LAYERS.map((layer, i) => (
        <mesh key={i} rotation={[Math.PI / 2, 0, 0]} receiveShadow castShadow={false}>
          <ringGeometry args={[planetSize * layer.inner, planetSize * layer.outer, 128]} />
          <meshStandardMaterial
            color={layer.color}
            emissive={layer.emissive}
            emissiveIntensity={layer.emissiveIntensity}
            roughness={layer.roughness}
            metalness={layer.metalness}
            side={THREE.DoubleSide}
            transparent
            opacity={layer.opacity}
            depthWrite={false}
          />
        </mesh>
      ))}
    </>
  );
}

function UranusSurfaceMaterial({ data }) {
  const map = useMemo(() => createUranusAtmosphereTexture(), []);
  useLayoutEffect(() => {
    map.anisotropy = 8;
    return () => map.dispose();
  }, [map]);

  return (
    <meshStandardMaterial
      map={map}
      color="#ffffff"
      roughness={data.roughness}
      metalness={data.metalness}
      emissive={data.emissive}
      emissiveIntensity={data.emissiveIntensity * 0.32}
      envMapIntensity={0.42}
    />
  );
}

function PlanetSurfaceTextured({ data }) {
  if (data.id === "uranus") {
    return <UranusSurfaceMaterial data={data} />;
  }

  const url = `/textures/planets/${data.id}.jpg`;
  const map = useTexture(url);
  useLayoutEffect(() => {
    map.colorSpace = THREE.SRGBColorSpace;
    map.anisotropy = 8;
  }, [map]);

  return (
    <meshStandardMaterial
      map={map}
      color="#ffffff"
      roughness={data.roughness}
      metalness={data.metalness}
      emissive={data.emissive}
      emissiveIntensity={data.emissiveIntensity * 0.32}
      envMapIntensity={0.42}
    />
  );
}

function PlanetBody({
  data,
  meshRef,
  isSelected,
  onClick,
  onPointerOver,
  onPointerOut,
}) {
  return (
    <mesh
      ref={meshRef}
      castShadow
      receiveShadow
      onClick={onClick}
      onPointerOver={onPointerOver}
      onPointerOut={onPointerOut}
    >
      <sphereGeometry args={[data.size, 48, 48]} />
      <Suspense
        fallback={
          <meshStandardMaterial
            color={data.color}
            roughness={data.roughness}
            metalness={data.metalness}
            emissive={data.emissive}
            emissiveIntensity={data.emissiveIntensity}
            envMapIntensity={0.35}
          />
        }
      >
        <PlanetSurfaceTextured data={data} />
      </Suspense>
      {isSelected && (
        <Outlines thickness={0.035} color="#c6aaff" opacity={1} transparent toneMapped={false} />
      )}
    </mesh>
  );
}

function Planet({
  data,
  orbitTime,
  isPaused,
  selectedPlanet,
  setSelectedPlanet,
}) {
  const groupRef = useRef(null);
  const meshRef = useRef(null);
  const spinGroupRef = useRef(null);
  const spinRef = useRef(0);

  const isSelected = selectedPlanet === data.id;
  const isSaturn = data.id === "saturn";

  useFrame((_, delta) => {
    const angle = orbitTime.current * data.orbitalSpeed + data.phase;
    const x = Math.cos(angle) * data.distance;
    const z = Math.sin(angle) * data.distance;
    if (groupRef.current) {
      groupRef.current.position.set(x, 0, z);
    }
    if (isPaused) return;
    spinRef.current += delta * data.spinSpeed;
    if (isSaturn && spinGroupRef.current) {
      spinGroupRef.current.rotation.y = spinRef.current;
    } else if (!isSaturn && meshRef.current) {
      meshRef.current.rotation.y = spinRef.current;
    }
  });

  const handlePlanetClick = (e) => {
    e.stopPropagation();
    setSelectedPlanet(data.id);
  };

  const body = (
    <PlanetBody
      data={data}
      meshRef={meshRef}
      isSelected={isSelected}
      onClick={handlePlanetClick}
      onPointerOver={() => {
        document.body.style.cursor = "pointer";
      }}
      onPointerOut={() => {
        document.body.style.cursor = "auto";
      }}
    />
  );

  return (
    <group ref={groupRef}>
      {isSaturn ? (
        <group ref={spinGroupRef}>
          {body}
          {data.hasRings ? <SaturnRings planetSize={data.size} /> : null}
        </group>
      ) : (
        body
      )}

      {/* Подписи ниже карточки: не показываем при открытой панели; z-index ниже панели */}
      {!selectedPlanet && (
        <Html
          position={[0, data.size + 0.42, 0]}
          center
          distanceFactor={14}
          style={{ pointerEvents: "none" }}
          zIndexRange={[6, 0]}
        >
          <div className="solar-scene-tag">
            <span className="solar-scene-tag__name">{data.name}</span>
          </div>
        </Html>
      )}
    </group>
  );
}

function CameraFocus({ selectedPlanet, orbitTime }) {
  const { camera, controls } = useThree();
  const defaultPos = useRef(new THREE.Vector3(0, 10, 18));
  const defaultTarget = useRef(new THREE.Vector3(0, 0, 0));

  useFrame(() => {
    if (!controls) return;

    let targetCam;
    let targetLook;

    if (selectedPlanet) {
      const p = PLANETS.find((x) => x.id === selectedPlanet);
      if (!p) return;
      const angle = orbitTime.current * p.orbitalSpeed + p.phase;
      const px = Math.cos(angle) * p.distance;
      const pz = Math.sin(angle) * p.distance;
      targetLook = new THREE.Vector3(px, 0, pz);
      const bump = new THREE.Vector3(0.85, 0.55, 0.9).normalize();
      const dist = Math.max(5.2, Math.min(16, p.distance * 0.55 + p.size * 4.5 + 2.8));
      targetCam = targetLook.clone().add(bump.multiplyScalar(dist));
    } else {
      targetCam = defaultPos.current;
      targetLook = defaultTarget.current;
    }

    camera.position.lerp(targetCam, 0.055);
    controls.target.lerp(targetLook, 0.07);
    controls.update();
  });

  return null;
}

function PostFX() {
  return (
    <EffectComposer enableNormalPass={false} multisampling={4}>
      <Bloom luminanceThreshold={0.12} mipmapBlur intensity={1.35} luminanceSmoothing={0.35} />
    </EffectComposer>
  );
}

function SceneContent({ selectedPlanet, setSelectedPlanet }) {
  const orbitTime = useRef(0);
  const isPaused = selectedPlanet !== null;

  useFrame((_, delta) => {
    if (!isPaused) {
      orbitTime.current += delta;
    }
  }, -1000);

  return (
    <>
      <color attach="background" args={["#03040a"]} />
      <fog attach="fog" args={["#03040a", 36, 150]} />

      <ambientLight intensity={0.18} />
      <pointLight position={[0, 0, 0]} intensity={4.8} color="#fff4dd" distance={240} decay={2} />
      <directionalLight
        castShadow
        position={[14, 22, 10]}
        intensity={0.55}
        color="#ffe8cc"
        shadow-mapSize={[2048, 2048]}
        shadow-camera-far={70}
        shadow-camera-left={-22}
        shadow-camera-right={22}
        shadow-camera-top={22}
        shadow-camera-bottom={-22}
        shadow-bias={-0.00012}
      />
      <hemisphereLight args={["#2a3a55", "#06060a", 0.42]} />

      <StarfieldBackdrop />

      <OrbitControls
        enableDamping
        dampingFactor={0.05}
        enableZoom
        minDistance={0.95}
        maxDistance={82}
        makeDefault
      />

      <CameraFocus selectedPlanet={selectedPlanet} orbitTime={orbitTime} />

      <Sun />

      {PLANETS.map((p) => (
        <OrbitTorus key={`orbit-${p.id}`} radius={p.distance} />
      ))}

      {PLANETS.map((p) => (
        <Planet
          key={p.id}
          data={p}
          orbitTime={orbitTime}
          isPaused={isPaused}
          selectedPlanet={selectedPlanet}
          setSelectedPlanet={setSelectedPlanet}
        />
      ))}

      <PostFX />
    </>
  );
}

function InfoPanel({ planetId, onClose }) {
  const data = PLANETS.find((p) => p.id === planetId);
  if (!data) return null;

  return (
    <aside className="solar-scene-panel" role="region" aria-label={`Информация: ${data.name}`}>
      <div className="solar-scene-panel__glow" aria-hidden="true" />
      <div className="solar-scene-panel__inner">
        <div className="solar-scene-panel__head">
          <h3 className="solar-scene-panel__title">{data.name}</h3>
          <button type="button" className="solar-scene-panel__close" onClick={onClose} aria-label="Закрыть">
            ×
          </button>
        </div>
        <p className="solar-scene-panel__type">{data.type}</p>
        <p className="solar-scene-panel__fact">{data.fact}</p>
        <ul className="solar-scene-panel__stats">
          {data.stats.map((row) => (
            <li className="solar-scene-panel__stat" key={row.label}>
              <span className="solar-scene-panel__stat-label">{row.label}</span>
              <span className="solar-scene-panel__stat-value">{row.value}</span>
            </li>
          ))}
        </ul>
        <button type="button" className="solar-scene-panel__cta" onClick={onClose}>
          Продолжить полёт
        </button>
      </div>
    </aside>
  );
}

function SolarSystemScene() {
  const [selectedPlanet, setSelectedPlanet] = useState(null);
  const { unlockAchievement } = useAchievements();

  useEffect(() => {
    unlockAchievement("view_solar_system");
  }, [unlockAchievement]);

  return (
    <div className="solar-scene-root">
      <Canvas
        shadows
        camera={{ position: [0, 10, 18], fov: 45, near: 0.1, far: 520 }}
        gl={{ antialias: true, alpha: false, powerPreference: "high-performance" }}
        onPointerMissed={() => setSelectedPlanet(null)}
      >
        <SceneContent selectedPlanet={selectedPlanet} setSelectedPlanet={setSelectedPlanet} />
      </Canvas>
      {selectedPlanet && <InfoPanel planetId={selectedPlanet} onClose={() => setSelectedPlanet(null)} />}
    </div>
  );
}

export default SolarSystemScene;
