"use client";

import { useEffect, useRef } from "react";
import * as THREE from "three";
import { OrbitControls } from "three/examples/jsm/controls/OrbitControls.js";
import { RoundedBoxGeometry } from "three/examples/jsm/geometries/RoundedBoxGeometry.js";
import {
  SEVERITY_COLOR,
  buildVehicle,
  type BodyType,
  type MeshDef,
  type Severity,
} from "@/lib/vehicleModel";

export type ViewName = "front" | "rear" | "left" | "right" | "top" | "iso";

export interface ViewCommand {
  name: ViewName;
  nonce: number;
}

interface Props {
  body: BodyType;
  bodyColor: string;
  damage: Record<string, Severity>;
  view: ViewCommand;
  onPartClick: (partId: string) => void;
  onHoverPart?: (label: string | null) => void;
}

const MATERIAL_COLOR: Record<string, string> = {
  glass: "#8fb8d8",
  light: "#e5e7eb",
  tail: "#b91c1c",
  trim: "#374151",
  dark: "#111827",
  tire: "#111111",
  rim: "#cbd5e1",
};

function geometryFor(m: MeshDef): THREE.BufferGeometry {
  if (m.kind === "prism") {
    const shape = new THREE.Shape();
    m.pts.forEach(([x, y], i) => (i === 0 ? shape.moveTo(x, y) : shape.lineTo(x, y)));
    shape.closePath();
    const g = new THREE.ExtrudeGeometry(shape, { depth: m.depth, bevelEnabled: false });
    g.translate(0, 0, -m.depth / 2);
    return g;
  }
  const [sx, sy, sz] = m.size;
  const r = Math.max(0.002, Math.min(0.03, Math.min(sx, sy, sz) / 2 - 0.001));
  return new RoundedBoxGeometry(sx, sy, sz, 2, r);
}

function placeMesh(mesh: THREE.Mesh, m: MeshDef) {
  if (m.kind === "box") {
    mesh.position.set(...m.pos);
    if (m.rotZ) mesh.rotation.z = m.rotZ;
  }
}

const VIEW_POS: Record<ViewName, [number, number, number]> = {
  front: [8.5, 2.2, 0.01],
  rear: [-8.5, 2.2, 0.01],
  left: [0.01, 2.2, -8.5],
  right: [0.01, 2.2, 8.5],
  top: [0.4, 10, 0.01],
  iso: [6.2, 3.6, 6.2],
};

export function VehicleViewer3D({ body, bodyColor, damage, view, onPartClick, onHoverPart }: Props) {
  const hostRef = useRef<HTMLDivElement>(null);
  const apiRef = useRef<{
    setDamage: (d: Record<string, Severity>, color: string) => void;
    setView: (v: ViewName) => void;
  } | null>(null);
  const latest = useRef({ damage, bodyColor, onPartClick, onHoverPart });
  useEffect(() => {
    latest.current = { damage, bodyColor, onPartClick, onHoverPart };
  });

  // Escena (se reconstruye al cambiar la carrocería)
  useEffect(() => {
    const host = hostRef.current;
    if (!host) return;
    const model = buildVehicle(body);

    const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    renderer.shadowMap.enabled = true;
    host.appendChild(renderer.domElement);
    renderer.domElement.style.display = "block";
    renderer.domElement.style.touchAction = "none";

    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(32, 1, 0.1, 100);
    const controls = new OrbitControls(camera, renderer.domElement);
    controls.enableDamping = true;
    controls.enablePan = false;
    controls.minDistance = 4;
    controls.maxDistance = 14;
    controls.maxPolarAngle = Math.PI / 2 - 0.02;
    controls.target.set(0, 0.7, 0);

    scene.add(new THREE.HemisphereLight(0xffffff, 0x94a3b8, 1.15));
    const sun = new THREE.DirectionalLight(0xffffff, 1.6);
    sun.position.set(5, 9, 4);
    sun.castShadow = true;
    sun.shadow.mapSize.set(1024, 1024);
    scene.add(sun);
    const fill = new THREE.DirectionalLight(0xffffff, 0.5);
    fill.position.set(-6, 4, -5);
    scene.add(fill);

    const ground = new THREE.Mesh(
      new THREE.CircleGeometry(7, 64),
      new THREE.ShadowMaterial({ opacity: 0.22 })
    );
    ground.rotation.x = -Math.PI / 2;
    ground.receiveShadow = true;
    scene.add(ground);
    const ring = new THREE.Mesh(
      new THREE.RingGeometry(3.4, 3.43, 96),
      new THREE.MeshBasicMaterial({ color: 0x94a3b8, transparent: true, opacity: 0.35 })
    );
    ring.rotation.x = -Math.PI / 2;
    ring.position.y = 0.005;
    scene.add(ring);

    const root = new THREE.Group();
    scene.add(root);
    const pickables: THREE.Mesh[] = [];
    const occluders: THREE.Mesh[] = [];
    const partMats = new Map<string, { mat: THREE.MeshStandardMaterial; base: string; label: string }>();
    const disposables: { dispose: () => void }[] = [];

    for (const d of model.decor) {
      let geo: THREE.BufferGeometry;
      let mesh: THREE.Mesh;
      if (d.mesh.kind === "wheel") {
        const { radius, width, pos } = d.mesh;
        geo = new THREE.CylinderGeometry(radius, radius, width, 28);
        geo.rotateX(Math.PI / 2);
        const tireMat = new THREE.MeshStandardMaterial({ color: MATERIAL_COLOR.tire, roughness: 0.9 });
        mesh = new THREE.Mesh(geo, tireMat);
        mesh.position.set(...pos);
        const rimGeo = new THREE.CylinderGeometry(radius * 0.58, radius * 0.58, width + 0.02, 20);
        rimGeo.rotateX(Math.PI / 2);
        const rimMat = new THREE.MeshStandardMaterial({ color: MATERIAL_COLOR.rim, metalness: 0.6, roughness: 0.35 });
        const rim = new THREE.Mesh(rimGeo, rimMat);
        mesh.add(rim);
        disposables.push(rimGeo, rimMat, tireMat);
      } else {
        geo = geometryFor(d.mesh);
        const mat = new THREE.MeshStandardMaterial({
          color: d.material === "body" ? latest.current.bodyColor : MATERIAL_COLOR[d.material] ?? "#222",
          roughness: 0.5,
          metalness: d.material === "body" ? 0.25 : 0.1,
        });
        mesh = new THREE.Mesh(geo, mat);
        placeMesh(mesh, d.mesh);
        if (d.material === "body") partMats.set(`decor_${partMats.size}`, { mat, base: "body", label: "" });
        disposables.push(mat);
      }
      mesh.castShadow = true;
      disposables.push(geo);
      root.add(mesh);
      occluders.push(mesh);
    }

    for (const p of model.parts) {
      const mat = new THREE.MeshStandardMaterial({
        color: p.material === "body" ? latest.current.bodyColor : MATERIAL_COLOR[p.material],
        roughness: p.material === "glass" ? 0.15 : 0.45,
        metalness: p.material === "body" ? 0.3 : 0.1,
        transparent: p.material === "glass",
        opacity: p.material === "glass" ? 0.8 : 1,
      });
      partMats.set(p.id, { mat, base: p.material, label: p.label });
      disposables.push(mat);
      for (const m of p.meshes) {
        const geo = geometryFor(m);
        const mesh = new THREE.Mesh(geo, mat);
        placeMesh(mesh, m);
        mesh.castShadow = true;
        mesh.userData.partId = p.id;
        root.add(mesh);
        pickables.push(mesh);
        disposables.push(geo);
      }
    }
    // Las partes también ocluyen
    const allPick = [...pickables, ...occluders];

    let hovered: string | null = null;
    const applyColors = () => {
      const { damage: dmg, bodyColor: bc } = latest.current;
      partMats.forEach((v, id) => {
        const sev = dmg[id];
        v.mat.emissive.set(0x000000);
        if (sev) {
          v.mat.color.set(SEVERITY_COLOR[sev]);
          v.mat.emissive.set(SEVERITY_COLOR[sev]).multiplyScalar(0.25);
        } else {
          v.mat.color.set(v.base === "body" ? bc : MATERIAL_COLOR[v.base]);
        }
        if (hovered === id) v.mat.emissive.set(0x0b5d85);
      });
    };
    applyColors();

    const setView = (v: ViewName) => {
      const [x, y, z] = VIEW_POS[v];
      const k = model.length / 4.8;
      camera.position.set(x * k, y, z * k);
      controls.target.set(0, 0.7, 0);
      controls.update();
    };
    setView("iso");
    apiRef.current = {
      setDamage: applyColors,
      setView,
    };

    // Interacción
    const ray = new THREE.Raycaster();
    const ndc = new THREE.Vector2();
    const pick = (ev: PointerEvent): string | null => {
      const r = renderer.domElement.getBoundingClientRect();
      ndc.set(((ev.clientX - r.left) / r.width) * 2 - 1, -((ev.clientY - r.top) / r.height) * 2 + 1);
      ray.setFromCamera(ndc, camera);
      const hit = ray.intersectObjects(allPick, false)[0];
      return hit ? ((hit.object.userData.partId as string | undefined) ?? null) : null;
    };
    let downX = 0;
    let downY = 0;
    const onDown = (e: PointerEvent) => {
      downX = e.clientX;
      downY = e.clientY;
    };
    const onUp = (e: PointerEvent) => {
      if (Math.hypot(e.clientX - downX, e.clientY - downY) > 6) return;
      const id = pick(e);
      if (id) latest.current.onPartClick(id);
    };
    const onMove = (e: PointerEvent) => {
      if (e.buttons) return;
      const id = pick(e);
      if (id !== hovered) {
        hovered = id;
        renderer.domElement.style.cursor = id ? "pointer" : "grab";
        latest.current.onHoverPart?.(id ? partMats.get(id)?.label ?? null : null);
        applyColors();
      }
    };
    const el = renderer.domElement;
    el.addEventListener("pointerdown", onDown);
    el.addEventListener("pointerup", onUp);
    el.addEventListener("pointermove", onMove);

    const resize = () => {
      const w = host.clientWidth;
      const h = host.clientHeight;
      if (!w || !h) return;
      renderer.setSize(w, h);
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
    };
    const ro = new ResizeObserver(resize);
    ro.observe(host);
    resize();

    let raf = 0;
    const loop = () => {
      raf = requestAnimationFrame(loop);
      controls.update();
      renderer.render(scene, camera);
    };
    loop();

    return () => {
      cancelAnimationFrame(raf);
      ro.disconnect();
      el.removeEventListener("pointerdown", onDown);
      el.removeEventListener("pointerup", onUp);
      el.removeEventListener("pointermove", onMove);
      controls.dispose();
      disposables.forEach((d) => d.dispose());
      ground.geometry.dispose();
      ring.geometry.dispose();
      renderer.dispose();
      el.remove();
      apiRef.current = null;
    };
  }, [body]);

  useEffect(() => {
    apiRef.current?.setDamage(damage, bodyColor);
  }, [damage, bodyColor]);

  useEffect(() => {
    apiRef.current?.setView(view.name);
  }, [view]);

  return <div ref={hostRef} className="w-full h-full min-h-[320px]" />;
}
