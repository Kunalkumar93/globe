"use client";

import React, { useRef, useState, useEffect, useMemo, Suspense } from "react";
import { Canvas, useFrame, useThree } from "@react-three/fiber";
import { OrbitControls, Stars, useTexture } from "@react-three/drei";
import type { OrbitControls as OrbitControlsImpl } from "three-stdlib";
import * as THREE from "three";
import {
  type GeoFeature,
  type GeoFeatureCollection,
  computeFeatureBBox,
  findCountryAtPoint,
  vector3ToLatLon,
  latLonToVector3,
  buildBordersGeometry,
  buildFeatureBorderGeometry,
} from "@/lib/geo-utils";
import { getCountryByCode } from "@/lib/country-registry";
import type { CountryRecord } from "@/types/country";
import { useExploreStore } from "@/lib/explore-store";
import { DATA_LAYERS, renderChoroplethCanvas } from "@/lib/data-layers";

const GLOBE_RADIUS = 2.0;

// Scratch vectors for projecting the selected country badge without per-frame allocations
const _badgeProjVec = new THREE.Vector3();
const _badgeNormal = new THREE.Vector3();
const _badgeToCamera = new THREE.Vector3();

// Preload high-res globe textures for immediate rendering without white flash
useTexture.preload("/textures/earth-blue-marble.jpg");
useTexture.preload("/textures/earth-topology.png");

// Atmosphere Rim Shader
const AtmosphereShader = {
  vertexShader: `
    varying vec3 vNormal;
    void main() {
      vNormal = normalize(normalMatrix * normal);
      gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
    }
  `,
  fragmentShader: `
    varying vec3 vNormal;
    void main() {
      float intensity = pow(0.65 - dot(vNormal, vec3(0, 0, 1.0)), 2.2);
      gl_FragColor = vec4(0.33, 0.84, 0.91, 1.0) * intensity * 0.75;
    }
  `,
};

function GlobeLoadingFallback() {
  return (
    <group>
      <mesh>
        <sphereGeometry args={[GLOBE_RADIUS, 64, 64]} />
        <meshStandardMaterial color="#0A162B" roughness={0.75} metalness={0.1} />
      </mesh>
      <mesh>
        <sphereGeometry args={[GLOBE_RADIUS * 1.08, 64, 64]} />
        <shaderMaterial
          vertexShader={AtmosphereShader.vertexShader}
          fragmentShader={AtmosphereShader.fragmentShader}
          blending={THREE.AdditiveBlending}
          side={THREE.BackSide}
          transparent
        />
      </mesh>
    </group>
  );
}

interface EarthMeshProps {
  features: GeoFeature[];
  hoveredCode: string | null;
  selectedCode: string | null;
  onHoverCountry: (
    country: CountryRecord | null,
    screenPos: { x: number; y: number } | null
  ) => void;
  onSelectCountry: (code: string) => void;
  setIsInteracting: (interacting: boolean) => void;
}

function EarthMesh({
  features,
  hoveredCode,
  selectedCode,
  onHoverCountry,
  onSelectCountry,
  setIsInteracting,
}: EarthMeshProps) {
  const earthRef = useRef<THREE.Mesh>(null);
  const materialRef = useRef<THREE.MeshStandardMaterial>(null);

  // Load textures safely with Drei useTexture (suspense-enabled, guaranteed ready on mount)
  const [earthMap, bumpMap] = useTexture(
    ["/textures/earth-blue-marble.jpg", "/textures/earth-topology.png"],
    ([map]) => {
      map.colorSpace = THREE.SRGBColorSpace;
    }
  );

  // Active data layer from store
  const activeLayerId = useExploreStore((s) => s.activeLayerId);

  // Dynamic Choropleth Canvas Texture when layer is active
  const choroplethTexture = useMemo(() => {
    if (activeLayerId === "none" || features.length === 0) return null;
    const layer = DATA_LAYERS[activeLayerId];
    if (!layer) return null;
    const canvas = renderChoroplethCanvas(layer, features, 2048, 1024);
    const tex = new THREE.CanvasTexture(canvas);
    tex.colorSpace = THREE.SRGBColorSpace;
    tex.needsUpdate = true;
    return tex;
  }, [activeLayerId, features]);

  // Force material recompile whenever toggling between choropleth canvas and marble map
  useEffect(() => {
    if (materialRef.current) {
      materialRef.current.needsUpdate = true;
    }
  }, [choroplethTexture, activeLayerId]);

  // Borders geometry
  const bordersGeo = useMemo(() => {
    if (features.length === 0) return null;
    return buildBordersGeometry(features, GLOBE_RADIUS + 0.003);
  }, [features]);

  // Highlighted feature border (hover)
  const hoveredGeo = useMemo(() => {
    if (!hoveredCode || hoveredCode === selectedCode || features.length === 0) return null;
    const feat = features.find((f) => f.code === hoveredCode);
    if (!feat) return null;
    return buildFeatureBorderGeometry(feat, GLOBE_RADIUS + 0.006);
  }, [hoveredCode, selectedCode, features]);

  // Selected feature border (active selection)
  const selectedGeo = useMemo(() => {
    if (!selectedCode || features.length === 0) return null;
    const feat = features.find((f) => f.code === selectedCode);
    if (!feat) return null;
    return buildFeatureBorderGeometry(feat, GLOBE_RADIUS + 0.008);
  }, [selectedCode, features]);

  // Pointer move handler
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const handlePointerMove = (e: any) => {
    e.stopPropagation();
    if (!e.point) return;

    const { lat, lon } = vector3ToLatLon(e.point, GLOBE_RADIUS);
    const hit = findCountryAtPoint(lat, lon, features);

    if (hit && hit.code) {
      const country = getCountryByCode(hit.code);
      onHoverCountry(country || null, { x: e.clientX, y: e.clientY });
    } else {
      onHoverCountry(null, null);
    }
  };

  const handlePointerOut = () => {
    onHoverCountry(null, null);
  };

  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const handleClick = (e: any) => {
    e.stopPropagation();
    if (!e.point) return;
    const { lat, lon } = vector3ToLatLon(e.point, GLOBE_RADIUS);
    const hit = findCountryAtPoint(lat, lon, features);
    if (hit && hit.code) {
      onSelectCountry(hit.code);
    }
  };

  return (
    <group>
      {/* Base Earth Sphere */}
      <mesh
        ref={earthRef}
        onPointerMove={handlePointerMove}
        onPointerOut={handlePointerOut}
        onPointerDown={() => setIsInteracting(true)}
        onPointerUp={() => setIsInteracting(false)}
        onClick={handleClick}
      >
        <sphereGeometry args={[GLOBE_RADIUS, 64, 64]} />
        <meshStandardMaterial
          ref={materialRef}
          map={choroplethTexture || earthMap}
          bumpMap={activeLayerId === "none" ? bumpMap : undefined}
          bumpScale={activeLayerId === "none" ? 0.04 : 0}
          roughness={activeLayerId === "none" ? 0.7 : 0.85}
          metalness={activeLayerId === "none" ? 0.1 : 0.05}
          color={0xffffff}
        />
      </mesh>

      {/* Country Borders LineSegments */}
      {bordersGeo && (
        <lineSegments geometry={bordersGeo}>
          <lineBasicMaterial
            color={activeLayerId === "none" ? new THREE.Color("#2BA8B8") : new THREE.Color("#55D6E8")}
            transparent
            opacity={activeLayerId === "none" ? 0.35 : 0.65}
            depthWrite={false}
          />
        </lineSegments>
      )}

      {/* Hovered Country Highlight */}
      {hoveredGeo && (
        <lineSegments geometry={hoveredGeo}>
          <lineBasicMaterial
            color={new THREE.Color("#55D6E8")}
            transparent
            opacity={0.8}
            depthWrite={false}
          />
        </lineSegments>
      )}

      {/* Selected Country Highlight */}
      {selectedGeo && (
        <lineSegments geometry={selectedGeo}>
          <lineBasicMaterial
            color={new THREE.Color("#55D6E8")}
            transparent
            opacity={1.0}
            depthWrite={false}
          />
        </lineSegments>
      )}

      {/* Atmosphere Rim Glow */}
      <mesh>
        <sphereGeometry args={[GLOBE_RADIUS * 1.08, 64, 64]} />
        <shaderMaterial
          vertexShader={AtmosphereShader.vertexShader}
          fragmentShader={AtmosphereShader.fragmentShader}
          blending={THREE.AdditiveBlending}
          side={THREE.BackSide}
          transparent
        />
      </mesh>
    </group>
  );
}

// Controls bridge with smooth camera flight
interface ControlsBridgeProps {
  controlsRef: React.MutableRefObject<OrbitControlsImpl | null>;
  autoRotate: boolean;
  isInteracting: boolean;
  setIsInteracting: (interacting: boolean) => void;
}

function ControlsBridge({
  controlsRef,
  autoRotate,
  isInteracting,
  setIsInteracting,
}: ControlsBridgeProps) {
  const { camera } = useThree();
  const cameraTarget = useExploreStore((s) => s.cameraTarget);
  const targetVecRef = useRef<THREE.Vector3 | null>(null);

  useEffect(() => {
    if (cameraTarget) {
      const zoomDist = cameraTarget.zoom || 4.2;
      const targetPos = latLonToVector3(cameraTarget.lat, cameraTarget.lon, zoomDist);
      targetVecRef.current = targetPos;
    }
  }, [cameraTarget]);

  useFrame(() => {
    if (controlsRef.current) {
      if (targetVecRef.current && !isInteracting) {
        camera.position.lerp(targetVecRef.current, 0.08);
        camera.lookAt(0, 0, 0);
        controlsRef.current.target.set(0, 0, 0);

        if (camera.position.distanceTo(targetVecRef.current) < 0.05) {
          targetVecRef.current = null;
        }
      }
      controlsRef.current.update();
    }
  });

  return (
    <OrbitControls
      ref={(inst) => {
        if (inst) controlsRef.current = inst;
      }}
      camera={camera}
      enableDamping
      dampingFactor={0.06}
      minDistance={2.4}
      maxDistance={7.5}
      autoRotate={autoRotate && !isInteracting && !cameraTarget}
      autoRotateSpeed={0.4}
      onStart={() => {
        setIsInteracting(true);
        targetVecRef.current = null;
      }}
      onEnd={() => setIsInteracting(false)}
    />
  );
}

interface SelectedBadgeSyncProps {
  position: THREE.Vector3 | null;
  badgeRef: React.RefObject<HTMLDivElement | null>;
}

/** Projects the selected country's 3D anchor onto the DOM badge without creating a nested React root. */
function updateBadgeElement(
  position: THREE.Vector3,
  camera: THREE.Camera,
  size: { width: number; height: number },
  el: HTMLDivElement
) {
  camera.updateMatrixWorld();
  _badgeProjVec.copy(position).project(camera);

  // Hide when the marker is on the far side of the globe or outside the camera depth range
  _badgeNormal.copy(position).normalize();
  _badgeToCamera.copy(camera.position).sub(position);
  const isFrontHemisphere = _badgeNormal.dot(_badgeToCamera) > 0;
  const isInDepthRange = _badgeProjVec.z >= -1 && _badgeProjVec.z <= 1;

  if (!isFrontHemisphere || !isInDepthRange) {
    el.style.opacity = "0";
    el.style.visibility = "hidden";
    return;
  }

  const x = (_badgeProjVec.x * 0.5 + 0.5) * size.width;
  const y = (-_badgeProjVec.y * 0.5 + 0.5) * size.height;

  el.style.transform = `translate3d(${x}px, ${y}px, 0) translate3d(-50%, -50%, 0)`;
  el.style.opacity = "1";
  el.style.visibility = "visible";
}

function SelectedBadgeSync({ position, badgeRef }: SelectedBadgeSyncProps) {
  const { camera, size } = useThree();

  useEffect(() => {
    if (position && badgeRef.current) {
      updateBadgeElement(position, camera, size, badgeRef.current);
    }
  }, [position, camera, size, badgeRef]);

  useFrame((state) => {
    if (!position || !badgeRef.current) return;
    updateBadgeElement(position, state.camera, state.size, badgeRef.current);
  });

  return null;
}

export interface GlobeSceneProps {
  hoveredCode: string | null;
  selectedCode?: string | null;
  onHoverCountry: (
    country: CountryRecord | null,
    screenPos: { x: number; y: number } | null
  ) => void;
  onSelectCountry: (code: string) => void;
  autoRotate: boolean;
  controlsRef: React.MutableRefObject<OrbitControlsImpl | null>;
}

export default function GlobeScene({
  hoveredCode,
  selectedCode,
  onHoverCountry,
  onSelectCountry,
  autoRotate,
  controlsRef,
}: GlobeSceneProps) {
  const [features, setFeatures] = useState<GeoFeature[]>([]);
  const [isInteracting, setIsInteracting] = useState(false);
  const badgeRef = useRef<HTMLDivElement | null>(null);

  const selectedCountry = useMemo(() => {
    if (!selectedCode) return null;
    return getCountryByCode(selectedCode);
  }, [selectedCode]);

  const selectedPosition = useMemo(() => {
    if (!selectedCountry?.coordinates) return null;
    return latLonToVector3(
      selectedCountry.coordinates.lat,
      selectedCountry.coordinates.lon,
      GLOBE_RADIUS * 1.02
    );
  }, [selectedCountry]);

  // Load GeoJSON country boundaries once
  useEffect(() => {
    let isMounted = true;
    fetch("/data/world-countries.json")
      .then((res) => res.json())
      .then((data: GeoFeatureCollection) => {
        if (!isMounted) return;
        // Precompute bounding boxes for ultra-fast hit testing
        const enriched = data.features.map((f) => ({
          ...f,
          bbox: computeFeatureBBox(f),
        }));
        setFeatures(enriched);
      })
      .catch((err) => console.error("Error loading world boundaries:", err));

    return () => {
      isMounted = false;
    };
  }, []);

  return (
    <div className="w-full h-full relative cursor-grab active:cursor-grabbing select-none">
      <Canvas
        camera={{ position: [0, 1.2, 4.2], fov: 45 }}
        gl={{ antialias: true, alpha: true, powerPreference: "high-performance" }}
        className="w-full h-full"
      >
        {/* Lights */}
        <ambientLight intensity={1.1} />
        <directionalLight position={[6, 3, 4]} intensity={2.2} />
        <directionalLight position={[-4, -2, -3]} intensity={0.5} color="#55D6E8" />

        {/* Cinematic Starfield */}
        <Stars
          radius={80}
          depth={50}
          count={3500}
          factor={4}
          saturation={0}
          fade
          speed={0.6}
        />

        {/* Earth & Boundaries (Suspended until textures are decoded) */}
        <Suspense fallback={<GlobeLoadingFallback />}>
          <EarthMesh
            features={features}
            hoveredCode={hoveredCode}
            selectedCode={selectedCode || null}
            onHoverCountry={onHoverCountry}
            onSelectCountry={onSelectCountry}
            setIsInteracting={setIsInteracting}
          />
        </Suspense>

        {/* Camera Controls */}
        <ControlsBridge
          controlsRef={controlsRef}
          autoRotate={autoRotate}
          isInteracting={isInteracting}
          setIsInteracting={setIsInteracting}
        />

        {/* Sync Selected Country Floating Badge to 2D Screen Position */}
        <SelectedBadgeSync position={selectedPosition} badgeRef={badgeRef} />
      </Canvas>

      {/* Selected Country Floating Badge (Rendered in main React tree to avoid nested root unmount race) */}
      {selectedPosition && selectedCountry && (
        <div
          key={selectedCountry.code}
          ref={badgeRef}
          className="absolute top-0 left-0 z-10 pointer-events-none opacity-0 invisible"
        >
          <div className="bg-[#101B2C]/90 backdrop-blur-md border border-[#55D6E8]/60 rounded-[var(--radius-md)] px-3 py-1.5 shadow-[0_4px_24px_rgba(0,0,0,0.8),0_0_12px_rgba(85,214,232,0.3)] flex items-center gap-2 pointer-events-auto select-none min-w-[120px] animate-fadeIn">
            <span className="text-xl leading-none">{selectedCountry.flagEmoji || "🌐"}</span>
            <div>
              <div className="text-xs font-bold text-[#E8EEF7] leading-tight">
                {selectedCountry.name}
              </div>
              <div className="text-[10px] text-[#94A3B8] font-mono leading-none mt-0.5">
                {selectedCountry.region || "Global"}
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
