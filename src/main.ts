import './style.css'
import * as THREE from 'three'
import { OrbitControls } from 'three/addons/controls/OrbitControls.js'

const app = document.querySelector<HTMLDivElement>('#app')!
app.innerHTML = `
  <div class="world">
    <div class="hud">
      <div class="brand">
        <span class="brand-mark">✳</span>
        <div><span class="eyebrow">FIELD JOURNAL · 01</span><strong>THE CLOUD-CHARTIST</strong></div>
      </div>
      <div class="coordinates"><span class="live-dot"></span> SKY ATLAS <span id="island-count">00 / 06 MAPPED</span></div>
    </div>
    <div class="intro">
      <span class="eyebrow">THE WESTERN REACHES</span>
      <h1>A world<br>above the clouds.</h1>
      <p>Somewhere beyond the veil, the old world is still waiting to be found.</p>
      <div class="hint"><span class="mouse-icon">↗</span> DRAG TO LOOK <i></i> SCROLL TO EXPLORE</div>
    </div>
    <div class="bottom-hud">
      <div class="location"><span class="eyebrow">CURRENT POSITION</span><strong id="location-name">THE FLOATING ARCHIPELAGO</strong></div>
      <div class="altitude"><span class="eyebrow">ALTITUDE</span><strong>2,480 <small>m</small></strong></div>
      <div class="weather"><span class="weather-sun">☼</span><div><span class="eyebrow">WEATHER</span><strong>GOLDEN CALM</strong></div></div>
    </div>
    <div class="crosshair"><span></span><span></span></div>
    <button class="board-button" id="board-button">BOARD THE SKY-CUTTER <span>↗</span></button>
    <button class="land-button" id="land-button">LAND ON ISLAND <span>↘</span></button>
    <div class="onfoot-hud" id="onfoot-hud">
      <div class="flight-top"><span id="explore-location">FIELD EXPEDITION</span><button id="return-ship">RETURN TO SHIP <kbd>E</kbd></button></div>
      <div class="explore-card"><span class="eyebrow">FIELD EXPEDITION</span><strong>SEARCH THE ISLAND</strong><p>Look for old-world salvage tucked among the trees. Each cache contains useful airship parts.</p><div class="contract-line"><span>PASSENGER CONTRACT</span><b id="passenger-status">FIND YOUR FIRST FARE</b></div><div class="explore-stats"><span>SALVAGE <b id="salvage-count">0</b> / 18</span><span>PARTS <b id="parts-count">0</b></span></div><div id="explore-prompt">WASD MOVE · SHIFT SPRINT · DRAG TO LOOK · E INTERACT</div><button id="upgrade-engine" class="upgrade-button">ENGINE UPGRADE · 6 PARTS</button></div>
      <div class="flight-controls"><span><kbd>W</kbd><kbd>A</kbd><kbd>S</kbd><kbd>D</kbd> MOVE</span><span><kbd>SHIFT</kbd> SPRINT</span><span>MOUSE DRAG LOOK</span><span><kbd>E</kbd> INTERACT</span></div>
    </div>
    <div class="flight-hud" id="flight-hud">
      <div class="flight-top"><span>SKY-CUTTER · FLIGHT DECK</span><button id="exit-flight">EXIT <kbd>E</kbd></button></div>
      <div class="flight-readout"><span>SPEED <b id="speed-readout">0</b> <small>km/h</small></span><span>ALTITUDE <b id="flight-altitude">2,480</b> <small>m</small></span></div>
      <div class="survey-panel">
        <span class="eyebrow">PASSENGER ROUTE</span>
        <strong id="passenger-flight-status">NO PASSENGER ABOARD</strong>
        <p id="passenger-flight-description">Land at the marked pickup island to collect your first fare.</p>
      </div>
      <div class="survey-panel">
        <span class="eyebrow">ACTIVE CHARTING CONTRACT</span>
        <strong id="survey-target">LITTLE HAVEN</strong>
        <p id="survey-description">Find the island and photograph it for the Western Reaches atlas.</p>
        <div class="survey-progress"><span id="survey-progress-bar"></span></div>
        <div class="survey-meta"><span id="survey-progress-text">0 OF 6 ISLANDS CHARTED</span><span><b id="chart-credits">0</b> CHARTS</span></div>
        <div class="survey-prompt" id="survey-prompt">FLY CLOSER TO YOUR TARGET</div>
      </div>
      <div class="flight-controls"><span><kbd>W</kbd><kbd>S</kbd> THROTTLE</span><span><kbd>A</kbd><kbd>D</kbd> STEER</span><span><kbd>SPACE</kbd> CLIMB</span><span><kbd>SHIFT</kbd> DESCEND</span><span><kbd>C</kbd> CAMERA</span><span>MOUSE DRAG LOOK</span><span><kbd>F</kbd> SURVEY</span><span><kbd>L</kbd> LAND</span></div>
      <div class="cockpit-frame"></div>
    </div>
    <div class="vignette"></div>
  </div>
`

const world = document.querySelector<HTMLDivElement>('.world')!
const scene = new THREE.Scene()
scene.background = new THREE.Color('#a9c9d1')
scene.fog = new THREE.FogExp2('#c2d5d2', 0.0105)

const camera = new THREE.PerspectiveCamera(48, window.innerWidth / window.innerHeight, 0.1, 500)
camera.position.set(16, 13, 25)

const renderer = new THREE.WebGLRenderer({ antialias: true, powerPreference: 'high-performance' })
renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2))
renderer.setSize(window.innerWidth, window.innerHeight)
renderer.shadowMap.enabled = true
renderer.shadowMap.type = THREE.PCFSoftShadowMap
renderer.outputColorSpace = THREE.SRGBColorSpace
renderer.toneMapping = THREE.ACESFilmicToneMapping
renderer.toneMappingExposure = 1.15
world.prepend(renderer.domElement)

const controls = new OrbitControls(camera, renderer.domElement)
controls.target.set(0, 4, 0)
controls.enableDamping = true
controls.dampingFactor = 0.045
controls.minDistance = 9
controls.maxDistance = 58
controls.maxPolarAngle = Math.PI * 0.49
controls.minPolarAngle = 0.18
controls.autoRotate = true
controls.autoRotateSpeed = 0.22

scene.add(new THREE.HemisphereLight('#e8f4e9', '#7c7663', 2.1))
const sun = new THREE.DirectionalLight('#fff0cf', 3.1)
sun.position.set(-18, 28, 14)
sun.castShadow = true
sun.shadow.mapSize.set(2048, 2048)
sun.shadow.camera.left = -35
sun.shadow.camera.right = 35
sun.shadow.camera.top = 35
sun.shadow.camera.bottom = -35
scene.add(sun)

const fill = new THREE.DirectionalLight('#b4d8e6', 0.8)
fill.position.set(18, 8, -20)
scene.add(fill)

const rand = (() => {
  let seed = 918273
  return () => {
    seed = (seed * 1664525 + 1013904223) >>> 0
    return seed / 4294967296
  }
})()

const grassMaterials = ['#718b58', '#82945f', '#89986a', '#6e8455'].map(color =>
  new THREE.MeshStandardMaterial({ color, roughness: 1 })
)
const rockMaterials = ['#77776b', '#898578', '#656b64'].map(color =>
  new THREE.MeshStandardMaterial({ color, roughness: 0.96, flatShading: true })
)
const trunkMaterial = new THREE.MeshStandardMaterial({ color: '#70513a', roughness: 1 })
const leafMaterials = ['#526d4c', '#6f8455', '#879566'].map(color =>
  new THREE.MeshStandardMaterial({ color, roughness: 1 })
)

const islands: THREE.Group[] = []
type SalvageItem = { mesh: THREE.Group; island: THREE.Group; collected: boolean }
const salvageItems: SalvageItem[] = []
type PassengerContract = { name: string; from: string; to: string; reward: number; parts: number }
const passengerContracts: PassengerContract[] = [
  { name: 'Mira Vale', from: 'Morrow Isle', to: 'Fernwake', reward: 120, parts: 4 },
  { name: 'Tobin Reed', from: 'The Lantern', to: 'Little Haven', reward: 160, parts: 5 },
  { name: 'Ada Wren', from: 'Old Crown', to: 'The Far Shelf', reward: 200, parts: 6 }
]
let passengerIndex = 0
let passengerAboard = false
let passengerDelivered = 0
let passengerActor: THREE.Group | null = null
let passengerShipModel: THREE.Group | null = null

function createIsland(name: string, x: number, y: number, z: number, radius: number, height: number, treeCount: number) {
  const island = new THREE.Group()
  island.position.set(x, y, z)
  island.userData.name = name
  island.userData.baseY = y
  island.userData.radius = radius
  island.userData.terrainHeight = height

  const segments = 11 + Math.floor(rand() * 5)
  const points: THREE.Vector2[] = []
  for (let i = 0; i < segments; i++) {
    const angle = (i / segments) * Math.PI * 2
    const r = radius * (0.83 + rand() * 0.24)
    points.push(new THREE.Vector2(Math.cos(angle) * r, Math.sin(angle) * r))
  }

  const topVertices: number[] = [0, 0.12, 0]
  const topIndices: number[] = []
  for (const point of points) topVertices.push(point.x, 0.12 + (rand() - 0.5) * 0.09, point.y)
  for (let i = 0; i < segments; i++) topIndices.push(0, ((i + 1) % segments) + 1, i + 1)
  const topGeometry = new THREE.BufferGeometry()
  topGeometry.setAttribute('position', new THREE.Float32BufferAttribute(topVertices, 3))
  topGeometry.setIndex(topIndices)
  topGeometry.computeVertexNormals()
  const top = new THREE.Mesh(topGeometry, grassMaterials[Math.floor(rand() * grassMaterials.length)])
  top.rotation.x = 0
  top.receiveShadow = true
  top.castShadow = true
  island.add(top)

  const rings = 5
  const rockVertices: number[] = []
  const rockIndices: number[] = []
  const ringRadii = [0.98, 0.92, 0.76, 0.54, 0.28]
  const ringY = [0.03, -0.42, -height * 0.48, -height * 0.82, -height]
  for (let ring = 0; ring < rings; ring++) {
    for (let i = 0; i < segments; i++) {
      const p = points[i]
      const wobble = 0.88 + rand() * 0.22
      rockVertices.push(
        p.x * ringRadii[ring] * wobble,
        ringY[ring] + (rand() - 0.5) * (ring === 0 ? 0.12 : 0.35),
        p.y * ringRadii[ring] * wobble
      )
    }
  }
  for (let ring = 0; ring < rings - 1; ring++) {
    for (let i = 0; i < segments; i++) {
      const a = ring * segments + i
      const b = ring * segments + ((i + 1) % segments)
      const c = (ring + 1) * segments + i
      const d = (ring + 1) * segments + ((i + 1) % segments)
      // Wind triangles outward so the exterior is visible from every angle.
      rockIndices.push(a, b, c, b, d, c)
    }
  }

  // Close the bottom so the floating rock mass has no open hole.
  const bottomCenter = rockVertices.length / 3
  rockVertices.push(0, -height, 0)
  const bottomRingStart = (rings - 1) * segments
  for (let i = 0; i < segments; i++) {
    const current = bottomRingStart + i
    const next = bottomRingStart + ((i + 1) % segments)
    rockIndices.push(bottomCenter, current, next)
  }

  const rockGeometry = new THREE.BufferGeometry()
  rockGeometry.setAttribute('position', new THREE.Float32BufferAttribute(rockVertices, 3))
  rockGeometry.setIndex(rockIndices)
  rockGeometry.computeVertexNormals()
  const rock = new THREE.Mesh(rockGeometry, rockMaterials[Math.floor(rand() * rockMaterials.length)])
  rock.castShadow = true
  rock.receiveShadow = true
  island.add(rock)

  // A few exposed stone shelves break up the underside silhouette.
  for (let i = 0; i < 5; i++) {
    const a = rand() * Math.PI * 2
    const r = radius * (0.48 + rand() * 0.28)
    const stone = new THREE.Mesh(
      new THREE.DodecahedronGeometry(0.35 + rand() * 0.55, 0),
      rockMaterials[Math.floor(rand() * rockMaterials.length)]
    )
    stone.position.set(Math.cos(a) * r, -height * (0.35 + rand() * 0.42), Math.sin(a) * r)
    stone.scale.set(1.2, 0.75, 0.9)
    stone.rotation.set(rand(), rand(), rand())
    stone.castShadow = true
    island.add(stone)
  }

  // Small trees, scattered away from the rim.
  for (let i = 0; i < treeCount; i++) {
    const a = rand() * Math.PI * 2
    const r = Math.sqrt(rand()) * radius * 0.68
    const tx = Math.cos(a) * r
    const tz = Math.sin(a) * r
    const trunkHeight = 0.45 + rand() * 0.55
    const trunk = new THREE.Mesh(new THREE.CylinderGeometry(0.055, 0.09, trunkHeight, 5), trunkMaterial)
    trunk.position.set(tx, 0.12 + trunkHeight / 2, tz)
    trunk.castShadow = true
    island.add(trunk)
    const crown = new THREE.Group()
    crown.position.set(tx, 0.12 + trunkHeight + 0.35, tz)
    const layers = 2 + Math.floor(rand() * 2)
    for (let j = 0; j < layers; j++) {
      const foliage = new THREE.Mesh(
        new THREE.ConeGeometry((0.48 - j * 0.08) * (0.85 + rand() * 0.3), 0.85, 6),
        leafMaterials[Math.floor(rand() * leafMaterials.length)]
      )
      foliage.position.y = j * 0.42
      foliage.castShadow = true
      crown.add(foliage)
    }
    island.add(crown)
  }

  // Salvage caches tucked into the meadow.
  for (let i = 0; i < 3; i++) {
    const angle = (i / 3) * Math.PI * 2 + rand() * 0.6
    const distance = radius * (0.28 + rand() * 0.28)
    const cache = new THREE.Group()
    cache.position.set(Math.cos(angle) * distance, 0.52, Math.sin(angle) * distance)
    const crystal = new THREE.Mesh(new THREE.OctahedronGeometry(0.28, 0), new THREE.MeshStandardMaterial({ color: '#9bc7b8', emissive: '#315d51', emissiveIntensity: 0.35, metalness: 0.35, roughness: 0.28 }))
    crystal.scale.y = 1.35
    cache.add(crystal)
    const ring = new THREE.Mesh(new THREE.TorusGeometry(0.31, 0.035, 6, 16), new THREE.MeshStandardMaterial({ color: '#b58a4e', metalness: 0.5, roughness: 0.4 }))
    ring.rotation.x = Math.PI / 2
    ring.position.y = -0.18
    cache.add(ring)
    island.add(cache)
    salvageItems.push({ mesh: cache, island, collected: false })
  }

  // A little meadow colour variation.
  for (let i = 0; i < 9; i++) {
    const a = rand() * Math.PI * 2
    const r = Math.sqrt(rand()) * radius * 0.72
    const tuft = new THREE.Mesh(
      new THREE.SphereGeometry(0.12 + rand() * 0.13, 5, 4),
      leafMaterials[Math.floor(rand() * leafMaterials.length)]
    )
    tuft.scale.set(1.7, 0.3, 1)
    tuft.position.set(Math.cos(a) * r, 0.2, Math.sin(a) * r)
    island.add(tuft)
  }

  scene.add(island)
  islands.push(island)
  return island
}

createIsland('Morrow Isle', 0, 4, 0, 5.1, 4.4, 13)
createIsland('The Lantern', -10, 8, -8, 3.3, 3.1, 7)
createIsland('Fernwake', 11, 2, -9, 4.0, 3.8, 10)
createIsland('Old Crown', -13, 1, 9, 4.2, 5.2, 8)
createIsland('Little Haven', 9, 11, 10, 2.7, 2.8, 6)
createIsland('The Far Shelf', 1, -2, -17, 3.7, 3.9, 5)

// The Sky-Cutter: a compact timber airship with a canvas gas envelope.
const ship = new THREE.Group()
ship.position.set(19, 15, 17)
ship.rotation.y = -0.42
ship.userData.baseY = ship.position.y
scene.add(ship)

const timber = new THREE.MeshStandardMaterial({ color: '#765039', roughness: 0.82 })
const darkTimber = new THREE.MeshStandardMaterial({ color: '#49372d', roughness: 0.9 })
const brass = new THREE.MeshStandardMaterial({ color: '#b58a4e', metalness: 0.58, roughness: 0.38 })
const canvas = new THREE.MeshStandardMaterial({ color: '#e6d6ad', roughness: 0.95 })
const canvasShade = new THREE.MeshStandardMaterial({ color: '#bca77e', roughness: 1 })
const glass = new THREE.MeshStandardMaterial({ color: '#9bb9b5', metalness: 0.12, roughness: 0.24 })

// Long, rounded wooden gondola and raised bow.
const hull = new THREE.Mesh(new THREE.SphereGeometry(1, 24, 16), timber)
hull.scale.set(3.25, 0.48, 0.88)
hull.position.y = 0
hull.castShadow = true
hull.receiveShadow = true
ship.add(hull)

const keel = new THREE.Mesh(new THREE.BoxGeometry(4.8, 0.13, 0.16), darkTimber)
keel.position.set(0, -0.42, 0)
ship.add(keel)

const deck = new THREE.Mesh(new THREE.BoxGeometry(4.35, 0.12, 1.35), darkTimber)
deck.position.set(0, 0.34, 0)
deck.castShadow = true
ship.add(deck)

// Small pilot cabin with broad front windows.
const cabin = new THREE.Group()
cabin.position.set(0.65, 0.72, 0)
const cabinBody = new THREE.Mesh(new THREE.BoxGeometry(1.25, 0.82, 1.05), timber)
cabinBody.castShadow = true
cabin.add(cabinBody)
const cabinWindow = new THREE.Mesh(new THREE.BoxGeometry(1.08, 0.43, 0.035), glass)
cabinWindow.position.set(0.08, 0.08, 0.535)
cabin.add(cabinWindow)
const cabinRoof = new THREE.Mesh(new THREE.BoxGeometry(1.48, 0.13, 1.25), brass)
cabinRoof.position.y = 0.48
cabin.add(cabinRoof)
ship.add(cabin)

// Large, softly rounded envelope above the deck.
const envelope = new THREE.Mesh(new THREE.SphereGeometry(1, 32, 24), canvas)
envelope.scale.set(2.75, 1.12, 1.12)
envelope.position.set(-0.15, 2.55, 0)
envelope.castShadow = true
envelope.receiveShadow = true
ship.add(envelope)

// Longitudinal fabric seams on the envelope.
for (let i = 0; i < 9; i++) {
  const angle = (i / 9) * Math.PI * 2
  const points: THREE.Vector3[] = []
  for (let j = 0; j <= 24; j++) {
    const t = -Math.PI / 2 + (j / 24) * Math.PI
    points.push(new THREE.Vector3(
      -0.15 + 2.755 * Math.sin(t),
      2.55 + 1.125 * Math.cos(t) * Math.cos(angle),
      1.125 * Math.cos(t) * Math.sin(angle)
    ))
  }
  const seam = new THREE.Mesh(
    new THREE.TubeGeometry(new THREE.CatmullRomCurve3(points), 32, 0.012, 4, false),
    canvasShade
  )
  ship.add(seam)
}

// Four suspension struts and fine rigging between envelope and gondola.
for (const x of [-1.9, 1.65]) {
  for (const z of [-0.62, 0.62]) {
    const cable = new THREE.Mesh(new THREE.CylinderGeometry(0.025, 0.025, 1.9, 6), brass)
    cable.position.set(x, 1.45, z)
    cable.rotation.z = x < 0 ? -0.12 : 0.12
    cable.castShadow = true
    ship.add(cable)
  }
}
function addCable(a: THREE.Vector3, b: THREE.Vector3) {
  const direction = new THREE.Vector3().subVectors(b, a)
  const cable = new THREE.Mesh(new THREE.CylinderGeometry(0.012, 0.012, direction.length(), 5), darkTimber)
  cable.position.copy(a).add(b).multiplyScalar(0.5)
  cable.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), direction.normalize())
  ship.add(cable)
}
addCable(new THREE.Vector3(-2.4, 2.1, 0), new THREE.Vector3(-2.7, 0.2, 0))
addCable(new THREE.Vector3(2.0, 2.1, 0), new THREE.Vector3(2.5, 0.2, 0))

// Tail stabilisers and a brass navigation mast.
const tailFin = new THREE.Mesh(new THREE.BoxGeometry(0.72, 0.72, 0.12), canvasShade)
tailFin.position.set(-2.75, 0.55, 0)
tailFin.rotation.z = -0.28
ship.add(tailFin)
const mast = new THREE.Mesh(new THREE.CylinderGeometry(0.035, 0.05, 1.25, 7), darkTimber)
mast.position.set(-1.9, 0.95, 0)
ship.add(mast)
const pennant = new THREE.Mesh(new THREE.ConeGeometry(0.22, 0.62, 4), brass)
pennant.position.set(-1.9, 1.62, 0)
pennant.rotation.z = -Math.PI / 2
ship.add(pennant)

// Twin rear propellers, kept as separate groups so they can spin.
const rotors: THREE.Group[] = []
for (const z of [-0.78, 0.78]) {
  const rotor = new THREE.Group()
  rotor.position.set(-3.18, 0.05, z)
  const hub = new THREE.Mesh(new THREE.CylinderGeometry(0.13, 0.13, 0.22, 10), brass)
  hub.rotation.x = Math.PI / 2
  rotor.add(hub)
  for (let blade = 0; blade < 3; blade++) {
    const prop = new THREE.Mesh(new THREE.BoxGeometry(0.12, 0.92, 0.09), darkTimber)
    prop.rotation.z = (blade / 3) * Math.PI * 2
    rotor.add(prop)
  }
  ship.add(rotor)
  rotors.push(rotor)
}

// Portholes and a small lantern under the bow.
for (const x of [-1.45, -0.75, 1.7]) {
  const porthole = new THREE.Mesh(new THREE.TorusGeometry(0.12, 0.035, 6, 12), brass)
  porthole.position.set(x, 0.12, 0.83)
  ship.add(porthole)
}
const lantern = new THREE.Mesh(new THREE.SphereGeometry(0.13, 10, 8), new THREE.MeshBasicMaterial({ color: '#ffd78a' }))
lantern.position.set(2.55, -0.12, 0)
ship.add(lantern)

// Cloud banks made from soft overlapping volumes.
const cloudMaterial = new THREE.MeshStandardMaterial({
  color: '#f5f3e9',
  roughness: 1,
  transparent: true,
  opacity: 0.78,
  depthWrite: false
})
const clouds: THREE.Group[] = []
function createCloud(x: number, y: number, z: number, scale: number) {
  const cloud = new THREE.Group()
  cloud.position.set(x, y, z)
  cloud.userData.baseX = x
  cloud.userData.baseZ = z
  cloud.scale.setScalar(scale)
  for (let i = 0; i < 8; i++) {
    const puff = new THREE.Mesh(new THREE.SphereGeometry(1, 12, 9), cloudMaterial)
    puff.position.set((rand() - 0.5) * 4.8, (rand() - 0.5) * 1.1, (rand() - 0.5) * 2.8)
    puff.scale.set(1.2 + rand() * 1.4, 0.55 + rand() * 0.5, 0.9 + rand() * 0.9)
    cloud.add(puff)
  }
  scene.add(cloud)
  clouds.push(cloud)
}
createCloud(-17, 0, -2, 2.0)
createCloud(18, 5, 2, 2.4)
createCloud(-3, -4, 13, 2.7)
createCloud(3, 14, -20, 2.2)
createCloud(-22, 10, 17, 2.5)
createCloud(22, -2, -18, 2.8)

// Distant atmospheric specks give the sky a sense of scale.
const dustGeometry = new THREE.BufferGeometry()
const dustPositions: number[] = []
for (let i = 0; i < 500; i++) {
  dustPositions.push((rand() - 0.5) * 100, (rand() - 0.5) * 55, (rand() - 0.5) * 100)
}
dustGeometry.setAttribute('position', new THREE.Float32BufferAttribute(dustPositions, 3))
const dust = new THREE.Points(dustGeometry, new THREE.PointsMaterial({ color: '#fff3d8', size: 0.075, transparent: true, opacity: 0.5 }))
scene.add(dust)

// A faint sun disc, placed far beyond the islands.
const sunDisc = new THREE.Mesh(
  new THREE.SphereGeometry(2.2, 24, 24),
  new THREE.MeshBasicMaterial({ color: '#fff0c5' })
)
sunDisc.position.set(-32, 24, -65)
scene.add(sunDisc)

const raycaster = new THREE.Raycaster()
const pointer = new THREE.Vector2()
const locationName = document.querySelector<HTMLElement>('#location-name')!
renderer.domElement.addEventListener('click', (event) => {
  pointer.x = (event.clientX / window.innerWidth) * 2 - 1
  pointer.y = -(event.clientY / window.innerHeight) * 2 + 1
  raycaster.setFromCamera(pointer, camera)
  const hits = raycaster.intersectObjects(islands, true)
  if (hits.length) {
    let object: THREE.Object3D | null = hits[0].object
    while (object && !object.userData.name) object = object.parent
    if (object?.userData.name) {
      locationName.textContent = String(object.userData.name).toUpperCase()
      controls.target.copy(object.position)
      controls.autoRotate = false
    }
  }
})

// Flight state and keyboard controls.
let flying = false
let chaseView = true
// Drag the mouse to orbit the camera while walking or flying.
let cameraYaw = 0
let cameraPitch = 0
let draggingCamera = false
let lastPointerX = 0
let lastPointerY = 0
renderer.domElement.addEventListener('pointerdown', (event) => {
  if (!flying && !exploring) return
  draggingCamera = true
  lastPointerX = event.clientX
  lastPointerY = event.clientY
  renderer.domElement.setPointerCapture(event.pointerId)
})
renderer.domElement.addEventListener('pointermove', (event) => {
  if (!draggingCamera) return
  const dx = event.clientX - lastPointerX
  const dy = event.clientY - lastPointerY
  lastPointerX = event.clientX
  lastPointerY = event.clientY
  cameraYaw -= dx * 0.005
  cameraPitch = THREE.MathUtils.clamp(cameraPitch - dy * 0.004, -0.75, 0.85)
})
const stopCameraDrag = () => { draggingCamera = false }
renderer.domElement.addEventListener('pointerup', stopCameraDrag)
renderer.domElement.addEventListener('pointercancel', stopCameraDrag)
let throttle = 0
let verticalSpeed = 0
const velocity = new THREE.Vector3()
const pressed = new Set<string>()
const boardButton = document.querySelector<HTMLButtonElement>('#board-button')!
const flightHud = document.querySelector<HTMLDivElement>('#flight-hud')!
const speedReadout = document.querySelector<HTMLElement>('#speed-readout')!
const altitudeReadout = document.querySelector<HTMLElement>('#flight-altitude')!
const landButton = document.querySelector<HTMLButtonElement>('#land-button')!
const onfootHud = document.querySelector<HTMLDivElement>('#onfoot-hud')!
const exploreLocation = document.querySelector<HTMLElement>('#explore-location')!
const explorePrompt = document.querySelector<HTMLElement>('#explore-prompt')!
const salvageCountReadout = document.querySelector<HTMLElement>('#salvage-count')!
const partsCountReadout = document.querySelector<HTMLElement>('#parts-count')!

const surveyTarget = document.querySelector<HTMLElement>('#survey-target')!
const surveyDescription = document.querySelector<HTMLElement>('#survey-description')!
const surveyPrompt = document.querySelector<HTMLElement>('#survey-prompt')!
const surveyProgressBar = document.querySelector<HTMLElement>('#survey-progress-bar')!
const surveyProgressText = document.querySelector<HTMLElement>('#survey-progress-text')!
const chartCreditsReadout = document.querySelector<HTMLElement>('#chart-credits')!
const islandCountReadout = document.querySelector<HTMLElement>('#island-count')!
const surveyRoute = ['Little Haven', 'Fernwake', 'The Lantern', 'Old Crown', 'The Far Shelf', 'Morrow Isle']
const mappedIslands = new Set<string>()
let surveyIndex = 0
let chartCredits = 0
let surveyReady = false
let surveyNoticeUntil = 0
const surveyMarker = new THREE.Group()
const markerRing = new THREE.Mesh(new THREE.TorusGeometry(1.15, 0.055, 8, 48), new THREE.MeshBasicMaterial({ color: '#f4cf82' }))
markerRing.rotation.x = Math.PI / 2
surveyMarker.add(markerRing)
const markerStem = new THREE.Mesh(new THREE.CylinderGeometry(0.025, 0.025, 2.2, 6), new THREE.MeshBasicMaterial({ color: '#f4cf82', transparent: true, opacity: 0.55 }))
markerStem.position.y = 1.1
surveyMarker.add(markerStem)
scene.add(surveyMarker)

function currentSurveyIsland() {
  return islands.find(island => island.userData.name === surveyRoute[surveyIndex])
}
function updateSurveyUI() {
  const mapped = mappedIslands.size
  islandCountReadout.textContent = `${String(mapped).padStart(2, '0')} / 06 MAPPED`
  surveyProgressText.textContent = `${mapped} OF 6 ISLANDS CHARTED`
  surveyProgressBar.style.width = `${(mapped / surveyRoute.length) * 100}%`
  chartCreditsReadout.textContent = String(chartCredits)
  const target = currentSurveyIsland()
  if (target) {
    surveyTarget.textContent = String(target.userData.name).toUpperCase()
    surveyDescription.textContent = 'Find the island and photograph it for the Western Reaches atlas.'
    surveyMarker.visible = true
    surveyMarker.position.set(target.position.x, target.position.y + Number(target.userData.terrainHeight) + 4.2, target.position.z)
  } else {
    surveyTarget.textContent = 'ATLAS COMPLETE'
    surveyDescription.textContent = 'The Western Reaches have been charted. The sky is a little less unknown.'
    surveyPrompt.textContent = 'CONTRACT COMPLETE'
    surveyMarker.visible = false
  }
}
function attemptSurvey() {
  if (!flying) return
  const target = currentSurveyIsland()
  if (!target) return
  const horizontal = Math.hypot(ship.position.x - target.position.x, ship.position.z - target.position.z)
  const vertical = Math.abs(ship.position.y - target.position.y)
  if (horizontal > Number(target.userData.radius) + 8 || vertical > 18) {
    surveyPrompt.textContent = 'TOO FAR AWAY · MOVE CLOSER'
    surveyNoticeUntil = clock.elapsedTime + 2.5
    return
  }
  mappedIslands.add(String(target.userData.name))
  chartCredits += 100
  surveyIndex += 1
  updateSurveyUI()
  surveyPrompt.textContent = surveyIndex < surveyRoute.length ? 'SURVEY RECORDED · +100 CHARTS' : 'ATLAS COMPLETE · +100 CHARTS'
  surveyNoticeUntil = clock.elapsedTime + 2.5
}
updateSurveyUI()

const passengerStatus = document.querySelector<HTMLElement>('#passenger-status')!
const passengerFlightStatus = document.querySelector<HTMLElement>('#passenger-flight-status')!
const passengerFlightDescription = document.querySelector<HTMLElement>('#passenger-flight-description')!
function activePassenger() { return passengerContracts[passengerIndex] || null }
function passengerIsland(name: string) { return islands.find(island => island.userData.name === name) || null }
function updatePassengerUI() {
  const contract = activePassenger()
  if (!contract) {
    passengerStatus.textContent = `ALL FARES DELIVERED · ${passengerDelivered}/3`
    passengerFlightStatus.textContent = 'ROUTE BOARD COMPLETE'
    passengerFlightDescription.textContent = 'Every passenger has reached their destination.'
    return
  }
  if (passengerAboard) {
    passengerStatus.textContent = `DELIVER ${contract.name.toUpperCase()} TO ${contract.to.toUpperCase()}`
    passengerFlightStatus.textContent = `PASSENGER ABOARD · ${contract.name.toUpperCase()}`
    passengerFlightDescription.textContent = `Land at ${contract.to}. Fare: ${contract.reward} charts and ${contract.parts} parts.`
  } else {
    passengerStatus.textContent = `PICK UP ${contract.name.toUpperCase()} AT ${contract.from.toUpperCase()}`
    passengerFlightStatus.textContent = `PICKUP · ${contract.name.toUpperCase()}`
    passengerFlightDescription.textContent = `Land at ${contract.from} and find your passenger. Fare: ${contract.reward} charts and ${contract.parts} parts.`
  }
}
function createPassenger() {
  if (passengerActor) passengerActor.removeFromParent()
  const contract = activePassenger()
  if (!contract) { passengerActor = null; updatePassengerUI(); return }
  const island = passengerIsland(contract.from)
  if (!island) return
  const actor = new THREE.Group()
  const coat = new THREE.Mesh(new THREE.CapsuleGeometry(0.25, 0.58, 3, 7), new THREE.MeshStandardMaterial({ color: '#9a7655', roughness: 0.95 }))
  coat.position.y = 0.68
  actor.add(coat)
  const head = new THREE.Mesh(new THREE.SphereGeometry(0.21, 12, 10), new THREE.MeshStandardMaterial({ color: '#d4ae86', roughness: 0.9 }))
  head.position.y = 1.2
  actor.add(head)
  const scarf = new THREE.Mesh(new THREE.BoxGeometry(0.48, 0.11, 0.18), new THREE.MeshStandardMaterial({ color: '#b76d55', roughness: 0.8 }))
  scarf.position.set(0, 0.95, 0)
  actor.add(scarf)
  actor.position.set(island.position.x - Number(island.userData.radius) * 0.20, island.position.y + 0.2, island.position.z - Number(island.userData.radius) * 0.18)
  scene.add(actor)
  passengerActor = actor
  updatePassengerUI()
}
function boardPassenger() {
  const contract = activePassenger()
  if (!contract || passengerAboard || !passengerActor || !landedIsland || landedIsland.userData.name !== contract.from) return false
  if (passengerActor.position.distanceTo(player.position) > 2.5) return false
  passengerAboard = true
  passengerShipModel = passengerActor
  passengerActor.removeFromParent()
  passengerActor.position.set(-0.35, 0.85, 0.52)
  passengerActor.scale.setScalar(0.72)
  ship.add(passengerActor)
  passengerActor = null
  explorePrompt.textContent = `${contract.name.toUpperCase()} BOARDED · TAKE THEM TO ${contract.to.toUpperCase()}`
  updatePassengerUI()
  return true
}
function deliverPassenger() {
  const contract = activePassenger()
  if (!contract || !passengerAboard || !landedIsland || landedIsland.userData.name !== contract.to) return
  passengerAboard = false
  passengerDelivered += 1
  chartCredits += contract.reward
  salvageParts += contract.parts
  passengerShipModel?.removeFromParent()
  passengerShipModel = null
  passengerIndex += 1
  partsCountReadout.textContent = String(salvageParts)
  chartCreditsReadout.textContent = String(chartCredits)
  explorePrompt.textContent = `FARE DELIVERED · +${contract.reward} CHARTS · +${contract.parts} PARTS`
  createPassenger()
}
const upgradeEngineButton = document.querySelector<HTMLButtonElement>('#upgrade-engine')!
const player = new THREE.Group()
const playerBody = new THREE.Mesh(new THREE.CapsuleGeometry(0.32, 0.78, 4, 8), new THREE.MeshStandardMaterial({ color: '#bd8b5d', roughness: 0.9 }))
playerBody.position.y = 0.86
player.add(playerBody)
const playerPack = new THREE.Mesh(new THREE.BoxGeometry(0.42, 0.48, 0.22), darkTimber)
playerPack.position.set(0, 0.92, -0.27)
player.add(playerPack)
const playerHead = new THREE.Mesh(new THREE.SphereGeometry(0.25, 12, 10), new THREE.MeshStandardMaterial({ color: '#d5b18a', roughness: 0.9 }))
playerHead.position.y = 1.62
player.add(playerHead)
scene.add(player)
player.visible = false
let exploring = false
let landedIsland: THREE.Group | null = null
let salvageCollected = 0
let salvageParts = 0
let engineLevel = 0
createPassenger()

function findLandingIsland() {
  return islands.find(island => {
    const dx = ship.position.x - island.position.x
    const dz = ship.position.z - island.position.z
    return Math.hypot(dx, dz) < Number(island.userData.radius) * 0.62 &&
      Math.abs(ship.position.y - (island.position.y + 2.5)) < 1.5
  }) || null
}
function landOnIsland() {
  const island = findLandingIsland()
  if (!island || !flying) return
  landedIsland = island
  flying = false
  exploring = true
  velocity.set(0, 0, 0)
  ship.position.set(island.position.x + Number(island.userData.radius) * 0.72, island.position.y + 1.15, island.position.z + Number(island.userData.radius) * 0.12)
  ship.userData.baseY = ship.position.y
  player.position.set(island.position.x - Number(island.userData.radius) * 0.42, island.position.y + 0.2, island.position.z - Number(island.userData.radius) * 0.28)
  player.visible = true
  world.classList.remove('flight-mode')
  world.classList.add('explore-mode')
  flightHud.style.display = 'none'
  landButton.style.display = 'none'
  onfootHud.style.display = 'block'
  exploreLocation.textContent = String(island.userData.name).toUpperCase()
  explorePrompt.textContent = 'WASD MOVE · SHIFT SPRINT · DRAG TO LOOK · E INTERACT'
  deliverPassenger()
  controls.enabled = false
  camera.position.set(player.position.x + 5, player.position.y + 5, player.position.z + 7)
  camera.lookAt(player.position.clone().add(new THREE.Vector3(0, 1, 0)))
}
function returnToShip() {
  if (!exploring) return
  exploring = false
  player.visible = false
  world.classList.remove('explore-mode')
  onfootHud.style.display = 'none'
  setFlying(true)
}
function interactOnFoot() {
  if (!exploring) return
  if (boardPassenger()) return
  const nearby = salvageItems.find(item => !item.collected && item.island === landedIsland &&
    item.mesh.getWorldPosition(new THREE.Vector3()).distanceTo(player.position.clone().add(new THREE.Vector3(0, 0.8, 0))) < 1.65)
  if (nearby) {
    nearby.collected = true
    nearby.mesh.visible = false
    salvageCollected += 1
    salvageParts += 2
    salvageCountReadout.textContent = String(salvageCollected)
    partsCountReadout.textContent = String(salvageParts)
    explorePrompt.textContent = 'SALVAGE RECOVERED · +2 AIRSHIP PARTS'
    return
  }
  if (player.position.distanceTo(ship.position) < 2.8) returnToShip()
}
function setFlying(enabled: boolean) {
  flying = enabled
  world.classList.toggle('flight-mode', enabled)
  boardButton.style.display = enabled || exploring ? 'none' : 'block'
  landButton.style.display = enabled && findLandingIsland() ? 'block' : 'none'
  flightHud.style.display = enabled ? 'block' : 'none'
  controls.enabled = !enabled
  if (enabled) {
    velocity.set(0, 0, 0)
    throttle = 0
    verticalSpeed = 0
    camera.position.copy(ship.localToWorld(new THREE.Vector3(-8, 4.2, 0)))
    camera.lookAt(ship.position)
  } else {
    ship.userData.baseY = ship.position.y
    controls.target.copy(ship.position)
  }
}
upgradeEngineButton.addEventListener('click', () => {
  const cost = 6 + engineLevel * 4
  if (engineLevel >= 3) {
    explorePrompt.textContent = 'ENGINE FULLY UPGRADED'
    return
  }
  if (salvageParts < cost) {
    explorePrompt.textContent = `NEED ${cost - salvageParts} MORE AIRSHIP PARTS`
    return
  }
  salvageParts -= cost
  engineLevel += 1
  partsCountReadout.textContent = String(salvageParts)
  upgradeEngineButton.textContent = engineLevel >= 3 ? 'ENGINE FULLY UPGRADED' : `ENGINE MK ${engineLevel + 1} · ${6 + engineLevel * 4} PARTS`
  explorePrompt.textContent = `ENGINE UPGRADED · FLIGHT SPEED +18%`
});
landButton.addEventListener('click', landOnIsland)
document.querySelector<HTMLButtonElement>('#return-ship')!.addEventListener('click', returnToShip)
boardButton.addEventListener('click', () => setFlying(true))
document.querySelector<HTMLButtonElement>('#exit-flight')!.addEventListener('click', () => setFlying(false))

window.addEventListener('keydown', (event) => {
  const key = event.key.toLowerCase()
  if (['w', 'a', 's', 'd', ' ', 'shift', 'e', 'c', 'l', 'f'].includes(key)) event.preventDefault()
  pressed.add(key)
  if (key === 'e' && !event.repeat) {
    if (exploring) interactOnFoot()
    else if (flying) setFlying(false)
    else setFlying(true)
  }
  if (key === 'c' && flying && !event.repeat) chaseView = !chaseView
  if (key === 'f' && flying && !event.repeat) attemptSurvey()
  if (key === 'l' && flying && !event.repeat) landOnIsland()
})
window.addEventListener('keyup', (event) => pressed.delete(event.key.toLowerCase()))
window.addEventListener('blur', () => pressed.clear())

function updateOnFoot(delta: number) {
  if (!landedIsland) return
  const forward = (pressed.has('w') ? 1 : 0) - (pressed.has('s') ? 1 : 0)
  const strafe = (pressed.has('d') ? 1 : 0) - (pressed.has('a') ? 1 : 0)
  const speed = pressed.has('shift') ? 5.2 : 2.8
  // WASD follows the camera's horizontal facing direction.
  const cameraForward = new THREE.Vector3()
  camera.getWorldDirection(cameraForward)
  cameraForward.y = 0
  cameraForward.normalize()
  const cameraRight = new THREE.Vector3().crossVectors(cameraForward, new THREE.Vector3(0, 1, 0)).normalize()
  const direction = cameraForward.multiplyScalar(forward).add(cameraRight.multiplyScalar(strafe))
  if (direction.lengthSq() > 0) {
    direction.normalize().multiplyScalar(speed * delta)
    player.position.add(direction)
    player.rotation.y = Math.atan2(direction.x, direction.z)
  }
  const radius = Number(landedIsland.userData.radius) * 0.78
  const dx = player.position.x - landedIsland.position.x
  const dz = player.position.z - landedIsland.position.z
  if (Math.hypot(dx, dz) > radius) {
    player.position.x -= direction.x
    player.position.z -= direction.z
  }
  player.position.y = landedIsland.position.y + 0.2
  const walkTarget = player.position.clone().add(new THREE.Vector3(0, 0.9, 0))
  const walkOffset = new THREE.Vector3(5, 5 + cameraPitch * 5, 7).applyAxisAngle(new THREE.Vector3(0, 1, 0), cameraYaw)
  camera.position.lerp(walkTarget.clone().add(walkOffset), 1 - Math.exp(-4 * delta))
  camera.lookAt(walkTarget)
  const candidates = salvageItems.filter(item => !item.collected && item.island === landedIsland)
  const near = candidates.some(item => item.mesh.getWorldPosition(new THREE.Vector3()).distanceTo(player.position.clone().add(new THREE.Vector3(0, 0.8, 0))) < 1.65)
  const contract = activePassenger()
  const nearPassenger = !!contract && !passengerAboard && !!passengerActor && contract.from === landedIsland.userData.name && passengerActor.position.distanceTo(player.position) < 2.5
  if (nearPassenger) explorePrompt.textContent = `PASSENGER ${contract!.name.toUpperCase()} · PRESS E TO PICK UP`
  else if (near) explorePrompt.textContent = 'SALVAGE CACHE NEARBY · PRESS E TO COLLECT'
  else if (player.position.distanceTo(ship.position) < 2.8) explorePrompt.textContent = 'PRESS E TO RETURN TO THE SKY-CUTTER'
  else explorePrompt.textContent = 'SEARCH THE MEADOW FOR SALVAGE'
}

function updateFlight(delta: number) {
  const forwardInput = (pressed.has('w') ? 1 : 0) - (pressed.has('s') ? 1 : 0)
  const turnInput = (pressed.has('d') ? 1 : 0) - (pressed.has('a') ? 1 : 0)
  const liftInput = (pressed.has(' ') ? 1 : 0) - (pressed.has('shift') ? 1 : 0)

  throttle = THREE.MathUtils.damp(throttle, forwardInput, 1.15, delta)
  ship.rotation.y -= turnInput * (0.55 + Math.abs(throttle) * 0.48) * delta
  ship.rotation.z = THREE.MathUtils.damp(ship.rotation.z, -turnInput * 0.13 * Math.max(0.25, Math.abs(throttle)), 3.2, delta)

  const forward = new THREE.Vector3(1, 0, 0).applyQuaternion(ship.quaternion)
  const targetVelocity = forward.multiplyScalar(throttle * (6.5 * (1 + engineLevel * 0.18)))
  velocity.lerp(targetVelocity, 1 - Math.exp(-0.8 * delta))
  verticalSpeed = THREE.MathUtils.damp(verticalSpeed, liftInput * 3.2, 1.6, delta)

  const previous = ship.position.clone()
  ship.position.addScaledVector(velocity, delta)
  ship.position.y += verticalSpeed * delta

  // Keep the ship from passing through the main island masses.
  for (const island of islands) {
    const dx = ship.position.x - island.position.x
    const dz = ship.position.z - island.position.z
    const horizontal = Math.hypot(dx, dz)
    const vertical = ship.position.y - island.position.y
    const radius = Number(island.userData.radius) + 2.1
    const halfHeight = Number(island.userData.terrainHeight) + 2.2
    if (horizontal < radius && vertical > -halfHeight && vertical < 0.7) {
      ship.position.copy(previous)
      velocity.multiplyScalar(-0.18)
      break
    }
  }

  landButton.style.display = findLandingIsland() ? 'block' : 'none'

  const target = currentSurveyIsland()
  if (target) {
    surveyMarker.position.set(target.position.x, target.position.y + Number(target.userData.terrainHeight) + 4.2, target.position.z)
    surveyMarker.rotation.y = Math.sin(clock.elapsedTime * 1.2) * 0.12
    const horizontal = Math.hypot(ship.position.x - target.position.x, ship.position.z - target.position.z)
    const vertical = Math.abs(ship.position.y - target.position.y)
    surveyReady = horizontal <= Number(target.userData.radius) + 8 && vertical <= 18
    if (clock.elapsedTime > surveyNoticeUntil) {
      surveyPrompt.textContent = surveyReady ? 'TARGET IN RANGE · PRESS F TO PHOTOGRAPH' : 'FLY CLOSER TO YOUR TARGET'
    }
    surveyPrompt.classList.toggle('ready', surveyReady)
  } else {
    surveyReady = false
  }

  if (chaseView) {
    const offset = new THREE.Vector3(-9.5, 4.5 + cameraPitch * 5, 0)
      .applyQuaternion(ship.quaternion)
      .applyAxisAngle(new THREE.Vector3(0, 1, 0), cameraYaw)
    const desired = ship.position.clone().add(offset)
    camera.position.lerp(desired, 1 - Math.exp(-3.5 * delta))
    camera.lookAt(ship.position.clone().add(new THREE.Vector3(0, 1.1, 0)))
  } else {
    const cockpit = ship.localToWorld(new THREE.Vector3(1.15, 1.05, 0))
    const lookDirection = new THREE.Vector3(1, cameraPitch, 0)
      .normalize()
      .applyAxisAngle(new THREE.Vector3(0, 1, 0), cameraYaw)
      .applyQuaternion(ship.quaternion)
    camera.position.copy(cockpit)
    camera.lookAt(cockpit.clone().add(lookDirection))
  }

  const speed = Math.round(velocity.length() * 12)
  speedReadout.textContent = String(speed)
  altitudeReadout.textContent = String(Math.round(ship.position.y * 100))
}

const clock = new THREE.Clock()
function animate() {
  requestAnimationFrame(animate)
  const delta = Math.min(clock.getDelta(), 0.05)
  const elapsed = clock.elapsedTime
  if (flying) updateFlight(delta)
  else if (exploring) updateOnFoot(delta)
  else controls.update()
  islands.forEach((island, i) => {
    island.position.y = island.userData.baseY + Math.sin(elapsed * 0.55 + i * 1.7) * 0.12
    island.rotation.y = Math.sin(elapsed * 0.12 + i) * 0.012
  })
  if (!flying && !exploring) {
    ship.position.y = ship.userData.baseY + Math.sin(elapsed * 0.8) * 0.16
    ship.rotation.z = Math.sin(elapsed * 0.55) * 0.018
  }
  rotors.forEach((rotor, i) => { rotor.rotation.x = elapsed * (i % 2 ? -10 : 10) })
  salvageItems.forEach((item, i) => {
    if (!item.collected) {
      item.mesh.rotation.y = elapsed * 0.7 + i
      item.mesh.position.y = 0.52 + Math.sin(elapsed * 1.7 + i) * 0.12
    }
  })
  clouds.forEach((cloud, i) => {
    cloud.position.x = cloud.userData.baseX + Math.sin(elapsed * 0.07 + i) * 0.65
    cloud.position.z = cloud.userData.baseZ + Math.cos(elapsed * 0.05 + i) * 0.35
  })
  dust.rotation.y = elapsed * 0.003
  renderer.render(scene, camera)
}
animate()

window.addEventListener('resize', () => {
  camera.aspect = window.innerWidth / window.innerHeight
  camera.updateProjectionMatrix()
  renderer.setSize(window.innerWidth, window.innerHeight)
  renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2))
})
