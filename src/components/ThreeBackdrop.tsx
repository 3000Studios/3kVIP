import { useEffect, useRef } from "react";
import * as THREE from "three";

export function ThreeBackdrop() {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(58, 1, 0.1, 120);
    camera.position.set(0, 0, 18);

    const renderer = new THREE.WebGLRenderer({
      canvas,
      alpha: true,
      antialias: true,
      powerPreference: "high-performance",
    });
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));

    const core = new THREE.Mesh(
      new THREE.TorusKnotGeometry(3.1, 0.36, 220, 24, 2, 5),
      new THREE.MeshStandardMaterial({
        color: 0x18f5b0,
        metalness: 0.72,
        roughness: 0.19,
        emissive: 0x08362d,
        emissiveIntensity: 0.78,
      }),
    );
    scene.add(core);

    const ring = new THREE.Mesh(
      new THREE.TorusGeometry(5.6, 0.035, 16, 240),
      new THREE.MeshBasicMaterial({ color: 0xff2bd6, transparent: true, opacity: 0.72 }),
    );
    ring.rotation.x = Math.PI / 2.7;
    scene.add(ring);

    const particles = new THREE.BufferGeometry();
    const positions = new Float32Array(900 * 3);
    for (let i = 0; i < positions.length; i += 3) {
      const radius = 7 + Math.random() * 23;
      const angle = Math.random() * Math.PI * 2;
      positions[i] = Math.cos(angle) * radius;
      positions[i + 1] = (Math.random() - 0.5) * 18;
      positions[i + 2] = Math.sin(angle) * radius - 10;
    }
    particles.setAttribute("position", new THREE.BufferAttribute(positions, 3));
    const particleMesh = new THREE.Points(
      particles,
      new THREE.PointsMaterial({
        color: 0x80ffe2,
        size: 0.045,
        transparent: true,
        opacity: 0.72,
      }),
    );
    scene.add(particleMesh);

    scene.add(new THREE.AmbientLight(0x5af4ff, 0.7));
    const key = new THREE.PointLight(0xff2bd6, 7, 52);
    key.position.set(-7, 5, 10);
    scene.add(key);
    const fill = new THREE.PointLight(0x18f5b0, 6, 48);
    fill.position.set(8, -3, 12);
    scene.add(fill);

    const pointer = { x: 0, y: 0 };
    const onPointerMove = (event: PointerEvent) => {
      pointer.x = (event.clientX / window.innerWidth - 0.5) * 2;
      pointer.y = (event.clientY / window.innerHeight - 0.5) * 2;
    };
    window.addEventListener("pointermove", onPointerMove);

    const resize = () => {
      const width = window.innerWidth;
      const height = window.innerHeight;
      renderer.setSize(width, height, false);
      camera.aspect = width / height;
      camera.updateProjectionMatrix();
    };
    resize();
    window.addEventListener("resize", resize);

    let animationFrame = 0;
    const clock = new THREE.Clock();

    const animate = () => {
      const elapsed = clock.getElapsedTime();
      core.rotation.x = elapsed * 0.18 + pointer.y * 0.14;
      core.rotation.y = elapsed * 0.28 + pointer.x * 0.18;
      ring.rotation.z = elapsed * 0.2;
      particleMesh.rotation.y = elapsed * 0.025;
      camera.position.x += (pointer.x * 1.3 - camera.position.x) * 0.035;
      camera.position.y += (-pointer.y * 0.8 - camera.position.y) * 0.035;
      camera.lookAt(0, 0, 0);
      renderer.render(scene, camera);
      animationFrame = requestAnimationFrame(animate);
    };

    animate();

    return () => {
      cancelAnimationFrame(animationFrame);
      window.removeEventListener("resize", resize);
      window.removeEventListener("pointermove", onPointerMove);
      renderer.dispose();
      core.geometry.dispose();
      ring.geometry.dispose();
      particles.dispose();
    };
  }, []);

  return <canvas ref={canvasRef} className="three-backdrop" aria-hidden="true" />;
}
