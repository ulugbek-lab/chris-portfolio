'use client';

import { Suspense, useCallback, useEffect, useRef, useState, type RefObject } from 'react';
import { Canvas, useFrame, useThree } from '@react-three/fiber';
import { BallCollider, CuboidCollider, Physics, RigidBody, useBeforePhysicsStep, useRopeJoint, useSphericalJoint, type RapierRigidBody } from '@react-three/rapier';
import { BufferAttribute, BufferGeometry, CatmullRomCurve3, DoubleSide, Euler, Group, MathUtils, OrthographicCamera, Plane, Quaternion, Vector2, Vector3 } from 'three';
import { badgePhoto } from './badge-config';
import { CARD, createBadgeAssets, type BadgeAssets, type BadgeLabels } from './badge-assets';
import styles from './hanging-badge.module.css';

interface Props {
  root: RefObject<HTMLElement | null>;
  dragHandle: RefObject<HTMLButtonElement | null>;
  back: boolean;
  onBackChange: (back: boolean) => void;
  active: boolean;
  onReady: () => void;
  onError: () => void;
  labels: BadgeLabels;
}
const ANCHOR_Y = 3.1;
const SEGMENT = .5;
const REST_Y = ANCHOR_Y - SEGMENT * 3 - CARD.attachment;
const STEP = 1 / 60;
// A near-critically damped response follows the grab point without teleporting
// the body. The swivel settles a deliberate half-turn in about 0.6 seconds.
const GRAB_STIFFNESS = 115;
const GRAB_DAMPING = 12.8;
const SWIVEL_STIFFNESS = 30;
const SWIVEL_DAMPING = 4.8;

function SceneReady({ onReady }: { onReady: () => void }) {
  const sent = useRef(false);
  useFrame(() => { if (!sent.current) { sent.current = true; onReady(); } });
  return null;
}

function Suspension({ assets, ...props }: Props & { assets: BadgeAssets }) {
  // The card remains dynamic during dragging. A damped spring applies force at
  // the grabbed point, so the rope constraints continue solving under gravity.
  const fixed = useRef<RapierRigidBody>(null!);
  const a = useRef<RapierRigidBody>(null!);
  const b = useRef<RapierRigidBody>(null!);
  const c = useRef<RapierRigidBody>(null!);
  const card = useRef<RapierRigidBody>(null!);
  const visual = useRef<Group>(null!);
  const { camera, size, gl, raycaster } = useThree();
  const [ribbon] = useState(() => {
    const geometry = new BufferGeometry();
    const positions = new Float32Array(33 * 2 * 3), uv = new Float32Array(33 * 2 * 2), indices: number[] = [];
    for (let i = 0; i <= 32; i++) {
      uv.set([0, i / 32, 1, i / 32], i * 4);
      if (i < 32) { const n = i * 2; indices.push(n, n + 2, n + 1, n + 1, n + 2, n + 3); }
    }
    geometry.setAttribute('position', new BufferAttribute(positions, 3));
    geometry.setAttribute('uv', new BufferAttribute(uv, 2)); geometry.setIndex(indices);
    return geometry;
  });
  const scratch = useRef({
    points: [new Vector3(0, ANCHOR_Y, 0), new Vector3(), new Vector3(), new Vector3()],
    curve: new CatmullRomCurve3(), point: new Vector3(), tangent: new Vector3(), side: new Vector3(),
    rotation: new Quaternion(), euler: new Euler(0, 0, 0, 'YXZ'), grab: new Vector3(), worldGrab: new Vector3(),
    target: new Vector3(), offset: new Vector3(), pointer: new Vector2(), plane: new Plane(new Vector3(0, 0, 1), 0),
    force: new Vector3(), velocity: new Vector3(), forward: new Vector3(0, 0, 1),
  });
  const interaction = useRef({ pointerId: -1, dragging: false, pending: false, startX: 0, startY: 0, yaw: 0, startYaw: 0, hover: 0, source: null as HTMLElement | null });
  const intro = useRef({ visible: false, applied: false, cancelled: false });
  const previousBack = useRef(props.back);
  const latest = useRef(props);
  useEffect(() => { latest.current = props; });
  useEffect(() => {
    const element = props.root.current;
    if (!element) return;
    const observer = new IntersectionObserver(([entry]) => { intro.current.visible = entry.isIntersecting && entry.intersectionRatio >= .15; }, { threshold: .15 });
    observer.observe(element);
    return () => observer.disconnect();
  }, [props.root]);
  useEffect(() => {
    if (previousBack.current !== props.back) {
      intro.current.cancelled = true;
      // A button-triggered flip takes over an active drag without a competing target.
      const state = interaction.current;
      if (state.dragging) {
        const source = state.source, pointerId = state.pointerId;
        state.dragging = false; state.pending = false; state.pointerId = -1; state.source = null;
        if (source?.hasPointerCapture(pointerId)) source.releasePointerCapture(pointerId);
        gl.domElement.setAttribute('data-dragging', 'false');
      }
    }
    previousBack.current = props.back;
  }, [props.back, gl]);
  useRopeJoint(fixed, a, [[0, 0, 0], [0, 0, 0], SEGMENT]);
  useRopeJoint(a, b, [[0, 0, 0], [0, 0, 0], SEGMENT]);
  useRopeJoint(b, c, [[0, 0, 0], [0, 0, 0], SEGMENT]);
  useSphericalJoint(c, card, [[0, 0, 0], [0, CARD.attachment, 0]]);

  useEffect(() => {
    const cam = camera as OrthographicCamera;
    // Three.js cameras are external mutable graphics objects, not React state.
    // eslint-disable-next-line react-hooks/immutability
    cam.zoom = Math.min(size.height / 5.05, size.width / 4.5); cam.updateProjectionMatrix();
  }, [camera, size]);
  useEffect(() => () => ribbon.dispose(), [ribbon]);
  useEffect(() => {
    const canvas = gl.domElement, handle = props.dragHandle.current;
    const state = interaction.current;
    const coordinates = (event: PointerEvent) => {
      const bounds = canvas.getBoundingClientRect();
      scratch.current.pointer.set((event.clientX - bounds.left) / bounds.width * 2 - 1, -(event.clientY - bounds.top) / bounds.height * 2 + 1);
      raycaster.setFromCamera(scratch.current.pointer, camera);
    };
    const project = (event: PointerEvent) => {
      coordinates(event);
      raycaster.ray.intersectPlane(scratch.current.plane, scratch.current.target);
      scratch.current.target.add(scratch.current.offset);
      // Keep both the card and its physical attachment well inside the scene.
      // Clamp the desired card centre, retaining the actual grab offset. Clamping
      // the grab point itself would make an edge click jump toward the centre.
      scratch.current.point.copy(scratch.current.grab).applyQuaternion(card.current.rotation());
      scratch.current.target.x = MathUtils.clamp(scratch.current.target.x - scratch.current.point.x, -.95, .95) + scratch.current.point.x;
      scratch.current.target.y = MathUtils.clamp(scratch.current.target.y - scratch.current.point.y, -.95, 1.05) + scratch.current.point.y;
      scratch.current.target.z = 0;
    };
    const activate = () => {
      state.dragging = true; state.pending = false;
      state.source?.setPointerCapture(state.pointerId);
      canvas.dataset.dragging = 'true'; card.current?.wakeUp();
    };
    const down = (event: PointerEvent) => {
      if (event.button !== 0 || state.pointerId !== -1 || !card.current || !latest.current.active) return;
      const fromHandle = event.currentTarget === handle;
      coordinates(event);
      const hits = fromHandle ? [] : raycaster.intersectObject(visual.current, true);
      if (!fromHandle && !hits.length) return;
      intro.current.cancelled = true;
      state.pointerId = event.pointerId; state.source = event.currentTarget as HTMLElement;
      state.startX = event.clientX; state.startY = event.clientY;
      scratch.current.rotation.copy(card.current.rotation());
      scratch.current.euler.setFromQuaternion(scratch.current.rotation, 'YXZ');
      state.startYaw = scratch.current.euler.y;
      if (fromHandle) scratch.current.grab.set(0, 0, 0);
      else scratch.current.grab.copy(hits[0].point).sub(card.current.translation()).applyQuaternion(scratch.current.rotation.invert());
      scratch.current.plane.constant = 0;
      scratch.current.offset.set(0, 0, 0);
      if (fromHandle) {
        raycaster.ray.intersectPlane(scratch.current.plane, scratch.current.target);
        scratch.current.offset.copy(card.current.translation()).sub(scratch.current.target);
      }
      project(event);
      state.yaw = state.startYaw;
      if (event.pointerType === 'touch' && !fromHandle) state.pending = true;
      else { event.preventDefault(); activate(); }
    };
    const move = (event: PointerEvent) => {
      if (event.pointerId === state.pointerId) {
        if (state.pending && Math.abs(event.clientX - state.startX) > 8 && Math.abs(event.clientX - state.startX) > Math.abs(event.clientY - state.startY)) activate();
        if (!state.dragging) return;
        if (event.cancelable) event.preventDefault();
        project(event);
        const bounds = canvas.getBoundingClientRect();
        state.yaw = state.startYaw + MathUtils.clamp((event.clientX - state.startX) / bounds.width * 6, -3, 3);
      } else if (event.pointerType === 'mouse' && state.pointerId === -1) {
        coordinates(event);
        const hovering = raycaster.intersectObject(visual.current, true).length > 0;
        state.hover = hovering ? scratch.current.pointer.x * .12 : 0;
        canvas.style.cursor = hovering ? 'grab' : 'auto';
      }
    };
    const end = (event?: PointerEvent) => {
      if (event && event.pointerId !== state.pointerId) return;
      if (state.dragging) latest.current.onBackChange(Math.cos(state.yaw) < 0);
      if (state.source?.hasPointerCapture(state.pointerId)) state.source.releasePointerCapture(state.pointerId);
      state.pointerId = -1; state.dragging = false; state.pending = false; state.source = null;
      canvas.dataset.dragging = 'false';
    };
    const leave = () => { state.hover = 0; };
    const keys = (event: KeyboardEvent) => {
      const direction = { ArrowLeft: [-.35, 0, 0], ArrowRight: [.35, 0, 0], ArrowUp: [0, .45, 0], ArrowDown: [0, -.25, 0] }[event.key];
      if (direction && card.current) { intro.current.cancelled = true; event.preventDefault(); card.current.applyImpulse({ x: direction[0], y: direction[1], z: 0 }, true); }
    };
    for (const element of [canvas, handle] as (HTMLElement | null)[]) if (element) {
      element.addEventListener('pointerdown', down);
      element.addEventListener('pointermove', move, { passive: false });
      element.addEventListener('pointerup', end); element.addEventListener('pointercancel', end);
      element.addEventListener('lostpointercapture', end);
    }
    canvas.addEventListener('pointerleave', leave);
    handle?.addEventListener('keydown', keys);
    const cancel = () => end();
    window.addEventListener('blur', cancel);
    return () => {
      end();
      for (const element of [canvas, handle] as (HTMLElement | null)[]) if (element) {
        element.removeEventListener('pointerdown', down); element.removeEventListener('pointermove', move);
        element.removeEventListener('pointerup', end); element.removeEventListener('pointercancel', end); element.removeEventListener('lostpointercapture', end);
      }
      canvas.removeEventListener('pointerleave', leave); handle?.removeEventListener('keydown', keys); window.removeEventListener('blur', cancel);
    };
  }, [camera, gl, props.dragHandle, raycaster, scratch]);

  useBeforePhysicsStep(() => {
    const body = card.current;
    if (!body) return;
    const state = interaction.current;
    // One physical nudge on first visibility. No timer, loop, or competing animation.
    // Manual gestures cancel any not-yet-applied introduction immediately.
    if (!intro.current.applied && !intro.current.cancelled && intro.current.visible && latest.current.active) {
      intro.current.applied = true;
      body.applyTorqueImpulse({ x: 0, y: 0, z: .18 }, true);
    }
    scratch.current.rotation.copy(body.rotation()); scratch.current.euler.setFromQuaternion(scratch.current.rotation, 'YXZ');
    const desiredYaw = state.dragging ? state.yaw : (latest.current.back ? Math.PI : 0) + state.hover;
    const yawError = Math.atan2(Math.sin(desiredYaw - scratch.current.euler.y), Math.cos(desiredYaw - scratch.current.euler.y));
    const angular = body.angvel();
    // A torsional spring in the swivel lets either face settle toward the viewer.
    if (Math.abs(yawError) > .003 || Math.abs(angular.y) > .006) body.applyTorqueImpulse({ x: -angular.x * .018 * STEP, y: (yawError * SWIVEL_STIFFNESS - angular.y * SWIVEL_DAMPING) * STEP, z: 0 }, true);
    if (state.dragging) {
      scratch.current.worldGrab.copy(scratch.current.grab).applyQuaternion(scratch.current.rotation).add(body.translation());
      const linear = body.linvel();
      // Damping includes the velocity of the grabbed point, not just its centre.
      scratch.current.velocity.set(angular.x, angular.y, angular.z).cross(scratch.current.point.copy(scratch.current.worldGrab).sub(body.translation())).add(linear);
      scratch.current.force.copy(scratch.current.target).sub(scratch.current.worldGrab).multiplyScalar(GRAB_STIFFNESS).addScaledVector(scratch.current.velocity, -GRAB_DAMPING).clampLength(0, 48).multiplyScalar(STEP);
      body.applyImpulseAtPoint(scratch.current.force, scratch.current.worldGrab, true);
    }
  });

  const timing = useRef({ elapsed: 0, report: 0, slow: 0 });
  useFrame((_, delta) => {
    if (!card.current || !a.current || !b.current || !c.current) return;
    scratch.current.points[1].copy(a.current.translation()); scratch.current.points[2].copy(b.current.translation()); scratch.current.points[3].copy(c.current.translation());
    scratch.current.curve.points = scratch.current.points;
    scratch.current.rotation.copy(card.current.rotation()); scratch.current.euler.setFromQuaternion(scratch.current.rotation, 'YXZ');
    const positions = ribbon.getAttribute('position');
    for (let i = 0; i <= 32; i++) {
      const t = i / 32;
      scratch.current.curve.getPoint(t, scratch.current.point); scratch.current.curve.getTangent(t, scratch.current.tangent);
      scratch.current.side.crossVectors(scratch.current.tangent, scratch.current.forward).normalize();
      scratch.current.side.applyAxisAngle(scratch.current.tangent, scratch.current.euler.y * t ** 3).multiplyScalar(.085);
      positions.setXYZ(i * 2, scratch.current.point.x - scratch.current.side.x, scratch.current.point.y - scratch.current.side.y, scratch.current.point.z - scratch.current.side.z);
      positions.setXYZ(i * 2 + 1, scratch.current.point.x + scratch.current.side.x, scratch.current.point.y + scratch.current.side.y, scratch.current.point.z + scratch.current.side.z);
    }
    positions.needsUpdate = true; ribbon.computeVertexNormals();
    const time = timing.current; time.elapsed += delta; time.report += delta;
    if (time.report > .15 && props.root.current) {
      const position = card.current.translation(), velocity = card.current.linvel(), angular = card.current.angvel();
      Object.assign(props.root.current.dataset, { badgeX: position.x.toFixed(3), badgeY: position.y.toFixed(3), badgeYaw: scratch.current.euler.y.toFixed(3), badgeRoll: scratch.current.euler.z.toFixed(3), badgeSpeed: Math.hypot(velocity.x, velocity.y, velocity.z, angular.x, angular.y, angular.z).toFixed(3), badgeDragging: String(interaction.current.dragging), badgeIntro: intro.current.applied ? 'applied' : intro.current.cancelled ? 'cancelled' : 'waiting' });
      time.report = 0;
    }
    // Switch to the static badge after sustained unusable frame times, not a
    // one-off compilation, tab switch, or initial texture upload.
    if (time.elapsed > 4 && delta < .5) { time.slow = delta > .12 ? time.slow + delta : Math.max(0, time.slow - delta * 2); if (time.slow > 10) props.onError(); }
  });

  // Keep gravity solving the final small displacement instead of sleeping off-centre.
  // The whole simulation still pauses when the hero leaves the viewport.
  return <group>
    <RigidBody ref={fixed} type="fixed" position={[0, ANCHOR_Y, 0]} colliders={false} />
    <RigidBody ref={a} position={[0.015, ANCHOR_Y - SEGMENT * 1, 0]} colliders={false} linearDamping={2.4} angularDamping={3} canSleep={false} enabledTranslations={[true, true, false]} enabledRotations={[false, false, false]}><BallCollider args={[.025]} mass={.025} collisionGroups={0} /></RigidBody>
    <RigidBody ref={b} position={[0.03, ANCHOR_Y - SEGMENT * 2, 0]} colliders={false} linearDamping={2.4} angularDamping={3} canSleep={false} enabledTranslations={[true, true, false]} enabledRotations={[false, false, false]}><BallCollider args={[.025]} mass={.025} collisionGroups={0} /></RigidBody>
    <RigidBody ref={c} position={[0.045, ANCHOR_Y - SEGMENT * 3, 0]} colliders={false} linearDamping={2.4} angularDamping={3} canSleep={false} enabledTranslations={[true, true, false]} enabledRotations={[false, false, false]}><BallCollider args={[.025]} mass={.025} collisionGroups={0} /></RigidBody>
    <mesh geometry={ribbon} frustumCulled={false}><meshStandardMaterial map={assets.strapMap} side={DoubleSide} roughness={.98} metalness={.05} /></mesh>
    <RigidBody ref={card} position={[.045, REST_Y, 0]} rotation={[.015, -.12, -.025]} colliders={false} linearDamping={1.2} angularDamping={1.2} canSleep={false} enabledTranslations={[true, true, false]} additionalSolverIterations={8}>
      <CuboidCollider args={[CARD.width / 2, CARD.height / 2, .04]} mass={.5} restitution={.1} friction={.8} />
      <group ref={visual}>
        <mesh geometry={assets.edge}><meshStandardMaterial color="#85828d" metalness={.55} roughness={.38} /></mesh>
        <mesh geometry={assets.face} position={[0, 0, .04]}><meshBasicMaterial map={assets.frontMap} toneMapped={false} /></mesh>
        <mesh geometry={assets.face} position={[0, 0, -.04]} rotation={[0, Math.PI, 0]}><meshBasicMaterial map={assets.backMap} toneMapped={false} /></mesh>
        <mesh position={[0, 1.665, 0]}><torusGeometry args={[.145, .023, 8, 32]} /><meshStandardMaterial color="#b7b8c3" metalness={.82} roughness={.25} /></mesh>
        <mesh position={[0, 1.835, 0]}><boxGeometry args={[.23, .15, .065]} /><meshStandardMaterial color="#858895" metalness={.85} roughness={.3} /></mesh>
        <mesh position={[0, 1.82, .037]}><boxGeometry args={[.17, .035, .01]} /><meshStandardMaterial color="#d7d7de" metalness={.75} roughness={.25} /></mesh>
      </group>
    </RigidBody>
    {/* Invisible safety rails keep even a vigorous drag inside the visual area. */}
    <RigidBody type="fixed" colliders={false}>
      <CuboidCollider position={[-2.15, 0, 0]} args={[.05, 5, 3]} restitution={0} />
      <CuboidCollider position={[2.15, 0, 0]} args={[.05, 5, 3]} restitution={0} />
      <CuboidCollider position={[0, -2.55, 0]} args={[5, .05, 3]} restitution={0} />
      <CuboidCollider position={[0, 3.2, 0]} args={[5, .05, 3]} restitution={0} />
    </RigidBody>
    <SceneReady onReady={props.onReady} />
  </group>;
}

export default function BadgeScene(props: Props) {
  const [assets, setAssets] = useState<BadgeAssets | null>(null);
  const error = useRef(props.onError);
  useEffect(() => { error.current = props.onError; }, [props.onError]);
  useEffect(() => {
    let cancelled = false, created: BadgeAssets | null = null;
    const image = new window.Image();
    image.onload = async () => {
      try {
        await document.fonts.ready;
        if (cancelled) return;
        created = createBadgeAssets(image, props.labels); setAssets(created);
      } catch { if (!cancelled) error.current(); }
    };
    image.onerror = () => { if (!cancelled) error.current(); };
    image.src = badgePhoto;
    return () => { cancelled = true; image.onload = null; image.onerror = null; created?.dispose(); };
  }, [props.labels]);
  const created = useCallback(({ gl }: { gl: { domElement: HTMLCanvasElement } }) => {
    // The browser cannot restore a lost GPU context reliably on every device.
    // Keep the existing static badge available instead of leaving a blank canvas.
    const lost = (event: Event) => { event.preventDefault(); error.current(); };
    gl.domElement.addEventListener('webglcontextlost', lost, { once: true });
  }, []);
  return <Canvas className={styles.canvas} aria-hidden="true" orthographic camera={{ position: [0, .15, 10], zoom: 80, near: .1, far: 30 }} dpr={[1, 1.5]} gl={{ alpha: true, antialias: true, powerPreference: 'low-power' }} frameloop={props.active ? 'always' : 'never'} onCreated={created} fallback={null}>
    <ambientLight intensity={1.6} />
    <directionalLight position={[-3, 5, 5]} intensity={2.5} />
    <directionalLight position={[4, 1, -3]} intensity={1.8} color="#c4b5fd" />
    <Suspense fallback={null}><Physics gravity={[0, -9.81, 0]} timeStep={STEP} numSolverIterations={12} paused={!props.active}>
      {assets && <Suspension {...props} assets={assets} />}
    </Physics></Suspense>
  </Canvas>;
}
