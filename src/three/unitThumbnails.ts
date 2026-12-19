import * as THREE from 'three';
import { buildMilitarySoldier, createTdTextures } from './tdModels';
import { UnitDefinition, UnitTypeId } from '../types/td';

let cachedThumbnails: Record<UnitTypeId, string> | null = null;

export function generateUnitPortraits(
  units: UnitDefinition[]
): Record<string, string> {
  if (cachedThumbnails) return cachedThumbnails;

  const result: Record<string, string> = {};
  let renderer: THREE.WebGLRenderer | null = null;
  try {
    renderer = new THREE.WebGLRenderer({
      antialias: false,
      alpha: true,
      preserveDrawingBuffer: true,
    });
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.1;
    renderer.setSize(128, 128);
  } catch {
    return result;
  }

  const scene = new THREE.Scene();
  scene.background = new THREE.Color('#181c26');

  const hemi = new THREE.HemisphereLight('#cfe3ff', '#283124', 1.15);
  scene.add(hemi);
  const key = new THREE.DirectionalLight('#fff4e0', 1.9);
  key.position.set(4, 6, 6);
  scene.add(key);
  const rim = new THREE.DirectionalLight('#38bdf8', 0.65);
  rim.position.set(-5, 3, -4);
  scene.add(rim);

  const camera = new THREE.PerspectiveCamera(36, 1, 0.1, 50);
  const textures = createTdTextures(1);

  for (const unit of units) {
    const rig = buildMilitarySoldier(unit, textures, 1);
    scene.add(rig.root);

    if (unit.id === 'pickup' || unit.id === 'apc') {
      rig.root.rotation.y = 0.55;
      camera.position.set(3.8, 3.2, 5.8);
      camera.lookAt(0, 1.35, -0.2);
    } else if (unit.id === 'robot') {
      rig.root.rotation.y = 0.35;
      camera.position.set(2.5, 3.5, 6.2);
      camera.lookAt(0, 2.6, 0.2);
    } else if (unit.id === 'fpv') {
      rig.root.rotation.y = 0.35;
      camera.position.set(2.0, 3.0, 5.4);
      camera.lookAt(0, 2.35, 0.2);
    } else {
      rig.root.rotation.y = 0.35;
      camera.position.set(1.8, 2.5, 4.4);
      camera.lookAt(0.1, 1.75, 0.3);
    }

    renderer.render(scene, camera);
    result[unit.id] = renderer.domElement.toDataURL('image/png');

    scene.remove(rig.root);
    rig.root.traverse((obj) => {
      if ((obj as THREE.Mesh).isMesh) {
        const m = obj as THREE.Mesh;
        if (!m.geometry.userData?.sharedAsset) m.geometry.dispose();
        if (Array.isArray(m.material)) {
          m.material.forEach((mm) => {
            if (!mm.userData?.sharedAsset) mm.dispose();
          });
        } else if (m.material && !m.material.userData?.sharedAsset) {
          m.material.dispose();
        }
      }
    });
  }

  textures.dispose();
  renderer.dispose();

  cachedThumbnails = result as Record<UnitTypeId, string>;
  return cachedThumbnails;
}
