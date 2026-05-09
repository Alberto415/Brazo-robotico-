import * as THREE from 'three';
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js';
import GUI from 'lil-gui';

// ESCENA Y RENDERER
const scene = new THREE.Scene();
const camera = new THREE.PerspectiveCamera(75, window.innerWidth / window.innerHeight, 0.1, 1000);
camera.position.set(10, 10, 10);

const renderer = new THREE.WebGLRenderer({ antialias: true });
renderer.setSize(window.innerWidth, window.innerHeight);
document.body.appendChild(renderer.domElement);

const controls = new OrbitControls(camera, renderer.domElement);
scene.add(new THREE.GridHelper(20, 20), new THREE.AmbientLight(0xffffff, 0.5));
const light = new THREE.DirectionalLight(0xffffff, 1.5);
light.position.set(5, 10, 5);
scene.add(light);

//JERARQUÍA DEL ROBOT
const material = new THREE.MeshStandardMaterial({ color: 0x3498db });
const matDedo = new THREE.MeshStandardMaterial({ color: 0xe67e22 });

const base = new THREE.Mesh(new THREE.BoxGeometry(3, 1, 3), new THREE.MeshStandardMaterial({color: 0x2c3e50}));
scene.add(base);

const hombro = new THREE.Group();
hombro.position.y = 0.5;
base.add(hombro);
const mallaHombro = new THREE.Mesh(new THREE.CylinderGeometry(0.3, 0.3, 4), material);
mallaHombro.position.y = 2;
hombro.add(mallaHombro);

const codo = new THREE.Group();
codo.position.y = 4;
hombro.add(codo);
const mallaCodo = new THREE.Mesh(new THREE.CylinderGeometry(0.2, 0.2, 3), material);
mallaCodo.position.y = 1.5;
codo.add(mallaCodo);

const muneca = new THREE.Group();
muneca.position.y = 3;
codo.add(muneca);
const mallaMuneca = new THREE.Mesh(new THREE.SphereGeometry(0.4), material);
muneca.add(mallaMuneca);

const dedoL = new THREE.Mesh(new THREE.BoxGeometry(0.1, 0.8, 0.2), matDedo);
dedoL.position.set(0.2, 0.5, 0);
muneca.add(dedoL);

const dedoR = new THREE.Mesh(new THREE.BoxGeometry(0.1, 0.8, 0.2), matDedo);
dedoR.position.set(-0.2, 0.5, 0);
muneca.add(dedoR);

// GUI
const robotConfig = {
    base: 0,
    hombro: 0,
    codo: 0,
    muneca: 0,
    pinza: 0.2,
    auto: false
};

const gui = new GUI({ title: 'Controles (Mouse o Teclado: A,D,W,S,Q,E)' });
const folder = gui.addFolder('Articulaciones');
folder.add(robotConfig, 'base', -Math.PI, Math.PI).listen();
folder.add(robotConfig, 'hombro', -1.5, 1.5).listen();
folder.add(robotConfig, 'codo', -2, 2).listen();
folder.add(robotConfig, 'muneca', -Math.PI, Math.PI).listen();
folder.add(robotConfig, 'pinza', 0.05, 0.5).listen();
gui.add(robotConfig, 'auto').name('Movimiento Automático');

// Telcado
const teclas = {};
window.addEventListener('keydown', (e) => teclas[e.key.toLowerCase()] = true);
window.addEventListener('keyup', (e) => teclas[e.key.toLowerCase()] = false);

function actualizarPorTeclado() {
    if (robotConfig.auto) return; // Si está en auto, desactivamos teclado

    const vel = 0.03;
    if (teclas['a']) robotConfig.base += vel;
    if (teclas['d']) robotConfig.base -= vel;
    if (teclas['w']) robotConfig.hombro += vel;
    if (teclas['s']) robotConfig.hombro -= vel;
    if (teclas['q']) robotConfig.codo += vel;
    if (teclas['e']) robotConfig.codo -= vel;
    if (teclas['r']) robotConfig.pinza = Math.min(0.5, robotConfig.pinza + 0.01);
    if (teclas['f']) robotConfig.pinza = Math.max(0.05, robotConfig.pinza - 0.01);
}

// Animacion
function animate() {
    requestAnimationFrame(animate);

    actualizarPorTeclado();

    if (robotConfig.auto) {
        const t = Date.now() * 0.001;
        robotConfig.base = Math.sin(t);
        robotConfig.hombro = Math.cos(t * 0.5) * 0.5;
        robotConfig.codo = Math.sin(t * 0.8) * 1;
    }

    //  estado a los objetos 3D
    base.rotation.y = robotConfig.base;
    hombro.rotation.z = robotConfig.hombro;
    codo.rotation.x = robotConfig.codo;
    muneca.rotation.y = robotConfig.muneca;
    dedoL.position.x = robotConfig.pinza;
    dedoR.position.x = -robotConfig.pinza;

    controls.update();
    renderer.render(scene, camera);
}

window.addEventListener('resize', () => {
    camera.aspect = window.innerWidth / window.innerHeight;
    camera.updateProjectionMatrix();
    renderer.setSize(window.innerWidth, window.innerHeight);
});

animate();