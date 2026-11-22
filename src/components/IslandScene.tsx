import React, { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';
import { Agent, Zone } from '../types';

interface IslandSceneProps {
  agents: Agent[];
  zones: Zone[];
  cameraMode: 'fps' | 'orbital';
  onSelectAgent: (agent: Agent) => void;
  onProximityChange: (nearAgent: Agent | null, playerPos: [number, number, number]) => void;
  moveInput: { x: number; y: number };
  lookInput: { x: number; y: number };
}

export const IslandScene: React.FC<IslandSceneProps> = ({
  agents,
  zones,
  cameraMode,
  onSelectAgent,
  onProximityChange,
  moveInput,
  lookInput,
}) => {
  const mountRef = useRef<HTMLDivElement>(null);
  const sceneRef = useRef<THREE.Scene | null>(null);
  const cameraRef = useRef<THREE.PerspectiveCamera | null>(null);
  const rendererRef = useRef<THREE.WebGLRenderer | null>(null);

  // Joueur / Caméra FPS
  const playerPos = useRef(new THREE.Vector3(0, 1.8, 10));
  const playerYaw = useRef(0);
  const playerPitch = useRef(0);
  const keysPressed = useRef<{ [key: string]: boolean }>({});

  // Références d'animation
  const agentMeshesRef = useRef<Map<string, THREE.Group>>(new Map());
  const droneRef = useRef<THREE.Group | null>(null);
  const roboCleanRef = useRef<THREE.Group | null>(null);
  const waterMeshRef = useRef<THREE.Mesh | null>(null);
  const screenCanvasCtxRef = useRef<CanvasRenderingContext2D | null>(null);
  const screenTextureRef = useRef<THREE.CanvasTexture | null>(null);

  useEffect(() => {
    if (!mountRef.current) return;
    const container = mountRef.current;
    const width = container.clientWidth;
    const height = container.clientHeight;

    // 1. Initialisation Scène & Moteur
    const scene = new THREE.Scene();
    sceneRef.current = scene;
    scene.background = new THREE.Color(0x060912);
    scene.fog = new THREE.FogExp2(0x060912, 0.012);

    const camera = new THREE.PerspectiveCamera(65, width / height, 0.1, 1000);
    cameraRef.current = camera;
    camera.position.set(0, 1.8, 10);

    const renderer = new THREE.WebGLRenderer({ antialias: true, powerPreference: 'high-performance' });
    rendererRef.current = renderer;
    renderer.setSize(width, height);
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.1;
    renderer.shadowMap.enabled = true;
    renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    container.appendChild(renderer.domElement);

    // 2. Éclairage
    const ambientLight = new THREE.AmbientLight(0x8fa5d6, 0.7);
    scene.add(ambientLight);

    const sunLight = new THREE.DirectionalLight(0xfff1cf, 1.2);
    sunLight.position.set(30, 45, 25);
    sunLight.castShadow = true;
    sunLight.shadow.mapSize.width = 1024;
    sunLight.shadow.mapSize.height = 1024;
    sunLight.shadow.camera.near = 10;
    sunLight.shadow.camera.far = 120;
    sunLight.shadow.camera.left = -40;
    sunLight.shadow.camera.right = 40;
    sunLight.shadow.camera.top = 40;
    sunLight.shadow.camera.bottom = -40;
    scene.add(sunLight);

    // Lumières néon d'ambiance
    const cyanLight = new THREE.PointLight(0x00d2ff, 2, 25);
    cyanLight.position.set(20, 4, -14); // Salle serveurs
    scene.add(cyanLight);

    const amberLight = new THREE.PointLight(0xffaa22, 1.5, 20);
    amberLight.position.set(-22, 3, -12); // Café Hector
    scene.add(amberLight);

    const purpleLight = new THREE.PointLight(0xec4899, 1.5, 20);
    purpleLight.position.set(24, 3, 2); // Gaming Room
    scene.add(purpleLight);

    // 3. Océan dynamique (Low-poly Water)
    const waterGeo = new THREE.PlaneGeometry(160, 160, 32, 32);
    waterGeo.rotateX(-Math.PI / 2);
    const waterMat = new THREE.MeshStandardMaterial({
      color: 0x071b30,
      roughness: 0.2,
      metalness: 0.8,
      transparent: true,
      opacity: 0.88,
    });
    const water = new THREE.Mesh(waterGeo, waterMat);
    water.position.y = -0.5;
    scene.add(water);
    waterMeshRef.current = water;

    // 4. L'ÎLE PRINCIPALE (Topologie Stylisée)
    const islandGroup = new THREE.Group();
    scene.add(islandGroup);

    // Plateau supérieur d'herbe
    const islandGeo = new THREE.CylinderGeometry(36, 32, 3, 32);
    const islandMat = new THREE.MeshStandardMaterial({
      color: 0x1b4332,
      roughness: 0.8,
      metalness: 0.1,
    });
    const islandMesh = new THREE.Mesh(islandGeo, islandMat);
    islandMesh.position.y = 0;
    islandMesh.receiveShadow = true;
    islandGroup.add(islandMesh);

    // Base rocheuse inférieure
    const rockGeo = new THREE.ConeGeometry(32, 12, 16);
    const rockMat = new THREE.MeshStandardMaterial({
      color: 0x1e242b,
      roughness: 0.9,
    });
    const rockMesh = new THREE.Mesh(rockGeo, rockMat);
    rockMesh.rotation.x = Math.PI;
    rockMesh.position.y = -7.5;
    islandGroup.add(rockMesh);

    // Plage de sable en lisière
    const beachGeo = new THREE.TorusGeometry(35, 1.5, 8, 32);
    beachGeo.rotateX(Math.PI / 2);
    const beachMat = new THREE.MeshStandardMaterial({
      color: 0xd4a373,
      roughness: 0.9,
    });
    const beach = new THREE.Mesh(beachGeo, beachMat);
    beach.position.y = 0.8;
    islandGroup.add(beach);

    // Chemins pavés connectant les pôles
    const pathMat = new THREE.MeshStandardMaterial({ color: 0x475569, roughness: 0.7 });
    const mainPath = new THREE.Mesh(new THREE.CylinderGeometry(8, 8, 0.05, 16), pathMat);
    mainPath.position.set(0, 1.52, 0);
    mainPath.receiveShadow = true;
    islandGroup.add(mainPath);

    // 5. BÂTIMENTS & DÉCORS DE L'ÎLE (Inspirés de la vidéo TikTok)

    // A. Café d'Hector
    const cafeGroup = new THREE.Group();
    cafeGroup.position.set(-22, 1.5, -12);
    // Terrasse bois
    const cafeDeck = new THREE.Mesh(new THREE.BoxGeometry(10, 0.3, 8), new THREE.MeshStandardMaterial({ color: 0x854d0e }));
    cafeDeck.receiveShadow = true;
    cafeGroup.add(cafeDeck);
    // Comptoir café
    const bar = new THREE.Mesh(new THREE.BoxGeometry(4, 1.2, 1), new THREE.MeshStandardMaterial({ color: 0x1e293b }));
    bar.position.set(0, 0.75, -2);
    cafeGroup.add(bar);
    // Machine à café espresso dorée
    const espresso = new THREE.Mesh(new THREE.BoxGeometry(1.2, 0.8, 0.8), new THREE.MeshStandardMaterial({ color: 0xf59e0b, metalness: 0.8, roughness: 0.2 }));
    espresso.position.set(0, 1.7, -2);
    cafeGroup.add(espresso);
    // Toit / Auvent rayé
    const awning = new THREE.Mesh(new THREE.ConeGeometry(5, 1.5, 4), new THREE.MeshStandardMaterial({ color: 0xd97706 }));
    awning.rotation.y = Math.PI / 4;
    awning.position.set(0, 3.5, 0);
    cafeGroup.add(awning);
    islandGroup.add(cafeGroup);

    // B. Le Cerveau (Salle Serveurs)
    const serverGroup = new THREE.Group();
    serverGroup.position.set(20, 1.5, -14);
    // Salle vitrée futuriste
    const serverRoom = new THREE.Mesh(
      new THREE.BoxGeometry(8, 4, 8),
      new THREE.MeshStandardMaterial({
        color: 0x00d2ff,
        transparent: true,
        opacity: 0.25,
        roughness: 0.1,
        metalness: 0.9,
      })
    );
    serverRoom.position.y = 2;
    serverGroup.add(serverRoom);
    // Racks de serveurs
    for (let i = -2; i <= 2; i += 2) {
      const rack = new THREE.Mesh(new THREE.BoxGeometry(1.2, 3.2, 1.2), new THREE.MeshStandardMaterial({ color: 0x0f172a }));
      rack.position.set(i, 1.6, 0);
      serverGroup.add(rack);
      // LED clignotantes
      const led = new THREE.Mesh(new THREE.BoxGeometry(0.2, 0.1, 1.25), new THREE.MeshBasicMaterial({ color: 0x00ff88 }));
      led.position.set(i, 2.5, 0);
      serverGroup.add(led);
    }
    islandGroup.add(serverGroup);

    // C. Studio Podcast
    const podcastGroup = new THREE.Group();
    podcastGroup.position.set(-16, 1.5, 16);
    const podRoom = new THREE.Mesh(new THREE.CylinderGeometry(4, 4, 3, 16), new THREE.MeshStandardMaterial({ color: 0x475569, metalness: 0.3 }));
    podRoom.position.y = 1.5;
    podcastGroup.add(podRoom);
    // Micro sur bras articulé
    const mic = new THREE.Mesh(new THREE.CylinderGeometry(0.2, 0.2, 0.8), new THREE.MeshStandardMaterial({ color: 0xec4899 }));
    mic.position.set(0, 2.2, 0);
    podcastGroup.add(mic);
    islandGroup.add(podcastGroup);

    // D. Gaming Room & Écran Géant GTA 6
    const gamingGroup = new THREE.Group();
    gamingGroup.position.set(24, 1.5, 2);
    const couch = new THREE.Mesh(new THREE.BoxGeometry(4, 1, 2), new THREE.MeshStandardMaterial({ color: 0x6d28d9 }));
    couch.position.set(0, 0.5, -2);
    gamingGroup.add(couch);
    // Grand écran TV incurvé
    const screenGeo = new THREE.BoxGeometry(6, 3.5, 0.2);
    const screenCanvas = document.createElement('canvas');
    screenCanvas.width = 256;
    screenCanvas.height = 144;
    const sCtx = screenCanvas.getContext('2d');
    screenCanvasCtxRef.current = sCtx;
    const screenTexture = new THREE.CanvasTexture(screenCanvas);
    screenTextureRef.current = screenTexture;
    const screenMat = new THREE.MeshBasicMaterial({ map: screenTexture });
    const screenMesh = new THREE.Mesh(screenGeo, screenMat);
    screenMesh.position.set(0, 2.2, 2.5);
    gamingGroup.add(screenMesh);
    islandGroup.add(gamingGroup);

    // E. Board Room (Salle de Réunion au Sifflet)
    const boardGroup = new THREE.Group();
    boardGroup.position.set(0, 1.5, -20);
    // Grande table ovale en verre
    const boardTable = new THREE.Mesh(
      new THREE.CylinderGeometry(5, 5, 0.2, 16),
      new THREE.MeshStandardMaterial({
        color: 0xffffff,
        transparent: true,
        opacity: 0.45,
        roughness: 0.1,
        metalness: 0.8,
      })
    );
    boardTable.position.y = 1;
    boardGroup.add(boardTable);
    // Sifflet / Cloche centrale
    const bellMesh = new THREE.Mesh(new THREE.ConeGeometry(0.3, 0.5, 8), new THREE.MeshStandardMaterial({ color: 0xf59e0b, metalness: 0.9 }));
    bellMesh.position.set(0, 1.35, 0);
    boardGroup.add(bellMesh);
    islandGroup.add(boardGroup);

    // F. Salle de Sport & Fitness
    const gymGroup = new THREE.Group();
    gymGroup.position.set(-24, 1.5, 2);
    // Tapis de course
    const treadmill = new THREE.Mesh(new THREE.BoxGeometry(1.6, 0.2, 3.5), new THREE.MeshStandardMaterial({ color: 0x0f172a }));
    treadmill.position.set(0, 0.2, 0);
    gymGroup.add(treadmill);
    islandGroup.add(gymGroup);

    // G. Dock des Robots & Drones
    const dockGroup = new THREE.Group();
    dockGroup.position.set(18, 1.5, 16);
    const pad = new THREE.Mesh(new THREE.CylinderGeometry(4, 4, 0.1, 16), new THREE.MeshStandardMaterial({ color: 0x2563eb }));
    dockGroup.add(pad);
    islandGroup.add(dockGroup);

    // Drone volant avec hélices
    const drone = new THREE.Group();
    const droneBody = new THREE.Mesh(new THREE.BoxGeometry(1.2, 0.3, 1.2), new THREE.MeshStandardMaterial({ color: 0x38bdf8, metalness: 0.7 }));
    drone.add(droneBody);
    // Hélices
    for (let dx of [-0.6, 0.6]) {
      for (let dz of [-0.6, 0.6]) {
        const prop = new THREE.Mesh(new THREE.CylinderGeometry(0.35, 0.35, 0.05, 8), new THREE.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: 0.6 }));
        prop.position.set(dx, 0.2, dz);
        drone.add(prop);
      }
    }
    // Colis suspendu
    const cargo = new THREE.Mesh(new THREE.BoxGeometry(0.5, 0.5, 0.5), new THREE.MeshStandardMaterial({ color: 0xf59e0b }));
    cargo.position.y = -0.4;
    drone.add(cargo);
    drone.position.set(16, 5, 12);
    scene.add(drone);
    droneRef.current = drone;

    // Robot aspirateur / balayeur autonome
    const robo = new THREE.Group();
    const roboBody = new THREE.Mesh(new THREE.CylinderGeometry(0.8, 0.8, 0.3, 16), new THREE.MeshStandardMaterial({ color: 0x0ea5e9, roughness: 0.2 }));
    robo.add(roboBody);
    robo.position.set(18, 1.65, 16);
    scene.add(robo);
    roboCleanRef.current = robo;

    // 6. AVATARS 3D DES AGENTS
    agents.forEach((ag) => {
      const agGroup = new THREE.Group();
      agGroup.position.set(ag.position[0], ag.position[1], ag.position[2]);

      // Corps humanoïde stylisé
      const bodyColor = new THREE.Color(ag.avatarColor);
      const torso = new THREE.Mesh(new THREE.CylinderGeometry(0.35, 0.3, 0.9, 8), new THREE.MeshStandardMaterial({ color: bodyColor, roughness: 0.4 }));
      torso.position.y = 0.9;
      agGroup.add(torso);

      // Tête
      const head = new THREE.Mesh(new THREE.SphereGeometry(0.32, 16, 16), new THREE.MeshStandardMaterial({ color: 0xffdfba, roughness: 0.5 }));
      head.position.y = 1.6;
      agGroup.add(head);

      // Casque VR pour Elena
      if (ag.id === 'elena') {
        const vrVisor = new THREE.Mesh(new THREE.BoxGeometry(0.35, 0.18, 0.25), new THREE.MeshStandardMaterial({ color: 0xd946ef, metalness: 0.9 }));
        vrVisor.position.set(0, 1.6, 0.25);
        agGroup.add(vrVisor);
      }

      // Casque audio pour Clara
      if (ag.id === 'clara') {
        const headphones = new THREE.Mesh(new THREE.TorusGeometry(0.38, 0.06, 8, 16), new THREE.MeshStandardMaterial({ color: 0xa855f7 }));
        headphones.position.set(0, 1.65, 0);
        agGroup.add(headphones);
      }

      // Anneau au sol interactif (Halo néon)
      const ringGeo = new THREE.RingGeometry(0.9, 1.1, 24);
      ringGeo.rotateX(-Math.PI / 2);
      const ringMat = new THREE.MeshBasicMaterial({ color: bodyColor, side: THREE.DoubleSide, transparent: true, opacity: 0.5 });
      const ring = new THREE.Mesh(ringGeo, ringMat);
      ring.position.y = 0.02;
      agGroup.add(ring);

      agGroup.userData = { agent: ag };
      scene.add(agGroup);
      agentMeshesRef.current.set(ag.id, agGroup);
    });

    // 7. GESTION DES CLICS / RAYCASTING POUR PARLER AUX AGENTS
    const raycaster = new THREE.Raycaster();
    const mouse = new THREE.Vector2();

    const handlePointerDown = (event: MouseEvent | TouchEvent) => {
      let clientX = 0;
      let clientY = 0;
      if (event instanceof MouseEvent) {
        clientX = event.clientX;
        clientY = event.clientY;
      } else if (event.touches.length > 0) {
        clientX = event.touches[0].clientX;
        clientY = event.touches[0].clientY;
      }

      const rect = renderer.domElement.getBoundingClientRect();
      mouse.x = ((clientX - rect.left) / rect.width) * 2 - 1;
      mouse.y = -((clientY - rect.top) / rect.height) * 2 + 1;

      raycaster.setFromCamera(mouse, camera);
      const interactiveObjects: THREE.Object3D[] = [];
      agentMeshesRef.current.forEach((grp) => {
        interactiveObjects.push(...grp.children);
      });

      const intersects = raycaster.intersectObjects(interactiveObjects, true);
      if (intersects.length > 0) {
        let parent = intersects[0].object.parent;
        while (parent && !parent.userData?.agent) {
          parent = parent.parent;
        }
        if (parent && parent.userData?.agent) {
          onSelectAgent(parent.userData.agent);
        }
      }
    };

    window.addEventListener('click', handlePointerDown);

    // 8. CLAVIER (Mode Desktop WASD)
    const handleKeyDown = (e: KeyboardEvent) => {
      keysPressed.current[e.code] = true;
    };
    const handleKeyUp = (e: KeyboardEvent) => {
      keysPressed.current[e.code] = false;
    };
    window.addEventListener('keydown', handleKeyDown);
    window.addEventListener('keyup', handleKeyUp);

    // 9. BOUCLE DE RENDU 60/120 FPS
    let animationFrameId: number;
    let clock = new THREE.Clock();

    const animate = () => {
      animationFrameId = requestAnimationFrame(animate);
      const delta = clock.getDelta();
      const time = clock.getElapsedTime();

      // Animation de l'eau
      if (waterMeshRef.current) {
        const pos = waterMeshRef.current.geometry.attributes.position;
        for (let i = 0; i < pos.count; i++) {
          const u = pos.getX(i);
          const v = pos.getY(i);
          pos.setZ(i, Math.sin(u * 0.15 + time * 1.5) * 0.2 + Math.cos(v * 0.15 + time * 1.2) * 0.2);
        }
        pos.needsUpdate = true;
      }

      // Animation du drone de livraison (orbite douce)
      if (droneRef.current) {
        droneRef.current.position.x = 10 + Math.sin(time * 0.8) * 12;
        droneRef.current.position.z = Math.cos(time * 0.8) * 12;
        droneRef.current.position.y = 4.5 + Math.sin(time * 2) * 0.3;
        droneRef.current.rotation.y = time * 0.8;
      }

      // Animation du robot aspirateur
      if (roboCleanRef.current) {
        roboCleanRef.current.position.x = 18 + Math.cos(time * 0.5) * 4;
        roboCleanRef.current.position.z = 16 + Math.sin(time * 0.5) * 4;
        roboCleanRef.current.rotation.y = time * 0.5;
      }

      // Animation de l'écran GTA 6
      if (screenCanvasCtxRef.current && screenTextureRef.current) {
        const ctx = screenCanvasCtxRef.current;
        ctx.fillStyle = '#0a0d1a';
        ctx.fillRect(0, 0, 256, 144);
        // Simulation néon city gameplay
        ctx.fillStyle = `hsl(${Math.sin(time * 2) * 60 + 300}, 80%, 60%)`;
        ctx.fillRect(40 + Math.sin(time * 3) * 60, 60, 30, 20);
        ctx.fillStyle = '#00ffff';
        ctx.font = 'bold 12px sans-serif';
        ctx.fillText("GTA VI : Vice City LIVE", 20, 30);
        screenTextureRef.current.needsUpdate = true;
      }

      // Animation de respiration des avatars
      agentMeshesRef.current.forEach((grp, idx) => {
        grp.position.y = 1.2 + Math.sin(time * 2.5 + Number(idx)) * 0.04;
      });

      // Contrôle de déplacement (Clavier WASD + Joystick virtuel tactile)
      let moveX = moveInput.x;
      let moveZ = moveInput.y;

      if (keysPressed.current['KeyW'] || keysPressed.current['ArrowUp']) moveZ -= 1;
      if (keysPressed.current['KeyS'] || keysPressed.current['ArrowDown']) moveZ += 1;
      if (keysPressed.current['KeyA'] || keysPressed.current['ArrowLeft']) moveX -= 1;
      if (keysPressed.current['KeyD'] || keysPressed.current['ArrowRight']) moveX += 1;

      // Orientation caméra (lookInput tactile)
      if (Math.abs(lookInput.x) > 0.05) {
        playerYaw.current -= lookInput.x * delta * 2.5;
      }
      if (Math.abs(lookInput.y) > 0.05) {
        playerPitch.current -= lookInput.y * delta * 1.8;
        playerPitch.current = Math.max(-Math.PI / 3, Math.min(Math.PI / 3, playerPitch.current));
      }

      // Déplacement joueur en mode FPS
      const speed = 12 * delta;
      if (Math.abs(moveX) > 0.01 || Math.abs(moveZ) > 0.01) {
        const forward = new THREE.Vector3(0, 0, -1).applyAxisAngle(new THREE.Vector3(0, 1, 0), playerYaw.current);
        const right = new THREE.Vector3(1, 0, 0).applyAxisAngle(new THREE.Vector3(0, 1, 0), playerYaw.current);

        playerPos.current.addScaledVector(forward, -moveZ * speed);
        playerPos.current.addScaledVector(right, moveX * speed);

        // Clamping : rester sur l'île (rayon 32m)
        const distFromCenter = Math.hypot(playerPos.current.x, playerPos.current.z);
        if (distFromCenter > 32) {
          playerPos.current.x = (playerPos.current.x / distFromCenter) * 32;
          playerPos.current.z = (playerPos.current.z / distFromCenter) * 32;
        }
      }

      // Positionnement de la caméra selon le mode
      if (cameraMode === 'fps') {
        camera.position.copy(playerPos.current);
        camera.position.y = 1.8; // hauteur des yeux
        camera.rotation.set(0, 0, 0);
        camera.rotation.y = playerYaw.current;
        camera.rotation.x = playerPitch.current;
      } else {
        // Mode Aérien / Drone
        camera.position.set(0, 48, 42);
        camera.lookAt(0, 2, 0);
      }

      // Détection de proximité avec les agents
      let closestAgent: Agent | null = null;
      let minDistance = 3.6; // distance de déclenchement (mètres)

      agents.forEach((ag) => {
        const dx = playerPos.current.x - ag.position[0];
        const dz = playerPos.current.z - ag.position[2];
        const dist = Math.hypot(dx, dz);
        if (dist < minDistance) {
          minDistance = dist;
          closestAgent = ag;
        }
      });

      onProximityChange(closestAgent, [playerPos.current.x, playerPos.current.y, playerPos.current.z]);

      renderer.render(scene, camera);
    };

    animate();

    const handleResize = () => {
      if (!container) return;
      const w = container.clientWidth;
      const h = container.clientHeight;
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      renderer.setSize(w, h);
    };

    window.addEventListener('resize', handleResize);

    return () => {
      cancelAnimationFrame(animationFrameId);
      window.removeEventListener('resize', handleResize);
      window.removeEventListener('click', handlePointerDown);
      window.removeEventListener('keydown', handleKeyDown);
      window.removeEventListener('keyup', handleKeyUp);
      renderer.dispose();
      if (container.contains(renderer.domElement)) {
        container.removeChild(renderer.domElement);
      }
    };
  }, [cameraMode]);

  return <div ref={mountRef} className="w-full h-full relative cursor-crosshair overflow-hidden touch-none" />;
};
