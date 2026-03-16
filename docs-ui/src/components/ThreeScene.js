import * as THREE from 'three';
import { gsap } from 'gsap';

export function initThreeScene(container) {
    if (!container) return;

    const scene = new THREE.Scene();
    scene.fog = new THREE.FogExp2(0x020202, 0.04);

    const camera = new THREE.PerspectiveCamera(70, window.innerWidth / window.innerHeight, 0.1, 100);
    camera.position.z = 18;
    camera.position.y = 2;

    const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
    renderer.setSize(window.innerWidth, window.innerHeight);
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    // Clear any previous canvas
    container.innerHTML = '';
    container.appendChild(renderer.domElement);

    const mainGroup = new THREE.Group();
    scene.add(mainGroup);

    // 1. Central "Core" (Animated Wireframe Architectural Motif)
    const coreGeom = new THREE.IcosahedronGeometry(4, 2);
    const coreMat = new THREE.MeshBasicMaterial({ 
        color: 0xffffff, 
        wireframe: true, 
        transparent: true, 
        opacity: 0.1 
    });
    const core = new THREE.Mesh(coreGeom, coreMat);
    mainGroup.add(core);

    const innerCoreGeom = new THREE.OctahedronGeometry(2.5, 0);
    const innerCoreMat = new THREE.MeshBasicMaterial({
        color: 0x111111,
        transparent: true,
        opacity: 0.95,
        wireframe: true
    });
    const innerCore = new THREE.Mesh(innerCoreGeom, innerCoreMat);
    mainGroup.add(innerCore);

    // 2. Floating modular nodes (Network)
    const nodesGroup = new THREE.Group();
    mainGroup.add(nodesGroup);
    
    const nodeGeom = new THREE.BoxGeometry(0.5, 0.5, 0.5);
    const nodeMat = new THREE.MeshBasicMaterial({
        color: 0xffffff,
        wireframe: true,
        transparent: true,
        opacity: 0.2
    });

    const nodePositions = [];
    for (let i = 0; i < 30; i++) {
        const mesh = new THREE.Mesh(nodeGeom, nodeMat);
        mesh.position.set(
            (Math.random() - 0.5) * 30,
            (Math.random() - 0.5) * 30,
            (Math.random() - 0.5) * 20 - 5
        );
        mesh.rotation.set(Math.random() * Math.PI, Math.random() * Math.PI, 0);
        nodesGroup.add(mesh);
        nodePositions.push(mesh.position);

        gsap.to(mesh.rotation, {
            x: '+=2',
            y: '+=2',
            duration: Math.random() * 20 + 20,
            repeat: -1,
            ease: "none"
        });
    }

    // 3. Subtle lines connecting nearby nodes
    const lineMat = new THREE.LineBasicMaterial({ color: 0xffffff, transparent: true, opacity: 0.05 });
    for (let i = 0; i < nodePositions.length; i++) {
        for (let j = i + 1; j < nodePositions.length; j++) {
            if (nodePositions[i].distanceTo(nodePositions[j]) < 8) {
                const lineGeo = new THREE.BufferGeometry().setFromPoints([nodePositions[i], nodePositions[j]]);
                const line = new THREE.Line(lineGeo, lineMat);
                nodesGroup.add(line);
            }
        }
    }

    // Interaction response
    let mouseX = 0;
    let mouseY = 0;

    document.addEventListener('mousemove', (event) => {
        mouseX = (event.clientX / window.innerWidth) * 2 - 1;
        mouseY = -(event.clientY / window.innerHeight) * 2 + 1;
    });

    function animate() {
        requestAnimationFrame(animate);

        // Gentle rotations
        core.rotation.y += 0.002;
        core.rotation.x += 0.001;
        innerCore.rotation.y -= 0.003;
        nodesGroup.rotation.y += 0.0005;

        // Smooth camera movement based on mouse (parallax)
        camera.position.x += (mouseX * 3 - camera.position.x) * 0.02;
        camera.position.y += (mouseY * 3 + 2 - camera.position.y) * 0.02;
        camera.lookAt(scene.position);

        renderer.render(scene, camera);
    }
    
    animate();

    window.addEventListener('resize', () => {
        camera.aspect = window.innerWidth / window.innerHeight;
        camera.updateProjectionMatrix();
        renderer.setSize(window.innerWidth, window.innerHeight);
    });
}
