import * as THREE from 'three';
import type { ReticlePosition } from '../types/archery';

// Use the same origin and yaw/pitch as the arrow, before ballistic compensation.
// This is a sight point, not a prediction of wind drift or arrow drop.
const aimOrigin = new THREE.Vector3(0, 1.6, 0);

export function getAimPoint(rotation: THREE.Euler, targetZ: number): THREE.Vector3 {
  const direction = new THREE.Vector3(0, 0, -1).applyEuler(rotation);
  return aimOrigin.clone().addScaledVector(direction, targetZ / direction.z);
}

export function projectAimPoint(
  rotation: THREE.Euler,
  targetZ: number,
  camera: THREE.PerspectiveCamera
): ReticlePosition {
  camera.updateMatrixWorld();
  const point = getAimPoint(rotation, targetZ);
  const inFront = point.clone().applyMatrix4(camera.matrixWorldInverse).z < 0;
  point.project(camera);
  // Keep the recovery direction meaningful even when the point is behind the close-up camera.
  const sign = inFront ? 1 : -1;
  const x = (point.x * sign + 1) / 2;
  const y = (1 - point.y * sign) / 2;
  return {
    x,
    y,
    visible: inFront && point.z >= -1 && point.z <= 1 && x >= 0 && x <= 1 && y >= 0 && y <= 1,
  };
}

export function dragAimInTargetView(
  yaw: number,
  pitch: number,
  deltaX: number,
  deltaY: number,
  width: number,
  height: number,
  targetZ: number,
  camera: THREE.PerspectiveCamera
): { yaw: number; pitch: number } {
  camera.updateMatrixWorld();
  const rotation = new THREE.Euler(pitch, yaw, 0, 'YXZ');
  const point = getAimPoint(rotation, targetZ);
  const projected = projectAimPoint(rotation, targetZ, camera);
  const raycaster = new THREE.Raycaster();
  const plane = new THREE.Plane(new THREE.Vector3(0, 0, 1), -targetZ);
  const intersect = (x: number, y: number) => {
    raycaster.setFromCamera(new THREE.Vector2(x, y), camera);
    return raycaster.ray.intersectPlane(plane, new THREE.Vector3());
  };
  const dx = 2 * deltaX / Math.max(1, width);
  const dy = -2 * deltaY / Math.max(1, height);
  let nextPoint: THREE.Vector3 | null;
  if (projected.visible) {
    // A drag of N screen pixels moves the sight point by N pixels in this camera.
    nextPoint = intersect(projected.x * 2 - 1 + dx, 1 - projected.y * 2 + dy);
  } else {
    // Outside the view, keep dragging predictable so the player can return to the target.
    const center = intersect(0, 0);
    const moved = intersect(dx, dy);
    nextPoint = center && moved ? point.add(moved.sub(center)) : null;
  }
  if (!nextPoint) return { yaw, pitch };
  const direction = nextPoint.sub(aimOrigin);
  return {
    yaw: -Math.atan2(direction.x, -direction.z),
    pitch: Math.atan2(direction.y, Math.hypot(direction.x, direction.z)),
  };
}
