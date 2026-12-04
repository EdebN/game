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
    <div class="start-screen" id="start-screen">
      <div class="start-card">
        <span class="eyebrow">A SKY-BOUND EXPEDITION</span>
        <h1>THE CLOUD-CHARTIST</h1>
        <p>The Western Reaches have drifted apart. Reconnect the islands, chart the veil, and give the sky its pathways back.</p>
        <button id="start-game">BEGIN EXPEDITION <span>↗</span></button>
        <small> A QUIET EXPLORATION GAME · NO COMBAT · JUST THE SKY</small>
      </div>
    </div>
    <div class="tutorial-card" id="tutorial-card">
      <span class="eyebrow" id="tutorial-step">FIELD GUIDE · 01 / 03</span>
      <strong id="tutorial-title">TAKE THE HELM</strong>
      <p id="tutorial-copy">Board your Sky-Cutter. Use W and S to move, A and D to steer, and Space or Shift to change altitude.</p>
      <button id="tutorial-next">NEXT LESSON <span>↗</span></button>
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
scene.background = new THREE.Color('#b7c9c7')
scene.fog = new THREE.FogExp2('#d8e2d8', 0.014)

const camera = new THREE.PerspectiveCamera(48, window.innerWidth / window.innerHeight, 0.1, 500)
camera.position.set(16, 13, 25)

const renderer = new THREE.WebGLRenderer({ antialias: true, powerPreference: 'high-performance' })
renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2))
renderer.setSize(window.innerWidth, window.innerHeight)
renderer.shadowMap.enabled = true
renderer.shadowMap.type = THREE.PCFSoftShadowMap
renderer.shadowMap.autoUpdate = true
renderer.outputColorSpace = THREE.SRGBColorSpace
renderer.toneMapping = THREE.ACESFilmicToneMapping
renderer.toneMappingExposure = 1.18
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

scene.add(new THREE.HemisphereLight('#edf5ec', '#6d6758', 2.0))
const sun = new THREE.DirectionalLight('#fff0d8', 3.1)
sun.position.set(-24, 34, 18)
sun.castShadow = true
sun.shadow.mapSize.set(3072, 3072)
sun.shadow.camera.left = -35
sun.shadow.camera.right = 35
sun.shadow.camera.top = 35
sun.shadow.camera.bottom = -35
scene.add(sun)

const fill = new THREE.DirectionalLight('#b7d9df', 1.05)
fill.position.set(18, 8, -20)
scene.add(fill)

const rand = (() => {
  let seed = 918273
  return () => {
    seed = (seed * 1664525 + 1013904223) >>> 0
    return seed / 4294967296
  }
})()

const grassMaterials = ['#78915d', '#8fa16b', '#9ba878', '#6d8755', '#a2a878'].map(color =>
  new THREE.MeshStandardMaterial({ color, roughness: 0.96, flatShading: true })
)
const rockMaterials = ['#77766c', '#928878', '#626b68', '#a69a83'].map(color =>
  new THREE.MeshStandardMaterial({ color, roughness: 0.94, flatShading: true })
)
const trunkMaterial = new THREE.MeshStandardMaterial({ color: '#624631', roughness: 0.96 })
const barkLight = new THREE.MeshStandardMaterial({ color: '#98704a', roughness: 0.95 })
const leafMaterials = ['#476b4c', '#638456', '#82975f', '#a2a66e', '#52775b'].map(color =>
  new THREE.MeshStandardMaterial({ color, roughness: 0.98, flatShading: true })
)
const meadowMaterials = ['#b8ad70', '#d1bd7a', '#82945c'].map(color =>
  new THREE.MeshStandardMaterial({ color, roughness: 1 })
)

// Procedural, tileable ground textures keep the islands detailed without external assets.
function makeGroundTexture(kind: 'meadow' | 'stone') {
  const canvas = document.createElement('canvas')
  canvas.width = 512
  canvas.height = 512
  const ctx = canvas.getContext('2d')!
  ctx.fillStyle = kind === 'meadow' ? '#899765' : '#77766c'
  ctx.fillRect(0, 0, 512, 512)
  if (kind === 'meadow') {
    const tones = ['#657d50', '#718653', '#9ba876', '#b0ad7a', '#d0bd83', '#536f4b']
    for (let i = 0; i < 5200; i++) {
      const x = rand() * 512
      const y = rand() * 512
      const size = 1 + rand() * 7
      ctx.globalAlpha = 0.08 + rand() * 0.2
      ctx.fillStyle = tones[Math.floor(rand() * tones.length)]
      ctx.beginPath()
      ctx.ellipse(x, y, size * (0.7 + rand()), size * 0.45, rand() * Math.PI, 0, Math.PI * 2)
      ctx.fill()
    }
    ctx.globalAlpha = 0.22
    for (let i = 0; i < 950; i++) {
      const x = rand() * 512
      const y = rand() * 512
      ctx.strokeStyle = i % 3 === 0 ? '#d1c78e' : '#435f3e'
      ctx.lineWidth = 0.7 + rand() * 1.1
      ctx.beginPath()
      ctx.moveTo(x, y + 4)
      ctx.quadraticCurveTo(x + (rand() - 0.5) * 5, y - 2, x + (rand() - 0.5) * 8, y - 7 - rand() * 7)
      ctx.stroke()
    }
  } else {
    const bands = ['#5e625e', '#888477', '#a09682', '#686d68', '#a99c83']
    for (let i = 0; i < 46; i++) {
      const y = i * 12 + rand() * 7
      ctx.globalAlpha = 0.12 + rand() * 0.2
      ctx.strokeStyle = bands[Math.floor(rand() * bands.length)]
      ctx.lineWidth = 1 + rand() * 5
      ctx.beginPath()
      ctx.moveTo(0, y)
      ctx.bezierCurveTo(130, y + (rand() - 0.5) * 24, 360, y + (rand() - 0.5) * 24, 512, y + (rand() - 0.5) * 12)
      ctx.stroke()
    }
    for (let i = 0; i < 6500; i++) {
      ctx.globalAlpha = 0.08 + rand() * 0.2
      ctx.fillStyle = i % 2 ? '#d0c4aa' : '#353d3b'
      const size = 0.5 + rand() * 2.5
      ctx.fillRect(rand() * 512, rand() * 512, size, size)
    }
  }
  ctx.globalAlpha = 1
  const texture = new THREE.CanvasTexture(canvas)
  texture.colorSpace = THREE.SRGBColorSpace
  texture.wrapS = THREE.RepeatWrapping
  texture.wrapT = THREE.RepeatWrapping
  texture.anisotropy = 8
  texture.needsUpdate = true
  return texture
}
const meadowTexture = makeGroundTexture('meadow')
meadowTexture.repeat.set(3, 3)
const cliffTexture = makeGroundTexture('stone')
cliffTexture.repeat.set(1, 1)
const cliffMaterials = rockMaterials.map(material => {
  const textured = material.clone()
  textured.map = cliffTexture
  textured.needsUpdate = true
  return textured
})

// Two crossed, gently curved ribbons make each instanced grass blade visible from every angle.
const bladeA = new THREE.PlaneGeometry(0.11, 0.42, 1, 2)
bladeA.translate(0, 0.21, 0)
const bladeB = bladeA.clone()
bladeB.rotateY(Math.PI / 2)
const bladePositions = [...bladeA.attributes.position.array, ...bladeB.attributes.position.array]
const bladeIndices = [
  ...Array.from(bladeA.index!.array),
  ...Array.from(bladeB.index!.array, index => index + bladeA.attributes.position.count)
]
const grassBladeGeometry = new THREE.BufferGeometry()
grassBladeGeometry.setAttribute('position', new THREE.Float32BufferAttribute(bladePositions, 3))
grassBladeGeometry.setIndex(bladeIndices)
grassBladeGeometry.computeVertexNormals()
const grassBladeMaterial = new THREE.MeshStandardMaterial({ color: '#ffffff', roughness: 1, side: THREE.DoubleSide, vertexColors: true })

const islands: THREE.Group[] = []
const waterfallStreams: THREE.Group[] = []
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

  const segments = 34 + Math.floor(rand() * 9)
  const points: THREE.Vector2[] = []
  for (let i = 0; i < segments; i++) {
    const angle = (i / segments) * Math.PI * 2
    const r = radius * (0.83 + rand() * 0.24)
    points.push(new THREE.Vector2(Math.cos(angle) * r, Math.sin(angle) * r))
  }

  const topVertices: number[] = []
  const topColors: number[] = []
  const topUvs: number[] = []
  const topIndices: number[] = []
  const ringsOnTop = 9
  const meadowPalette = [new THREE.Color('#91a56b'), new THREE.Color('#82985f'), new THREE.Color('#a4aa78'), new THREE.Color('#728b58')]
  for (let ring = 0; ring <= ringsOnTop; ring++) {
    const t = ring / ringsOnTop
    for (let i = 0; i < segments; i++) {
      const p = points[i]
      const angle = Math.atan2(p.y, p.x)
      const wobble = 1 + Math.sin(angle * 3 + ring * 0.7) * 0.035 + (rand() - 0.5) * 0.035
      const rr = radius * t * (0.82 + (p.length() / radius) * 0.18) * wobble
      const broadRise = Math.sin(t * Math.PI) * 0.16
      const y = 0.1 + broadRise + (rand() - 0.5) * (0.05 + t * 0.09)
      topVertices.push(Math.cos(angle) * rr, y, Math.sin(angle) * rr)
      topUvs.push((Math.cos(angle) * rr / radius + 1) * 0.5, (Math.sin(angle) * rr / radius + 1) * 0.5)
      const c = meadowPalette[Math.floor(rand() * meadowPalette.length)].clone().multiplyScalar(0.94 + rand() * 0.12)
      topColors.push(c.r, c.g, c.b)
    }
  }
  for (let ring = 0; ring < ringsOnTop; ring++) {
    for (let i = 0; i < segments; i++) {
      const a = ring * segments + i
      const b = ring * segments + ((i + 1) % segments)
      const c = (ring + 1) * segments + i
      const d = (ring + 1) * segments + ((i + 1) % segments)
      topIndices.push(a, b, c, b, d, c)
    }
  }
  const topCenter = topVertices.length / 3
  topVertices.push(0, 0.13, 0)
  topUvs.push(0.5, 0.5)
  topColors.push(0.56, 0.64, 0.42)
  for (let i = 0; i < segments; i++) topIndices.push(topCenter, (i + 1) % segments, i)
  const topGeometry = new THREE.BufferGeometry()
  topGeometry.setAttribute('position', new THREE.Float32BufferAttribute(topVertices, 3))
  topGeometry.setAttribute('color', new THREE.Float32BufferAttribute(topColors, 3))
  topGeometry.setAttribute('uv', new THREE.Float32BufferAttribute(topUvs, 2))
  topGeometry.setIndex(topIndices)
  topGeometry.computeVertexNormals()
  const top = new THREE.Mesh(topGeometry, new THREE.MeshStandardMaterial({ map: meadowTexture, vertexColors: true, roughness: 1, flatShading: false }))
  top.rotation.x = 0
  top.receiveShadow = true
  top.castShadow = true
  island.add(top)

  // Dense, individually lit grass blades give the meadow a real surface silhouette.
  const grassCount = 1150
  const grass = new THREE.InstancedMesh(grassBladeGeometry, grassBladeMaterial, grassCount)
  const grassDummy = new THREE.Object3D()
  const grassTint = new THREE.Color()
  for (let blade = 0; blade < grassCount; blade++) {
    const angle = rand() * Math.PI * 2
    const distance = Math.sqrt(rand()) * radius * 0.91
    const gx = Math.cos(angle) * distance
    const gz = Math.sin(angle) * distance
    const terrainY = 0.13 + Math.sin((distance / radius) * Math.PI) * 0.13
    grassDummy.position.set(gx, terrainY + 0.035, gz)
    grassDummy.rotation.set((rand() - 0.5) * 0.16, rand() * Math.PI, (rand() - 0.5) * 0.16)
    const height = 0.72 + rand() * 0.9
    grassDummy.scale.set(0.72 + rand() * 0.72, height, 0.72 + rand() * 0.72)
    grassDummy.updateMatrix()
    grass.setMatrixAt(blade, grassDummy.matrix)
    grassTint.setHSL(0.22 + rand() * 0.055, 0.24 + rand() * 0.24, 0.27 + rand() * 0.13)
    grass.setColorAt(blade, grassTint)
  }
  grass.instanceMatrix.needsUpdate = true
  if (grass.instanceColor) grass.instanceColor.needsUpdate = true
  grass.frustumCulled = true
  island.add(grass)

  const rings = 5
  const rockVertices: number[] = []
  const rockUvs: number[] = []
  const rockIndices: number[] = []
  const ringRadii = [1.0, 0.96, 0.82, 0.68, 0.46, 0.25]
  const ringY = [0.02, -0.28, -height * 0.30, -height * 0.58, -height * 0.84, -height]
  const actualRings = ringRadii.length
  for (let ring = 0; ring < actualRings; ring++) {
    for (let i = 0; i < segments; i++) {
      const p = points[i]
      const wobble = 0.88 + rand() * 0.22
      rockVertices.push(
        p.x * ringRadii[ring] * wobble,
        ringY[ring] + (rand() - 0.5) * (ring === 0 ? 0.12 : 0.35),
        p.y * ringRadii[ring] * wobble
      )
      rockUvs.push((i / segments) * 3, ring / (actualRings - 1) * 2)
    }
  }
  for (let ring = 0; ring < actualRings - 1; ring++) {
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
  rockUvs.push(1.5, 1.95)
  const bottomRingStart = (actualRings - 1) * segments
  for (let i = 0; i < segments; i++) {
    const current = bottomRingStart + i
    const next = bottomRingStart + ((i + 1) % segments)
    rockIndices.push(bottomCenter, current, next)
  }

  const rockGeometry = new THREE.BufferGeometry()
  rockGeometry.setAttribute('position', new THREE.Float32BufferAttribute(rockVertices, 3))
  rockGeometry.setAttribute('uv', new THREE.Float32BufferAttribute(rockUvs, 2))
  rockGeometry.setIndex(rockIndices)
  rockGeometry.computeVertexNormals()
  const rock = new THREE.Mesh(rockGeometry, cliffMaterials[Math.floor(rand() * cliffMaterials.length)])
  rock.castShadow = true
  rock.receiveShadow = true
  island.add(rock)

  // A few exposed stone shelves break up the underside silhouette.
  for (let i = 0; i < 10; i++) {
    const a = rand() * Math.PI * 2
    const r = radius * (0.58 + rand() * 0.30)
    const size = 0.28 + rand() * 0.62
    const stone = new THREE.Mesh(
      new THREE.DodecahedronGeometry(size, 1),
      rockMaterials[Math.floor(rand() * rockMaterials.length)]
    )
    stone.position.set(Math.cos(a) * r, -height * (0.24 + rand() * 0.62), Math.sin(a) * r)
    stone.scale.set(1.25 + rand() * 0.5, 0.65 + rand() * 0.55, 0.9 + rand() * 0.45)
    stone.rotation.set(rand() * 0.7, rand() * Math.PI, rand() * 0.7)
    stone.castShadow = true
    stone.receiveShadow = true
    island.add(stone)
  }
  // Thin exposed strata make the underside read as layered stone, not a single lump.
  for (let layer = 0; layer < 3; layer++) {
    const ledge = new THREE.Mesh(
      new THREE.TorusGeometry(radius * (0.60 - layer * 0.09), 0.12 + layer * 0.035, 5, 18),
      rockMaterials[(layer + 1) % rockMaterials.length]
    )
    ledge.position.y = -height * (0.34 + layer * 0.22)
    ledge.rotation.x = Math.PI / 2 + (rand() - 0.5) * 0.16
    ledge.scale.set(1, 0.76, 1)
    island.add(ledge)
  }

  // Orchard trees with tapered trunks, visible roots and layered, wind-shaped crowns.
  for (let i = 0; i < treeCount; i++) {
    const a = rand() * Math.PI * 2
    const r = Math.sqrt(rand()) * radius * 0.66
    const tx = Math.cos(a) * r
    const tz = Math.sin(a) * r
    const trunkHeight = 0.92 + rand() * 0.72
    const lean = (rand() - 0.5) * 0.28
    const trunk = new THREE.Mesh(new THREE.CylinderGeometry(0.065, 0.15, trunkHeight, 9, 3), trunkMaterial)
    trunk.position.set(tx + lean * 0.35, 0.13 + trunkHeight / 2, tz)
    trunk.rotation.z = lean
    trunk.castShadow = true
    trunk.receiveShadow = true
    island.add(trunk)
    for (let root = 0; root < 3; root++) {
      const ra = a + root * Math.PI * 2 / 3 + rand() * 0.3
      const rootMesh = new THREE.Mesh(new THREE.CylinderGeometry(0.018, 0.075, 0.48, 6), trunkMaterial)
      rootMesh.position.set(tx + Math.cos(ra) * 0.19, 0.22, tz + Math.sin(ra) * 0.19)
      rootMesh.rotation.z = Math.cos(ra) * 0.62
      rootMesh.rotation.x = Math.sin(ra) * 0.62
      island.add(rootMesh)
    }
    const crown = new THREE.Group()
    crown.position.set(tx + lean, 0.15 + trunkHeight, tz)
    const crownSize = 0.48 + rand() * 0.3
    const crownLayers = [
      { x: 0, y: 0.12, z: 0, scale: [1.05, 0.82, 0.98] },
      { x: -0.34, y: -0.08, z: 0.08, scale: [0.76, 0.78, 0.82] },
      { x: 0.32, y: 0.02, z: -0.12, scale: [0.82, 0.78, 0.76] },
      { x: 0.02, y: 0.42, z: 0.05, scale: [0.76, 0.82, 0.78] },
      { x: 0.08, y: -0.24, z: -0.34, scale: [0.7, 0.66, 0.72] }
    ]
    for (const layer of crownLayers) {
      const foliage = new THREE.Mesh(new THREE.IcosahedronGeometry(crownSize, 2), leafMaterials[Math.floor(rand() * leafMaterials.length)])
      foliage.position.set(layer.x * crownSize, layer.y * crownSize, layer.z * crownSize)
      foliage.scale.set(layer.scale[0], layer.scale[1], layer.scale[2])
      foliage.rotation.set(rand() * 0.25, rand() * Math.PI, rand() * 0.2)
      foliage.castShadow = true
      foliage.receiveShadow = true
      crown.add(foliage)
    }
    // Fine outer leaf clusters break the silhouette without turning it into a sphere.
    for (let leaf = 0; leaf < 4; leaf++) {
      const la = leaf * Math.PI * 0.5 + rand() * 0.35
      const sprig = new THREE.Mesh(new THREE.IcosahedronGeometry(crownSize * 0.32, 1), leafMaterials[Math.floor(rand() * leafMaterials.length)])
      sprig.position.set(Math.cos(la) * crownSize * 0.72, (rand() - 0.5) * crownSize * 0.7, Math.sin(la) * crownSize * 0.72)
      sprig.scale.set(1.2, 0.85, 1.05)
      crown.add(sprig)
    }
    island.add(crown)
  }

  // A worn, gently winding flagstone path leads from the island's landmark toward its rim.
  const pathAngle = rand() * Math.PI * 2
  const pathPoints = [
    new THREE.Vector3(-Math.cos(pathAngle) * radius * 0.12, 0.19, -Math.sin(pathAngle) * radius * 0.12),
    new THREE.Vector3(-Math.cos(pathAngle) * radius * 0.02 + Math.sin(pathAngle) * 0.22, 0.19, -Math.sin(pathAngle) * radius * 0.02 - Math.cos(pathAngle) * 0.22),
    new THREE.Vector3(Math.cos(pathAngle) * radius * 0.25, 0.19, Math.sin(pathAngle) * radius * 0.25),
    new THREE.Vector3(Math.cos(pathAngle) * radius * 0.66, 0.19, Math.sin(pathAngle) * radius * 0.66)
  ]
  const pathCurve = new THREE.CatmullRomCurve3(pathPoints)
  const pathStone = new THREE.MeshStandardMaterial({ color: '#a69b83', roughness: 1, flatShading: true })
  const pathShadow = new THREE.MeshStandardMaterial({ color: '#6d6c5d', roughness: 1 })
  for (let stoneIndex = 0; stoneIndex < 25; stoneIndex++) {
    const t = stoneIndex / 24
    const point = pathCurve.getPoint(t)
    const tangent = pathCurve.getTangent(t)
    const slab = new THREE.Mesh(
      new THREE.CylinderGeometry(0.18 + rand() * 0.1, 0.2 + rand() * 0.1, 0.075, 6 + Math.floor(rand() * 3)),
      stoneIndex % 4 === 0 ? pathShadow : pathStone
    )
    slab.position.copy(point)
    slab.position.x += (rand() - 0.5) * 0.18
    slab.position.z += (rand() - 0.5) * 0.18
    slab.rotation.y = Math.atan2(tangent.x, tangent.z) + (rand() - 0.5) * 0.55
    slab.rotation.x = (rand() - 0.5) * 0.12
    slab.scale.set(1.25 + rand() * 0.5, 1, 0.78 + rand() * 0.38)
    slab.receiveShadow = true
    island.add(slab)
  }

  // Meadow flowers grow in small, varied patches rather than a uniform scatter.
  for (let i = 0; i < 28; i++) {
    const a = rand() * Math.PI * 2
    const r = Math.sqrt(rand()) * radius * 0.78
    const flower = new THREE.Group()
    flower.position.set(Math.cos(a) * r, 0.18, Math.sin(a) * r)
    const stem = new THREE.Mesh(new THREE.CylinderGeometry(0.012, 0.018, 0.22, 5), leafMaterials[0])
    stem.position.y = 0.1
    flower.add(stem)
    const bloom = new THREE.Mesh(new THREE.SphereGeometry(0.075, 7, 6), meadowMaterials[Math.floor(rand() * meadowMaterials.length)])
    bloom.position.y = 0.23
    flower.add(bloom)
    island.add(flower)
  }

  // Salvage caches tucked into the meadow.
  for (let i = 0; i < 3; i++) {
    const angle = (i / 3) * Math.PI * 2 + rand() * 0.6
    const distance = radius * (0.28 + rand() * 0.28)
    const cache = new THREE.Group()
    cache.position.set(Math.cos(angle) * distance, 0.52, Math.sin(angle) * distance)
    const crystal = new THREE.Mesh(new THREE.OctahedronGeometry(0.28, 1), new THREE.MeshPhysicalMaterial({ color: '#b9dfca', emissive: '#315d51', emissiveIntensity: 0.55, metalness: 0.18, roughness: 0.12, transmission: 0.18, transparent: true, opacity: 0.94 }))
    crystal.scale.set(0.8, 1.55, 0.8)
    cache.add(crystal)
    const ring = new THREE.Mesh(new THREE.TorusGeometry(0.34, 0.045, 8, 24), new THREE.MeshStandardMaterial({ color: '#c29a5d', metalness: 0.68, roughness: 0.28 }))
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

  // A landmark gives every island a readable silhouette and a reason to explore it.
  const landmark = new THREE.Group()
  landmark.position.set(0, 0.22, 0)
  const stoneBase = new THREE.Mesh(new THREE.CylinderGeometry(1.05, 1.22, 0.28, 9), rockMaterials[1])
  stoneBase.position.y = 0.18
  stoneBase.castShadow = true
  landmark.add(stoneBase)
  const warmWindow = new THREE.MeshStandardMaterial({ color: '#f4d99a', emissive: '#d89b4b', emissiveIntensity: 0.42, roughness: 0.38 })
  const landmarkStone = new THREE.MeshStandardMaterial({ color: '#b7aa8c', roughness: 0.94, flatShading: true })
  const landmarkWood = new THREE.MeshStandardMaterial({ color: '#805438', roughness: 0.82 })
  const landmarkMetal = new THREE.MeshStandardMaterial({ color: '#c39a58', metalness: 0.62, roughness: 0.34 })
  const landmarkCanvas = new THREE.MeshStandardMaterial({ color: '#e9d9b8', roughness: 0.94, side: THREE.DoubleSide })
  const cottageTimber = new THREE.MeshStandardMaterial({ color: '#98704a', roughness: 0.95 })
  const darkRoof = new THREE.MeshStandardMaterial({ color: '#665044', roughness: 0.9 })
  const addWindow = (x: number, y: number, z: number, w = 0.18, h = 0.3) => {
    const frameDepth = 0.075
    const framePieces = [
      { x: x - w / 2 - 0.045, y, width: 0.07, height: h + 0.14 },
      { x: x + w / 2 + 0.045, y, width: 0.07, height: h + 0.14 },
      { x, y: y - h / 2 - 0.045, width: w + 0.16, height: 0.07 },
      { x, y: y + h / 2 + 0.045, width: w + 0.16, height: 0.07 }
    ]
    for (const piece of framePieces) {
      const trim = new THREE.Mesh(new THREE.BoxGeometry(piece.width, piece.height, frameDepth), landmarkWood)
      trim.position.set(piece.x, piece.y, z + 0.025)
      landmark.add(trim)
    }
    const pane = new THREE.Mesh(new THREE.BoxGeometry(w, h, 0.045), warmWindow)
    pane.position.set(x, y, z)
    landmark.add(pane)
  }
  if (name === 'Morrow Isle') {
    // The hub's old chart-house: landmarkWood frame, steep roof and a lit upper window.
    const house = new THREE.Mesh(new THREE.BoxGeometry(1.85, 1.35, 1.45), landmarkWood)
    house.position.y = 1.0
    house.castShadow = true
    landmark.add(house)
    const roof = new THREE.Mesh(new THREE.ConeGeometry(1.42, 1.05, 4), darkRoof)
    roof.position.set(0, 2.18, 0)
    roof.rotation.y = Math.PI / 4
    roof.castShadow = true
    landmark.add(roof)
    addWindow(0, 1.12, 0.74, 0.32, 0.42)
    addWindow(-0.58, 0.96, 0.735, 0.2, 0.28)
    // Recessed front door, stone step and timber corner posts.
    const door = new THREE.Mesh(new THREE.BoxGeometry(0.34, 0.72, 0.07), darkRoof)
    door.position.set(0, 0.48, 0.755)
    landmark.add(door)
    for (const side of [-1, 1]) {
      const jamb = new THREE.Mesh(new THREE.BoxGeometry(0.065, 0.82, 0.085), landmarkWood)
      jamb.position.set(side * 0.205, 0.52, 0.79)
      landmark.add(jamb)
    }
    const lintel = new THREE.Mesh(new THREE.BoxGeometry(0.47, 0.07, 0.085), landmarkWood)
    lintel.position.set(0, 0.93, 0.79)
    landmark.add(lintel)
    const knob = new THREE.Mesh(new THREE.SphereGeometry(0.035, 8, 6), landmarkMetal)
    knob.position.set(0.11, 0.48, 0.81)
    landmark.add(knob)
    const step = new THREE.Mesh(new THREE.BoxGeometry(0.58, 0.12, 0.3), landmarkStone)
    step.position.set(0, 0.12, 0.91)
    landmark.add(step)
    for (const x of [-0.83, 0.83]) {
      const post = new THREE.Mesh(new THREE.BoxGeometry(0.13, 1.42, 0.14), landmarkWood)
      post.position.set(x, 1.0, 0.75)
      landmark.add(post)
    }
    const eave = new THREE.Mesh(new THREE.BoxGeometry(2.05, 0.12, 1.62), landmarkWood)
    eave.position.y = 1.72
    landmark.add(eave)
    // Two pitched roof planes make the roofline read clearly from a distance.
    for (const side of [-1, 1]) {
      const roofPlane = new THREE.Mesh(new THREE.BoxGeometry(1.05, 0.09, 1.62), darkRoof)
      roofPlane.position.set(side * 0.43, 2.25, 0)
      roofPlane.rotation.z = side * -0.48
      roofPlane.castShadow = true
      landmark.add(roofPlane)
    }
    const sign = new THREE.Mesh(new THREE.BoxGeometry(0.9, 0.24, 0.08), landmarkMetal)
    sign.position.set(0, 0.55, 0.79)
    landmark.add(sign)
    const chimney = new THREE.Mesh(new THREE.CylinderGeometry(0.12, 0.14, 0.85, 7), landmarkStone)
    chimney.position.set(0.56, 2.1, -0.3)
    landmark.add(chimney)
  } else if (name === 'The Lantern') {
    const tower = new THREE.Mesh(new THREE.CylinderGeometry(0.42, 0.72, 3.3, 9), landmarkStone)
    tower.position.y = 1.85
    tower.castShadow = true
    landmark.add(tower)
    const gallery = new THREE.Mesh(new THREE.CylinderGeometry(0.78, 0.78, 0.18, 9), landmarkMetal)
    gallery.position.y = 3.25
    landmark.add(gallery)
    const galleryRail = new THREE.Mesh(new THREE.TorusGeometry(0.76, 0.035, 6, 24), landmarkMetal)
    galleryRail.position.y = 3.58
    landmark.add(galleryRail)
    for (let i = 0; i < 12; i++) {
      const a = i / 12 * Math.PI * 2
      const baluster = new THREE.Mesh(new THREE.CylinderGeometry(0.018, 0.022, 0.34, 5), landmarkMetal)
      baluster.position.set(Math.cos(a) * 0.76, 3.42, Math.sin(a) * 0.76)
      landmark.add(baluster)
    }
    for (let i = 0; i < 4; i++) {
      const slit = new THREE.Mesh(new THREE.BoxGeometry(0.12, 0.48, 0.045), darkRoof)
      const a = i * Math.PI / 2
      slit.position.set(Math.cos(a) * 0.45, 2.1, Math.sin(a) * 0.45)
      slit.lookAt(0, 2.1, 0)
      landmark.add(slit)
    }
    const lamp = new THREE.Mesh(new THREE.OctahedronGeometry(0.52, 1), warmWindow)
    lamp.position.y = 3.82
    landmark.add(lamp)
    const cap = new THREE.Mesh(new THREE.ConeGeometry(0.68, 0.72, 9), darkRoof)
    cap.position.y = 4.42
    landmark.add(cap)
  } else if (name === 'Fernwake') {
    const mill = new THREE.Mesh(new THREE.CylinderGeometry(0.48, 0.72, 2.25, 8), landmarkStone)
    mill.position.y = 1.28
    mill.castShadow = true
    landmark.add(mill)
    const millDoor = new THREE.Mesh(new THREE.BoxGeometry(0.32, 0.62, 0.07), darkRoof)
    millDoor.position.set(0, 0.42, 0.66)
    landmark.add(millDoor)
    const millDoorFrame = new THREE.Mesh(new THREE.BoxGeometry(0.42, 0.72, 0.07), landmarkWood)
    millDoorFrame.position.set(0, 0.45, 0.68)
    landmark.add(millDoorFrame)
    const hub = new THREE.Mesh(new THREE.SphereGeometry(0.18, 10, 8), landmarkMetal)
    hub.position.set(0, 2.55, 0.48)
    landmark.add(hub)
    for (let i = 0; i < 4; i++) {
      const sail = new THREE.Group()
      sail.position.set(0, 2.55, 0.48)
      sail.rotation.z = i * Math.PI / 2
      const blade = new THREE.Mesh(new THREE.BoxGeometry(0.22, 1.55, 0.07), landmarkCanvas)
      blade.position.y = 0.78
      sail.add(blade)
      const spar = new THREE.Mesh(new THREE.BoxGeometry(0.045, 1.7, 0.08), landmarkWood)
      spar.position.y = 0.78
      sail.add(spar)
      const brace = new THREE.Mesh(new THREE.BoxGeometry(0.06, 0.9, 0.085), landmarkMetal)
      brace.position.set(0.1, 0.8, 0.045)
      brace.rotation.z = -0.38
      sail.add(brace)
      landmark.add(sail)
    }
  } else if (name === 'Old Crown') {
    for (let i = 0; i < 5; i++) {
      const pillar = new THREE.Mesh(new THREE.CylinderGeometry(0.2, 0.25, 2.5 + (i % 2) * 0.45, 7), landmarkStone)
      const a = i / 5 * Math.PI * 2
      pillar.position.set(Math.cos(a) * 0.95, 1.4, Math.sin(a) * 0.95)
      pillar.castShadow = true
      landmark.add(pillar)
      const capital = new THREE.Mesh(new THREE.BoxGeometry(0.62, 0.18, 0.62), rockMaterials[2])
      capital.position.set(pillar.position.x, pillar.position.y + 1.25 + (i % 2) * 0.22, pillar.position.z)
      landmark.add(capital)
    }
    const brokenLintel = new THREE.Mesh(new THREE.BoxGeometry(2.5, 0.24, 0.28), landmarkStone)
    brokenLintel.position.set(0, 2.65, 0)
    brokenLintel.rotation.z = -0.12
    landmark.add(brokenLintel)
    const altar = new THREE.Mesh(new THREE.BoxGeometry(0.9, 0.62, 0.72), rockMaterials[1])
    altar.position.set(0, 0.48, 0)
    landmark.add(altar)
    const altarTop = new THREE.Mesh(new THREE.BoxGeometry(1.12, 0.12, 0.88), landmarkStone)
    altarTop.position.y = 0.85
    landmark.add(altarTop)
    for (let i = 0; i < 3; i++) {
      const fallen = new THREE.Mesh(new THREE.BoxGeometry(0.85 + i * 0.2, 0.18, 0.22), landmarkStone)
      fallen.position.set(-0.9 + i * 0.72, 0.18, -0.72 + i * 0.22)
      fallen.rotation.z = (i - 1) * 0.16
      landmark.add(fallen)
    }
  } else if (name === 'Little Haven') {
    for (let i = 0; i < 3; i++) {
      const hut = new THREE.Group()
      hut.position.set((i - 1) * 1.0, 0.1, (i % 2) * 0.9 - 0.35)
      const body = new THREE.Mesh(new THREE.BoxGeometry(0.78, 0.72, 0.72), i === 1 ? landmarkWood : barkLight)
      body.position.y = 0.52
      hut.add(body)
      const roof = new THREE.Mesh(new THREE.ConeGeometry(0.72, 0.72, 4), i === 1 ? darkRoof : landmarkWood)
      roof.position.y = 1.24
      roof.rotation.y = Math.PI / 4
      roof.castShadow = true
      hut.add(roof)
      const roofRidge = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.08, 1.05), landmarkMetal)
      roofRidge.position.y = 1.61
      hut.add(roofRidge)
      const door = new THREE.Mesh(new THREE.BoxGeometry(0.2, 0.42, 0.045), darkRoof)
      door.position.set(0.18, 0.31, 0.38)
      hut.add(door)
      const chimney = new THREE.Mesh(new THREE.BoxGeometry(0.16, 0.5, 0.16), landmarkStone)
      chimney.position.set(-0.23, 1.45, -0.16)
      hut.add(chimney)
      const chimneyCap = new THREE.Mesh(new THREE.BoxGeometry(0.24, 0.07, 0.24), landmarkMetal)
      chimneyCap.position.set(-0.23, 1.72, -0.16)
      hut.add(chimneyCap)
      addWindow((i - 1) * 1.0, 0.55, (i % 2) * 0.9 + 0.03, 0.16, 0.22)
      landmark.add(hut)
    }
  } else {
    const plinth = new THREE.Mesh(new THREE.CylinderGeometry(1.0, 1.25, 0.45, 8), landmarkStone)
    plinth.position.y = 0.38
    landmark.add(plinth)
    const column = new THREE.Mesh(new THREE.CylinderGeometry(0.16, 0.23, 2.6, 8), landmarkMetal)
    column.position.y = 1.8
    landmark.add(column)
    const armillary = new THREE.Group()
    armillary.position.y = 3.15
    for (let i = 0; i < 3; i++) {
      const ring = new THREE.Mesh(new THREE.TorusGeometry(0.78 + i * 0.12, 0.035, 6, 32), landmarkMetal)
      ring.rotation.set(i * 0.7, i * 0.9, i * 0.45)
      armillary.add(ring)
    }
    for (let i = 0; i < 8; i++) {
      const marker = new THREE.Mesh(new THREE.SphereGeometry(0.045, 7, 5), warmWindow)
      const a = i / 8 * Math.PI * 2
      marker.position.set(Math.cos(a) * 0.92, Math.sin(a) * 0.92, 0)
      armillary.add(marker)
    }
    const star = new THREE.Mesh(new THREE.IcosahedronGeometry(0.25, 1), warmWindow)
    armillary.add(star)
    landmark.add(armillary)
  }
  // Architecture is deliberately oversized enough to read as a destination from the air.
  landmark.scale.setScalar(1.55)
  island.add(landmark)

  // A broken, pale-stone footpath leads from the island's landing edge to its landmark.
  const pathMaterial = new THREE.MeshStandardMaterial({ color: '#c7b991', roughness: 1, flatShading: true })
  for (let i = 0; i < 11; i++) {
    const t = (i + 1) / 12
    const stone = new THREE.Mesh(new THREE.CylinderGeometry(0.22 + rand() * 0.12, 0.28, 0.07, 6), pathMaterial)
    stone.position.set(radius * 0.7 * (1 - t), 0.24, radius * 0.32 * (1 - t))
    stone.rotation.y = rand() * Math.PI
    island.add(stone)
  }

  // Small mineral seams catch the low sun around the floating rock's rim.
  for (let i = 0; i < 5; i++) {
    const a = (i / 5) * Math.PI * 2 + rand() * 0.35
    const shard = new THREE.Mesh(new THREE.OctahedronGeometry(0.22 + rand() * 0.22, 0), new THREE.MeshStandardMaterial({ color: '#8fb8ae', emissive: '#315e57', emissiveIntensity: 0.18, roughness: 0.34, metalness: 0.18 }))
    shard.position.set(Math.cos(a) * radius * 0.88, -height * (0.28 + rand() * 0.52), Math.sin(a) * radius * 0.88)
    shard.rotation.set(rand() * 0.6, rand() * Math.PI, rand() * 0.6)
    shard.castShadow = true
    island.add(shard)
  }

  // Hanging root systems and moss curtains give each floating island a more natural silhouette.
  const rootMaterial = new THREE.MeshStandardMaterial({ color: '#514b3c', roughness: 1 })
  const mossMaterial = new THREE.MeshStandardMaterial({ color: '#71865a', roughness: 1 })
  for (let rootIndex = 0; rootIndex < 7; rootIndex++) {
    const angle = (rootIndex / 7) * Math.PI * 2 + rand() * 0.22
    const rootLength = 0.8 + rand() * 1.8
    const rootStart = new THREE.Vector3(Math.cos(angle) * radius * 0.78, -height * (0.18 + rand() * 0.42), Math.sin(angle) * radius * 0.78)
    const rootEnd = new THREE.Vector3(rootStart.x * (0.88 + rand() * 0.16), rootStart.y - rootLength, rootStart.z * (0.88 + rand() * 0.16))
    const rootMid = rootStart.clone().lerp(rootEnd, 0.52).add(new THREE.Vector3(Math.cos(angle + 1.1) * 0.28, 0, Math.sin(angle + 1.1) * 0.28))
    const rootCurve = new THREE.CatmullRomCurve3([rootStart, rootMid, rootEnd])
    const root = new THREE.Mesh(new THREE.TubeGeometry(rootCurve, 10, 0.035 + rand() * 0.035, 5, false), rootMaterial)
    island.add(root)
    if (rootIndex % 2 === 0) {
      const moss = new THREE.Mesh(new THREE.ConeGeometry(0.16 + rand() * 0.12, 0.46 + rand() * 0.5, 6), mossMaterial)
      moss.position.copy(rootEnd).add(new THREE.Vector3(0, -0.18, 0))
      moss.rotation.z = (rand() - 0.5) * 0.45
      island.add(moss)
    }
  }

  // Narrow waterfalls spill from the island's underside into the cloud sea.
  const waterMaterial = new THREE.MeshStandardMaterial({ color: '#a6d7d1', emissive: '#376f73', emissiveIntensity: 0.32, transparent: true, opacity: 0.62, roughness: 0.2, metalness: 0.08 })
  const waterGroup = new THREE.Group()
  for (let stream = 0; stream < 2; stream++) {
    const angle = stream * Math.PI + rand() * 0.7
    const start = new THREE.Vector3(Math.cos(angle) * radius * 0.58, -height * 0.22, Math.sin(angle) * radius * 0.58)
    const end = new THREE.Vector3(start.x * 0.72, -height - 2.1 - rand() * 1.8, start.z * 0.72)
    const points = [
      start,
      new THREE.Vector3(start.x * 1.08, start.y - height * 0.22, start.z * 1.08),
      new THREE.Vector3(end.x * 0.92, end.y * 0.58, end.z * 0.92),
      end
    ]
    const streamMesh = new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(points), 18, 0.045, 6, false), waterMaterial)
    waterGroup.add(streamMesh)
    const spray = new THREE.Mesh(new THREE.SphereGeometry(0.13, 8, 6), waterMaterial)
    spray.position.copy(end)
    waterGroup.add(spray)
  }
  island.add(waterGroup)
  waterfallStreams.push(waterGroup)

  // Small lived-in details: mushroom clusters and weathered wayfinding stones.
  const mushroomStem = new THREE.MeshStandardMaterial({ color: '#e5d4ae', roughness: 0.9 })
  const mushroomCaps = [
    new THREE.MeshStandardMaterial({ color: '#b86f4d', roughness: 0.82 }),
    new THREE.MeshStandardMaterial({ color: '#d1a45e', roughness: 0.84 }),
    new THREE.MeshStandardMaterial({ color: '#9a9a70', roughness: 0.9 })
  ]
  for (let i = 0; i < 5; i++) {
    const angle = rand() * Math.PI * 2
    const distance = radius * (0.42 + rand() * 0.34)
    const cluster = new THREE.Group()
    cluster.position.set(Math.cos(angle) * distance, 0.17, Math.sin(angle) * distance)
    const count = 2 + Math.floor(rand() * 2)
    for (let j = 0; j < count; j++) {
      const stemHeight = 0.12 + rand() * 0.13
      const stem = new THREE.Mesh(new THREE.CylinderGeometry(0.035, 0.05, stemHeight, 7), mushroomStem)
      stem.position.set((rand() - 0.5) * 0.22, stemHeight / 2, (rand() - 0.5) * 0.22)
      cluster.add(stem)
      const cap = new THREE.Mesh(new THREE.SphereGeometry(0.12 + rand() * 0.055, 9, 6, 0, Math.PI * 2, 0, Math.PI * 0.58), mushroomCaps[Math.floor(rand() * mushroomCaps.length)])
      cap.position.set(stem.position.x, stemHeight + 0.025, stem.position.z)
      cap.scale.y = 0.58
      cluster.add(cap)
    }
    island.add(cluster)
  }
  for (let i = 0; i < 4; i++) {
    const angle = (i / 4) * Math.PI * 2 + 0.3
    const distance = radius * (0.72 + rand() * 0.08)
    const marker = new THREE.Group()
    marker.position.set(Math.cos(angle) * distance, 0.18, Math.sin(angle) * distance)
    const stone = new THREE.Mesh(new THREE.DodecahedronGeometry(0.22 + rand() * 0.1, 0), rockMaterials[i % rockMaterials.length])
    stone.scale.set(1.2, 0.65, 0.9)
    stone.rotation.set(rand(), rand() * Math.PI, rand())
    stone.castShadow = true
    marker.add(stone)
    const lichen = new THREE.Mesh(new THREE.SphereGeometry(0.075, 6, 5), leafMaterials[(i + 2) % leafMaterials.length])
    lichen.position.set(0.08, 0.12, 0.02)
    lichen.scale.set(1.4, 0.45, 1)
    marker.add(lichen)
    island.add(marker)
  }

  // Scale the complete island assembly as one coherent environment, including trees,
  // paths, waterfalls and props. Keep gameplay radii/heights in world-space units.
  const islandScale = 1.6
  island.scale.setScalar(islandScale)
  island.userData.radius = radius * islandScale
  island.userData.terrainHeight = height * islandScale
  scene.add(island)
  islands.push(island)
  return island
}

createIsland('Morrow Isle', 0, 4, 0, 11.5, 6.8, 38)
createIsland('The Lantern', -32, 9, -26, 8.0, 5.0, 24)
createIsland('Fernwake', 34, 3, -25, 8.6, 5.8, 28)
createIsland('Old Crown', -34, 2, 30, 8.3, 7.0, 27)
createIsland('Little Haven', 33, 12, 31, 7.6, 4.8, 23)
createIsland('The Far Shelf', 0, -3, -43, 7.8, 5.8, 22)

// Timber causeways connect the outer settlements to Morrow Isle, the central hub.
const bridgeWood = new THREE.MeshStandardMaterial({ color: '#80583b', roughness: 0.86 })
const bridgeDark = new THREE.MeshStandardMaterial({ color: '#49392e', roughness: 0.9 })
const bridgeBrass = new THREE.MeshStandardMaterial({ color: '#b38a50', metalness: 0.45, roughness: 0.42 })
const bridgeLinks: { from: THREE.Group; to: THREE.Group; start: THREE.Vector3; end: THREE.Vector3 }[] = []
function createBridge(from: THREE.Group, to: THREE.Group) {
  const a = from.position.clone()
  const b = to.position.clone()
  const direction = new THREE.Vector3(b.x - a.x, 0, b.z - a.z).normalize()
  const start = a.clone().addScaledVector(direction, Number(from.userData.radius) * 0.83)
  const end = b.clone().addScaledVector(direction, -Number(to.userData.radius) * 0.83)
  start.y += 0.38
  end.y += 0.38
  bridgeLinks.push({ from, to, start: start.clone(), end: end.clone() })
  const span = new THREE.Vector3().subVectors(end, start)
  const length = span.length()
  const angle = Math.atan2(span.x, span.z)
  const bridge = new THREE.Group()
  const count = Math.max(8, Math.ceil(length / 0.78))
  for (let i = 0; i < count; i++) {
    const t = (i + 0.5) / count
    const point = start.clone().lerp(end, t)
    point.y += Math.sin(t * Math.PI) * 0.75
    const plank = new THREE.Mesh(new THREE.BoxGeometry(2.5, 0.16, length / count * 0.92), bridgeWood)
    plank.position.copy(point)
    plank.rotation.y = angle
    plank.rotation.x = -Math.cos(t * Math.PI) * 0.035
    plank.castShadow = true
    plank.receiveShadow = true
    bridge.add(plank)
    for (const side of [-1, 1]) {
      const railPost = new THREE.Mesh(new THREE.BoxGeometry(0.11, 0.72, 0.11), bridgeDark)
      railPost.position.copy(point).add(new THREE.Vector3(Math.cos(angle) * side * 1.16, 0.42, -Math.sin(angle) * side * 1.16))
      bridge.add(railPost)
    }
    // Every few spans, a little brass lantern hangs from the outer rail.
    if (i % 7 === 3) {
      const side = i % 2 === 0 ? 1 : -1
      const lantern = new THREE.Group()
      lantern.position.copy(point).add(new THREE.Vector3(Math.cos(angle) * side * 1.18, 0.08, -Math.sin(angle) * side * 1.18))
      const frame = new THREE.Mesh(new THREE.BoxGeometry(0.18, 0.28, 0.18), bridgeBrass)
      const glow = new THREE.Mesh(new THREE.SphereGeometry(0.075, 10, 8), new THREE.MeshBasicMaterial({ color: '#ffd995' }))
      glow.position.y = -0.02
      const cap = new THREE.Mesh(new THREE.ConeGeometry(0.16, 0.13, 4), bridgeDark)
      cap.position.y = 0.2
      lantern.add(frame, glow, cap)
      bridge.add(lantern)
    }
  }
  // Curved timber stringers support the deck and soften the repeated plank silhouette.
  for (const side of [-1, 1]) {
    const supportPoints: THREE.Vector3[] = []
    for (let i = 0; i <= 24; i++) {
      const t = i / 24
      const point = start.clone().lerp(end, t)
      point.y += Math.sin(t * Math.PI) * 0.75 - 0.2
      point.x += Math.cos(angle) * side * 0.98
      point.z -= Math.sin(angle) * side * 0.98
      supportPoints.push(point)
    }
    const stringer = new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(supportPoints), 48, 0.095, 7, false), bridgeDark)
    stringer.castShadow = true
    bridge.add(stringer)
  }
  // Small brass nail heads make the individual deck boards feel constructed.
  for (let i = 0; i < count; i += 2) {
    const t = (i + 0.5) / count
    const point = start.clone().lerp(end, t)
    point.y += Math.sin(t * Math.PI) * 0.75 + 0.085
    for (const side of [-1, 1]) {
      const nail = new THREE.Mesh(new THREE.SphereGeometry(0.035, 7, 6), bridgeBrass)
      nail.position.copy(point).add(new THREE.Vector3(Math.cos(angle) * side * 0.92, 0, -Math.sin(angle) * side * 0.92))
      bridge.add(nail)
    }
  }
  for (const side of [-1, 1]) {
    const railPoints: THREE.Vector3[] = []
    for (let i = 0; i <= 20; i++) {
      const t = i / 20
      const point = start.clone().lerp(end, t)
      point.y += Math.sin(t * Math.PI) * 0.75 + 0.78
      point.x += Math.cos(angle) * side * 1.16
      point.z -= Math.sin(angle) * side * 1.16
      railPoints.push(point)
    }
    const rope = new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(railPoints), 40, 0.055, 6, false), bridgeBrass)
    bridge.add(rope)
  }
  scene.add(bridge)
}
const centralHub = islands.find(island => island.userData.name === 'Morrow Isle')!
for (const island of islands) if (island !== centralHub) createBridge(centralHub, island)

// A dense ring of cloud banks forms the visible boundary of the known sky.


// The Sky-Cutter: a compact timber airship with a canvas gas envelope.
const ship = new THREE.Group()
ship.position.set(11, 10, 4)
ship.rotation.y = -0.42
ship.userData.baseY = ship.position.y
scene.add(ship)

const timber = new THREE.MeshStandardMaterial({ color: '#805438', roughness: 0.72 })
const darkTimber = new THREE.MeshStandardMaterial({ color: '#3f3028', roughness: 0.82 })
const brass = new THREE.MeshStandardMaterial({ color: '#c39a58', metalness: 0.72, roughness: 0.27 })
const canvas = new THREE.MeshStandardMaterial({ color: '#e9d9b8', roughness: 0.94, side: THREE.DoubleSide })
const canvasShade = new THREE.MeshStandardMaterial({ color: '#b99c6c', roughness: 0.95 })
const glass = new THREE.MeshPhysicalMaterial({ color: '#8eb9bd', metalness: 0.12, roughness: 0.16, transmission: 0.24, transparent: true, opacity: 0.9 })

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

// Fine hull strakes follow the rounded timber shell and catch the light along its sides.
for (const side of [-1, 1]) {
  for (const level of [0, 1]) {
    const line: THREE.Vector3[] = []
    for (let step = 0; step <= 28; step++) {
      const x = -2.82 + (step / 28) * 5.64
      const taper = Math.sqrt(Math.max(0.08, 1 - (x * x) / (3.25 * 3.25)))
      const y = level === 0 ? -0.12 : -0.27
      const z = side * 0.88 * taper * Math.sqrt(Math.max(0.1, 1 - (y * y) / (0.48 * 0.48))) * 1.005
      line.push(new THREE.Vector3(x, y, z))
    }
    const strake = new THREE.Mesh(
      new THREE.TubeGeometry(new THREE.CatmullRomCurve3(line), 48, level === 0 ? 0.026 : 0.018, 6, false),
      level === 0 ? barkLight : darkTimber
    )
    ship.add(strake)
  }
  for (const x of [-2.25, -1.55, -0.85, 0.85, 1.55, 2.25]) {
    const taper = Math.sqrt(Math.max(0.08, 1 - (x * x) / (3.25 * 3.25)))
    const rivet = new THREE.Mesh(new THREE.SphereGeometry(0.035, 8, 6), brass)
    rivet.position.set(x, -0.12, side * (0.88 * taper * 0.97))
    ship.add(rivet)
  }
}
// Brass-edged deck rails, stanchions and visible timber ribs.
for (const z of [-0.67, 0.67]) {
  const rail = new THREE.Mesh(new THREE.CylinderGeometry(0.035, 0.035, 4.05, 8), brass)
  rail.rotation.z = Math.PI / 2
  rail.position.set(0, 0.72, z)
  ship.add(rail)
  for (let x = -1.85; x <= 1.86; x += 0.62) {
    const post = new THREE.Mesh(new THREE.CylinderGeometry(0.025, 0.035, 0.38, 6), darkTimber)
    post.position.set(x, 0.53, z)
    ship.add(post)
  }
}
for (let i = 0; i < 9; i++) {
  const rib = new THREE.Mesh(new THREE.BoxGeometry(0.035, 0.12, 1.16), barkLight)
  rib.position.set(-1.85 + i * 0.46, 0.43, 0)
  ship.add(rib)
}

// Small pilot cabin with broad front windows.
const cabin = new THREE.Group()
cabin.position.set(0.65, 0.72, 0)
const cabinBody = new THREE.Mesh(new THREE.BoxGeometry(1.25, 0.82, 1.05), timber)
cabinBody.castShadow = true
cabin.add(cabinBody)
const cabinWindow = new THREE.Mesh(new THREE.BoxGeometry(1.08, 0.43, 0.035), glass)
cabinWindow.position.set(0.08, 0.08, 0.535)
cabin.add(cabinWindow)
// Slim timber mullions and a raised sill give the broad pane a proper framed window.
for (const x of [-0.49, 0.65]) {
  const upright = new THREE.Mesh(new THREE.BoxGeometry(0.075, 0.55, 0.09), darkTimber)
  upright.position.set(x, 0.08, 0.55)
  cabin.add(upright)
}
for (const y of [-0.19, 0.35]) {
  const crossbar = new THREE.Mesh(new THREE.BoxGeometry(1.2, 0.065, 0.085), darkTimber)
  crossbar.position.set(0.08, y, 0.55)
  cabin.add(crossbar)
}
const cabinWindowSide = new THREE.Mesh(new THREE.BoxGeometry(0.035, 0.42, 0.78), glass)
cabinWindowSide.position.set(0.71, 0.08, 0)
cabin.add(cabinWindowSide)
for (const z of [-0.4, 0.4]) {
  const mullion = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.52, 0.065), darkTimber)
  mullion.position.set(0.73, 0.08, z)
  cabin.add(mullion)
}
const cabinRoof = new THREE.Mesh(new THREE.BoxGeometry(1.48, 0.13, 1.25), brass)
cabinRoof.position.y = 0.48
cabin.add(cabinRoof)
const roofRidge = new THREE.Mesh(new THREE.CylinderGeometry(0.045, 0.045, 1.4, 8), darkTimber)
roofRidge.rotation.x = Math.PI / 2
roofRidge.position.set(0.08, 0.57, 0)
cabin.add(roofRidge)
ship.add(cabin)

// The cabin is dressed like a tiny working vessel, not an empty wooden box.
const cabinInterior = new THREE.Group()
cabinInterior.position.copy(cabin.position)
const consoleBody = new THREE.Mesh(new THREE.BoxGeometry(0.82, 0.24, 0.46), darkTimber)
consoleBody.position.set(0.05, 0.18, 0.18)
cabinInterior.add(consoleBody)
for (let i = 0; i < 3; i++) {
  const dial = new THREE.Mesh(new THREE.CylinderGeometry(0.075, 0.075, 0.035, 16), brass)
  dial.rotation.x = Math.PI / 2
  dial.position.set(-0.2 + i * 0.24, 0.34, 0.39)
  cabinInterior.add(dial)
  const needle = new THREE.Mesh(new THREE.BoxGeometry(0.012, 0.07, 0.018), canvas)
  needle.position.set(-0.2 + i * 0.24, 0.34, 0.415)
  needle.rotation.z = (i - 1) * 0.45
  cabinInterior.add(needle)
}
const helmStem = new THREE.Mesh(new THREE.CylinderGeometry(0.045, 0.055, 0.48, 8), brass)
helmStem.position.set(-0.42, 0.45, -0.15)
cabinInterior.add(helmStem)
const helm = new THREE.Mesh(new THREE.TorusGeometry(0.34, 0.035, 8, 24), darkTimber)
helm.position.set(-0.42, 0.68, -0.15)
helm.rotation.x = Math.PI / 2
cabinInterior.add(helm)
for (let i = 0; i < 4; i++) {
  const spoke = new THREE.Mesh(new THREE.BoxGeometry(0.035, 0.62, 0.035), brass)
  spoke.position.copy(helm.position)
  spoke.rotation.z = i * Math.PI / 4
  cabinInterior.add(spoke)
}
const pilotSeat = new THREE.Mesh(new THREE.BoxGeometry(0.5, 0.62, 0.16), darkTimber)
pilotSeat.position.set(0.38, 0.28, -0.28)
cabinInterior.add(pilotSeat)
ship.add(cabinInterior)
const bowLampGlow = new THREE.PointLight('#ffd18a', 0.7, 5)
bowLampGlow.position.set(2.55, -0.05, 0)
ship.add(bowLampGlow)

// Large, softly rounded envelope above the deck.
const envelope = new THREE.Mesh(new THREE.SphereGeometry(1, 32, 24), canvas)
envelope.scale.set(2.75, 1.12, 1.12)
envelope.position.set(-0.15, 2.55, 0)
envelope.castShadow = true
envelope.receiveShadow = true
ship.add(envelope)

// Longitudinal fabric seams, stitched bands and a distinct crown panel.
for (let i = 0; i < 12; i++) {
  const angle = (i / 12) * Math.PI * 2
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
    new THREE.TubeGeometry(new THREE.CatmullRomCurve3(points), 36, 0.018, 5, false),
    canvasShade
  )
  ship.add(seam)
}
for (const x of [-1.45, 0, 1.45]) {
  const band = new THREE.Mesh(new THREE.TorusGeometry(1.11, 0.025, 6, 40), brass)
  band.position.set(x, 2.55, 0)
  band.rotation.y = Math.PI / 2
  band.scale.set(1, 1, 2.4)
  ship.add(band)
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

// Extra shipwright detailing: a shaped bow, stern rudder, fabric repair panels and working deck cargo.
const bowSprit = new THREE.Mesh(new THREE.CylinderGeometry(0.045, 0.09, 1.35, 8), darkTimber)
bowSprit.rotation.z = Math.PI / 2 - 0.12
bowSprit.position.set(3.05, 0.18, 0)
ship.add(bowSprit)
const bowTip = new THREE.Mesh(new THREE.SphereGeometry(0.11, 10, 8), brass)
bowTip.position.set(3.72, 0.26, 0)
ship.add(bowTip)
const rudder = new THREE.Mesh(new THREE.BoxGeometry(0.18, 0.92, 0.58), darkTimber)
rudder.position.set(-2.82, -0.02, 0)
rudder.rotation.z = -0.18
ship.add(rudder)
const rudderTrim = new THREE.Mesh(new THREE.BoxGeometry(0.2, 0.12, 0.64), brass)
rudderTrim.position.set(-2.82, 0.34, 0)
rudderTrim.rotation.z = -0.18
ship.add(rudderTrim)
// Canvas repair patches are sewn over the envelope, with slightly varied cloth tones.
const patchMaterials = ['#d8c5a0', '#f0e4c8', '#cbb58d'].map(color => new THREE.MeshStandardMaterial({ color, roughness: 1, side: THREE.DoubleSide }))
for (let patchIndex = 0; patchIndex < 5; patchIndex++) {
  const angle = patchIndex * 1.17 + 0.35
  const x = -1.55 + (patchIndex % 3) * 1.35
  const y = 2.55 + Math.cos(angle) * 0.82
  const z = Math.sin(angle) * 0.82
  const patch = new THREE.Mesh(new THREE.SphereGeometry(1, 10, 7, 0, Math.PI * 0.36, 0, Math.PI * 0.28), patchMaterials[patchIndex % patchMaterials.length])
  patch.scale.set(0.34, 0.24, 0.075)
  patch.position.set(x, y, z)
  patch.rotation.set(angle * 0.18, angle, -0.16)
  ship.add(patch)
  const stitch = new THREE.Mesh(new THREE.TorusGeometry(0.25, 0.009, 4, 16), canvasShade)
  stitch.position.copy(patch.position)
  stitch.scale.set(1.2, 0.78, 0.28)
  stitch.rotation.copy(patch.rotation)
  ship.add(stitch)
}
// A small covered cargo roll and two lash-down crates make the deck feel lived in.
const cargoRoll = new THREE.Mesh(new THREE.CylinderGeometry(0.19, 0.19, 0.72, 12), canvasShade)
cargoRoll.rotation.z = Math.PI / 2
cargoRoll.position.set(-1.12, 0.58, -0.28)
ship.add(cargoRoll)
for (const z of [-0.42, 0.42]) {
  const crate = new THREE.Mesh(new THREE.BoxGeometry(0.42, 0.38, 0.38), timber)
  crate.position.set(-1.65, 0.62, z)
  ship.add(crate)
  for (const xOffset of [-0.13, 0.13]) {
    const strap = new THREE.Mesh(new THREE.BoxGeometry(0.045, 0.4, 0.4), brass)
    strap.position.set(-1.65 + xOffset, 0.62, z)
    ship.add(strap)
  }
}

// Paired engine cowls and brass propeller guards give the stern a clearer flying-machine silhouette.
for (const side of [-1, 1]) {
  const pod = new THREE.Group()
  pod.position.set(-2.45, 0.05, side * 0.94)
  const housing = new THREE.Mesh(new THREE.CylinderGeometry(0.22, 0.29, 0.72, 14), timber)
  housing.rotation.x = Math.PI / 2
  pod.add(housing)
  const frontRing = new THREE.Mesh(new THREE.TorusGeometry(0.22, 0.045, 7, 18), brass)
  frontRing.position.z = side * 0.38
  pod.add(frontRing)
  const rearRing = new THREE.Mesh(new THREE.TorusGeometry(0.27, 0.035, 7, 18), brass)
  rearRing.position.z = -side * 0.38
  pod.add(rearRing)
  for (let rib = 0; rib < 6; rib++) {
    const spoke = new THREE.Mesh(new THREE.BoxGeometry(0.025, 0.42, 0.035), darkTimber)
    spoke.rotation.z = rib * Math.PI / 3
    spoke.position.z = -side * 0.39
    pod.add(spoke)
  }
  ship.add(pod)
}
// The pilot cabin roof is pitched like a little boat-house rather than a flat box.
for (const side of [-1, 1]) {
  const roofPanel = new THREE.Mesh(new THREE.BoxGeometry(1.55, 0.11, 0.72), timber)
  roofPanel.position.set(0.65, 1.27, side * 0.28)
  roofPanel.rotation.x = side * -0.42
  cabin.add(roofPanel)
  const roofEdge = new THREE.Mesh(new THREE.CylinderGeometry(0.035, 0.035, 1.55, 7), brass)
  roofEdge.rotation.z = Math.PI / 2
  roofEdge.position.set(0.65, 1.19, side * 0.58)
  cabin.add(roofEdge)
}
const cabinRoofCap = new THREE.Mesh(new THREE.CylinderGeometry(0.045, 0.045, 1.45, 8), brass)
cabinRoofCap.rotation.x = Math.PI / 2
cabinRoofCap.position.set(0.65, 1.36, 0)
cabin.add(cabinRoofCap)

// Cloud banks made from soft overlapping volumes.
const cloudMaterial = new THREE.MeshStandardMaterial({
  color: '#fffdf4',
  roughness: 1,
  transparent: true,
  opacity: 0.88,
  depthWrite: false
})
const cloudShadowMaterial = new THREE.MeshStandardMaterial({
  color: '#b7c9c6',
  roughness: 1,
  transparent: true,
  opacity: 0.24,
  depthWrite: false
})
const clouds: THREE.Group[] = []
function createCloud(x: number, y: number, z: number, scale: number) {
  const cloud = new THREE.Group()
  cloud.position.set(x, y, z)
  cloud.userData.baseX = x
  cloud.userData.baseZ = z
  cloud.scale.setScalar(scale)
  // A long soft core joins the lobes into a single cloud bank.
  const core = new THREE.Mesh(new THREE.SphereGeometry(1, 28, 18), cloudMaterial)
  core.scale.set(2.45, 0.62, 1.12)
  core.position.y = -0.02
  cloud.add(core)
  const puffCount = 15 + Math.floor(rand() * 5)
  for (let i = 0; i < puffCount; i++) {
    const puff = new THREE.Mesh(new THREE.SphereGeometry(1, 22, 16), i % 5 === 0 ? cloudShadowMaterial : cloudMaterial)
    const spread = (i / puffCount) * Math.PI * 2
    const ring = 0.55 + rand() * 1.9
    puff.position.set(Math.cos(spread) * ring + (rand() - 0.5) * 0.55, 0.05 + rand() * 0.48, Math.sin(spread) * ring * 0.46)
    puff.scale.set(0.82 + rand() * 0.92, 0.42 + rand() * 0.48, 0.72 + rand() * 0.82)
    cloud.add(puff)
  }
  // Cool shaded undersides add volume without making the clouds look grey.
  const base = new THREE.Mesh(new THREE.SphereGeometry(1, 22, 14), cloudShadowMaterial)
  base.scale.set(2.2, 0.32, 1.08)
  base.position.y = -0.38
  cloud.add(base)
  scene.add(cloud)
  clouds.push(cloud)
}
createCloud(-17, 0, -2, 2.0)
createCloud(18, 5, 2, 2.4)
createCloud(-3, -4, 13, 2.7)
createCloud(3, 14, -20, 2.2)
createCloud(-22, 10, 17, 2.5)
createCloud(22, -2, -18, 2.8)
createCloud(-34, 8, -22, 3.3)
createCloud(34, 2, 20, 3.0)
createCloud(4, -8, 28, 3.6)
createCloud(-30, -5, 10, 2.8)
createCloud(28, 15, -30, 3.2)
createCloud(-8, 18, 30, 3.4)
createCloud(42, -7, -8, 3.0)
for (let i = 0; i < 40; i++) {
  const angle = (i / 40) * Math.PI * 2
  const radius = 70 + rand() * 9
  const height = -5 + rand() * 25
  createCloud(Math.cos(angle) * radius, height, Math.sin(angle) * radius, 3.8 + rand() * 2.2)
}

// Distant atmospheric specks give the sky a sense of scale.
const dustGeometry = new THREE.BufferGeometry()
const dustPositions: number[] = []
for (let i = 0; i < 650; i++) {
  dustPositions.push((rand() - 0.5) * 150, (rand() - 0.5) * 70, (rand() - 0.5) * 150)
}
dustGeometry.setAttribute('position', new THREE.Float32BufferAttribute(dustPositions, 3))
const dust = new THREE.Points(dustGeometry, new THREE.PointsMaterial({ color: '#fff0d2', size: 0.055, transparent: true, opacity: 0.32 }))
scene.add(dust)

// A faint sun disc, placed far beyond the islands.
const sunDisc = new THREE.Mesh(
  new THREE.SphereGeometry(2.2, 24, 24),
  new THREE.MeshBasicMaterial({ color: '#fff0c5' })
)
sunDisc.position.set(-32, 24, -65)
scene.add(sunDisc)


// Distant sky-isles soften the edge of the playable archipelago and give the horizon scale.
const distantIsles: THREE.Group[] = []
const distantGrass = new THREE.MeshStandardMaterial({ color: '#71866b', roughness: 1, flatShading: true })
const distantStone = new THREE.MeshStandardMaterial({ color: '#777b78', roughness: 1, flatShading: true })
for (let i = 0; i < 9; i++) {
  const angle = (i / 9) * Math.PI * 2 + 0.22
  const distance = 112 + rand() * 34
  const isle = new THREE.Group()
  const radius = 4.2 + rand() * 4.2
  const crown = new THREE.Mesh(new THREE.DodecahedronGeometry(radius, 1), distantGrass)
  crown.scale.set(1.35, 0.32, 1.05)
  crown.position.y = 0.25
  isle.add(crown)
  const underside = new THREE.Mesh(new THREE.ConeGeometry(radius * 0.82, radius * 2.5, 7, 2), distantStone)
  underside.position.y = -radius * 1.05
  underside.rotation.y = rand() * Math.PI
  isle.add(underside)
  isle.position.set(Math.cos(angle) * distance, -3 + rand() * 24, Math.sin(angle) * distance)
  isle.rotation.y = rand() * Math.PI
  isle.userData.baseY = isle.position.y
  isle.userData.phase = rand() * Math.PI * 2
  scene.add(isle)
  distantIsles.push(isle)
}

// Small migrating bird silhouettes add a little motion to the open sky.
const birdFlocks: THREE.Group[] = []
const birdMaterial = new THREE.MeshBasicMaterial({ color: '#53645d', transparent: true, opacity: 0.68, side: THREE.DoubleSide })
for (let flock = 0; flock < 4; flock++) {
  const group = new THREE.Group()
  for (let bird = 0; bird < 5; bird++) {
    const shape = new THREE.Group()
    const wingGeometry = new THREE.BufferGeometry()
    wingGeometry.setAttribute('position', new THREE.Float32BufferAttribute([
      -0.42, 0, 0, 0, 0.12, 0.02, 0.42, 0, 0,
      0, 0.12, 0.02, 0, 0, -0.04, 0.42, 0, 0
    ], 3))
    wingGeometry.setIndex([0, 1, 2, 1, 4, 5])
    wingGeometry.computeVertexNormals()
    const wings = new THREE.Mesh(wingGeometry, birdMaterial)
    wings.scale.setScalar(0.34 + rand() * 0.12)
    shape.add(wings)
    shape.position.set((bird - 2) * 0.8, (rand() - 0.5) * 0.35, (rand() - 0.5) * 0.7)
    group.add(shape)
  }
  group.position.set(-38 + flock * 22, 17 + rand() * 15, -48 + rand() * 65)
  group.userData.originX = group.position.x
  group.userData.originZ = group.position.z
  group.userData.phase = rand() * Math.PI * 2
  scene.add(group)
  birdFlocks.push(group)
}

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
boardButton.style.display = 'none'
const startScreen = document.querySelector<HTMLDivElement>('#start-screen')!
const startGameButton = document.querySelector<HTMLButtonElement>('#start-game')!
const tutorialCard = document.querySelector<HTMLDivElement>('#tutorial-card')!
const tutorialStep = document.querySelector<HTMLElement>('#tutorial-step')!
const tutorialTitle = document.querySelector<HTMLElement>('#tutorial-title')!
const tutorialCopy = document.querySelector<HTMLElement>('#tutorial-copy')!
const tutorialNext = document.querySelector<HTMLButtonElement>('#tutorial-next')!
let gameStarted = false
let tutorialIndex = 0
const tutorialLessons = [
  { title: 'TAKE THE HELM', copy: 'Board your Sky-Cutter. W and S control throttle, A and D steer, and Space or Shift changes altitude.' },
  { title: 'LAND WITHOUT THE FUSS', copy: 'Fly near any island and lower your altitude. When the landing prompt appears, press L or click LAND. You no longer need a perfect approach.' },
  { title: 'RECONNECT THE REACHES', copy: 'Explore Morrow Isle, gather salvage, meet passengers and follow the timber bridges to the outer islands. The cloud wall marks the edge of the charted world.' }
]
function showTutorialLesson() {
  const lesson = tutorialLessons[tutorialIndex]
  tutorialStep.textContent = `FIELD GUIDE · 0${tutorialIndex + 1} / 03`
  tutorialTitle.textContent = lesson.title
  tutorialCopy.textContent = lesson.copy
  tutorialNext.textContent = tutorialIndex === tutorialLessons.length - 1 ? 'BEGIN EXPLORING ↗' : 'NEXT LESSON ↗'
}
startGameButton.addEventListener('click', () => {
  gameStarted = true
  startScreen.style.display = 'none'
  tutorialCard.style.display = 'block'
  showTutorialLesson()
  controls.autoRotate = false
  boardButton.style.display = 'block'
})
tutorialNext.addEventListener('click', () => {
  tutorialIndex += 1
  if (tutorialIndex >= tutorialLessons.length) {
    tutorialCard.style.display = 'none'
    return
  }
  showTutorialLesson()
})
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
  const skin = new THREE.MeshStandardMaterial({ color: '#d9b58d', roughness: 0.9 })
  const passengerCoats = ['#6f806b', '#6b7887', '#a36f4f']
  const passengerLeathers = ['#493b31', '#514338', '#584334']
  const coatMat = new THREE.MeshStandardMaterial({ color: passengerCoats[passengerIndex % passengerCoats.length], roughness: 0.92 })
  const leather = new THREE.MeshStandardMaterial({ color: passengerLeathers[passengerIndex % passengerLeathers.length], roughness: 0.9 })
  const coat = new THREE.Mesh(new THREE.CapsuleGeometry(0.27, 0.56, 5, 10), coatMat)
  coat.position.y = 0.72
  actor.add(coat)
  const head = new THREE.Mesh(new THREE.SphereGeometry(0.23, 18, 14), skin)
  head.position.y = 1.28
  actor.add(head)
  const hair = new THREE.Mesh(new THREE.SphereGeometry(0.235, 16, 10, 0, Math.PI * 2, 0, Math.PI * 0.58), leather)
  hair.position.set(0, 1.34, -0.015)
  actor.add(hair)
  const scarf = new THREE.Mesh(new THREE.TorusGeometry(0.235, 0.075, 8, 18), new THREE.MeshStandardMaterial({ color: '#c77b55', roughness: 0.86 }))
  scarf.position.y = 1.0
  scarf.rotation.x = Math.PI / 2
  actor.add(scarf)
  const scarfTail = new THREE.Mesh(new THREE.BoxGeometry(0.13, 0.48, 0.07), new THREE.MeshStandardMaterial({ color: '#c77b55', roughness: 0.86 }))
  scarfTail.position.set(-0.22, 0.8, -0.05)
  scarfTail.rotation.z = -0.35
  actor.add(scarfTail)
  const hat = new THREE.Mesh(new THREE.CylinderGeometry(0.31, 0.34, 0.12, 16), brass)
  hat.position.y = 1.49
  actor.add(hat)
  const hatTop = new THREE.Mesh(new THREE.CylinderGeometry(0.22, 0.24, 0.28, 14), leather)
  hatTop.position.y = 1.67
  actor.add(hatTop)
  const collar = new THREE.Mesh(new THREE.TorusGeometry(0.22, 0.07, 7, 16), leather)
  collar.position.y = 1.02
  collar.rotation.x = Math.PI / 2
  actor.add(collar)
  // Small character-specific details keep the passenger from reading as a uniform mannequin.
  for (const side of [-1, 1]) {
    const ear = new THREE.Mesh(new THREE.SphereGeometry(0.06, 8, 6), skin)
    ear.position.set(side * 0.22, 1.27, 0)
    actor.add(ear)
    const shoulder = new THREE.Mesh(new THREE.SphereGeometry(0.15, 9, 7), coatMat)
    shoulder.scale.set(1.15, 0.75, 1)
    shoulder.position.set(side * 0.26, 0.96, 0)
    actor.add(shoulder)
  }
  const eyes = new THREE.MeshStandardMaterial({ color: '#302b26', roughness: 0.8 })
  for (const side of [-1, 1]) {
    const eye = new THREE.Mesh(new THREE.SphereGeometry(0.025, 8, 6), eyes)
    eye.position.set(side * 0.08, 1.3, 0.215)
    actor.add(eye)
  }
  const nose = new THREE.Mesh(new THREE.SphereGeometry(0.04, 8, 6), skin)
  nose.position.set(0, 1.23, 0.23)
  actor.add(nose)
  for (const side of [-1, 1]) {
    const leg = new THREE.Mesh(new THREE.CapsuleGeometry(0.105, 0.28, 3, 6), leather)
    leg.position.set(side * 0.14, 0.36, 0)
    actor.add(leg)
  }
  for (const side of [-1, 1]) {
    const arm = new THREE.Mesh(new THREE.CapsuleGeometry(0.09, 0.36, 3, 7), coatMat)
    arm.position.set(side * 0.31, 0.75, 0)
    arm.rotation.z = side * -0.24
    actor.add(arm)
    const boot = new THREE.Mesh(new THREE.CapsuleGeometry(0.105, 0.25, 3, 6), leather)
    boot.position.set(side * 0.14, 0.18, 0.04)
    actor.add(boot)
  }
  const satchel = new THREE.Mesh(new THREE.BoxGeometry(0.3, 0.34, 0.2), leather)
  satchel.position.set(0.27, 0.62, -0.2)
  actor.add(satchel)
  const satchelFlap = new THREE.Mesh(new THREE.BoxGeometry(0.32, 0.12, 0.22), brass)
  satchelFlap.position.set(0.27, 0.81, -0.2)
  actor.add(satchelFlap)
  const satchelStrap = new THREE.Mesh(new THREE.BoxGeometry(0.045, 0.72, 0.045), leather)
  satchelStrap.position.set(0.31, 0.9, 0.06)
  satchelStrap.rotation.z = -0.24
  actor.add(satchelStrap)
  for (const side of [-1, 1]) {
    const cuff = new THREE.Mesh(new THREE.TorusGeometry(0.09, 0.025, 6, 12), brass)
    cuff.position.set(side * 0.31, 0.53, 0)
    cuff.rotation.x = Math.PI / 2
    actor.add(cuff)
    const bootToe = new THREE.Mesh(new THREE.SphereGeometry(0.12, 10, 7), leather)
    bootToe.scale.set(1.15, 0.62, 1.5)
    bootToe.position.set(side * 0.14, 0.17, 0.1)
    actor.add(bootToe)
  }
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
const playerCloth = new THREE.MeshStandardMaterial({ color: '#b56f4f', roughness: 0.92 })
const playerLeather = new THREE.MeshStandardMaterial({ color: '#4d4034', roughness: 0.92 })
const playerSkin = new THREE.MeshStandardMaterial({ color: '#d8b18a', roughness: 0.9 })
const playerBody = new THREE.Mesh(new THREE.CapsuleGeometry(0.3, 0.68, 5, 10), playerCloth)
playerBody.position.y = 0.83
player.add(playerBody)
// A stitched front placket and brass buttons break up the plain coat surface.
const coatPlacket = new THREE.Mesh(new THREE.BoxGeometry(0.035, 0.56, 0.018), playerLeather)
coatPlacket.position.set(0, 0.84, 0.294)
player.add(coatPlacket)
const coatButtonMaterial = new THREE.MeshStandardMaterial({ color: '#c49a59', metalness: 0.58, roughness: 0.36 })
for (const y of [0.68, 0.86, 1.04]) {
  const button = new THREE.Mesh(new THREE.SphereGeometry(0.035, 8, 6), coatButtonMaterial)
  button.position.set(0.055, y, 0.31)
  player.add(button)
}
const waistBelt = new THREE.Mesh(new THREE.TorusGeometry(0.25, 0.035, 6, 20), playerLeather)
waistBelt.position.y = 0.58
waistBelt.rotation.x = Math.PI / 2
player.add(waistBelt)
const playerPack = new THREE.Mesh(new THREE.BoxGeometry(0.48, 0.56, 0.26), playerLeather)
playerPack.position.set(0, 0.94, -0.29)
player.add(playerPack)
const packFlap = new THREE.Mesh(new THREE.BoxGeometry(0.5, 0.13, 0.28), brass)
packFlap.position.set(0, 1.18, -0.29)
player.add(packFlap)
// Rolled bedroll, side pockets and stitched harness make the cartographer's kit readable at a distance.
const bedroll = new THREE.Mesh(new THREE.CylinderGeometry(0.12, 0.12, 0.58, 10), new THREE.MeshStandardMaterial({ color: '#7c8a70', roughness: 1 }))
bedroll.rotation.z = Math.PI / 2
bedroll.position.set(0, 1.3, -0.31)
player.add(bedroll)
for (const side of [-1, 1]) {
  const pocket = new THREE.Mesh(new THREE.BoxGeometry(0.16, 0.2, 0.15), playerLeather)
  pocket.position.set(side * 0.28, 0.76, -0.26)
  player.add(pocket)
  const harness = new THREE.Mesh(new THREE.BoxGeometry(0.045, 0.58, 0.045), brass)
  harness.position.set(side * 0.17, 0.96, -0.31)
  harness.rotation.z = side * -0.12
  player.add(harness)
}
const compassCase = new THREE.Mesh(new THREE.CylinderGeometry(0.105, 0.105, 0.045, 16), brass)
compassCase.position.set(0.2, 1.0, 0.315)
player.add(compassCase)
const compassFace = new THREE.Mesh(new THREE.CircleGeometry(0.075, 16), new THREE.MeshStandardMaterial({ color: '#e8d9b5', roughness: 0.8 }))
compassFace.position.set(0.2, 1.0, 0.34)
player.add(compassFace)
// Tailored coat panels, shoulder tabs and a proper belt clasp add a readable explorer silhouette.
for (const side of [-1, 1]) {
  const coatTail = new THREE.Mesh(new THREE.BoxGeometry(0.2, 0.34, 0.08), playerCloth)
  coatTail.position.set(side * 0.16, 0.48, -0.16)
  coatTail.rotation.z = side * -0.12
  player.add(coatTail)
  const shoulder = new THREE.Mesh(new THREE.SphereGeometry(0.16, 10, 8), playerCloth)
  shoulder.scale.set(1.2, 0.72, 1)
  shoulder.position.set(side * 0.28, 1.12, 0)
  player.add(shoulder)
  const epaulet = new THREE.Mesh(new THREE.BoxGeometry(0.2, 0.055, 0.16), brass)
  epaulet.position.set(side * 0.28, 1.22, 0.015)
  player.add(epaulet)
  const ear = new THREE.Mesh(new THREE.SphereGeometry(0.065, 9, 7), playerSkin)
  ear.position.set(side * 0.235, 1.48, 0)
  player.add(ear)
}
const beltBuckle = new THREE.Mesh(new THREE.BoxGeometry(0.12, 0.1, 0.045), brass)
beltBuckle.position.set(0, 0.58, 0.26)
player.add(beltBuckle)
const gloveMaterial = new THREE.MeshStandardMaterial({ color: '#6b513c', roughness: 0.95 })
for (const side of [-1, 1]) {
  const glove = new THREE.Mesh(new THREE.SphereGeometry(0.105, 9, 7), gloveMaterial)
  glove.position.set(side * 0.34, 0.58, 0.02)
  player.add(glove)
}
const playerHead = new THREE.Mesh(new THREE.SphereGeometry(0.245, 18, 14), playerSkin)
playerHead.position.y = 1.48
player.add(playerHead)
const playerHair = new THREE.Mesh(new THREE.SphereGeometry(0.25, 16, 10, 0, Math.PI * 2, 0, Math.PI * 0.62), playerLeather)
playerHair.position.set(0, 1.53, -0.015)
player.add(playerHair)
const playerHat = new THREE.Group()
const hatBrim = new THREE.Mesh(new THREE.CylinderGeometry(0.34, 0.34, 0.075, 18), playerLeather)
const hatCrown = new THREE.Mesh(new THREE.CylinderGeometry(0.22, 0.25, 0.28, 16), playerCloth)
hatCrown.position.y = 0.17
playerHat.add(hatBrim, hatCrown)
playerHat.position.y = 1.69
player.add(playerHat)
// A little expedition kit: collar, scarf, face and proper trouser legs.
const playerCollar = new THREE.Mesh(new THREE.TorusGeometry(0.22, 0.075, 7, 16), playerLeather)
playerCollar.position.y = 1.18
playerCollar.rotation.x = Math.PI / 2
player.add(playerCollar)
const playerScarf = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.42, 0.07), new THREE.MeshStandardMaterial({ color: '#d29a62', roughness: 0.9 }))
playerScarf.position.set(-0.23, 0.98, 0.08)
playerScarf.rotation.z = -0.28
player.add(playerScarf)
for (const side of [-1, 1]) {
  const leg = new THREE.Mesh(new THREE.CapsuleGeometry(0.115, 0.38, 3, 7), playerLeather)
  leg.position.set(side * 0.14, 0.43, 0)
  player.add(leg)
}
const eyeMaterial = new THREE.MeshStandardMaterial({ color: '#342e27', roughness: 0.7 })
for (const side of [-1, 1]) {
  const eye = new THREE.Mesh(new THREE.SphereGeometry(0.027, 8, 6), eyeMaterial)
  eye.position.set(side * 0.085, 1.51, 0.222)
  player.add(eye)
}
const nose = new THREE.Mesh(new THREE.SphereGeometry(0.045, 8, 6), playerSkin)
nose.position.set(0, 1.43, 0.235)
player.add(nose)
for (const side of [-1, 1]) {
  const arm = new THREE.Mesh(new THREE.CapsuleGeometry(0.095, 0.38, 3, 7), playerCloth)
  arm.position.set(side * 0.31, 0.83, 0)
  arm.rotation.z = side * -0.2
  player.add(arm)
  const boot = new THREE.Mesh(new THREE.CapsuleGeometry(0.11, 0.28, 3, 7), playerLeather)
  boot.position.set(side * 0.14, 0.17, 0.03)
  player.add(boot)
  const cuff = new THREE.Mesh(new THREE.TorusGeometry(0.105, 0.025, 6, 12), brass)
  cuff.position.set(side * 0.14, 0.27, 0.03)
  cuff.rotation.x = Math.PI / 2
  player.add(cuff)
}
scene.add(player)
player.visible = false
let exploring = false
let landedIsland: THREE.Group | null = null
let salvageCollected = 0
let salvageParts = 0
let engineLevel = 0
createPassenger()

function findLandingIsland() {
  // Landing is intentionally forgiving: broad horizontal capture and a generous height band.
  return islands
    .map(island => {
      const dx = ship.position.x - island.position.x
      const dz = ship.position.z - island.position.z
      const distance = Math.hypot(dx, dz)
      const radius = Number(island.userData.radius)
      const heightError = Math.abs(ship.position.y - (island.position.y + 3.2))
      return { island, distance, radius, heightError, score: distance / radius + heightError * 0.035 }
    })
    .filter(item => item.distance < item.radius * 1.45 && item.heightError < 8.5)
    .sort((a, b) => a.score - b.score)[0]?.island || null
}
function landOnIsland() {
  const island = findLandingIsland()
  if (!island || !flying) return
  landedIsland = island
  flying = false
  exploring = true
  velocity.set(0, 0, 0)
  const landingRadius = Number(island.userData.radius)
  const landingAngle = ship.position.clone().sub(island.position).setY(0).normalize()
  if (landingAngle.lengthSq() < 0.01) landingAngle.set(1, 0, 0)
  ship.position.set(island.position.x + landingAngle.x * landingRadius * 0.52, island.position.y + 1.55, island.position.z + landingAngle.z * landingRadius * 0.52)
  ship.userData.baseY = ship.position.y
  player.position.set(island.position.x - landingRadius * 0.22, island.position.y + 0.2, island.position.z - landingRadius * 0.18)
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
  const radius = Number(landedIsland.userData.radius) * 0.82
  const dx = player.position.x - landedIsland.position.x
  const dz = player.position.z - landedIsland.position.z
  const distanceFromIsland = Math.hypot(dx, dz)
  let activeBridge: typeof bridgeLinks[number] | null = null
  let bridgeT = 0
  for (const link of bridgeLinks) {
    if (link.from !== landedIsland && link.to !== landedIsland) continue
    const segmentX = link.end.x - link.start.x
    const segmentZ = link.end.z - link.start.z
    const lengthSq = segmentX * segmentX + segmentZ * segmentZ
    const t = THREE.MathUtils.clamp(((player.position.x - link.start.x) * segmentX + (player.position.z - link.start.z) * segmentZ) / lengthSq, 0, 1)
    const closestX = link.start.x + segmentX * t
    const closestZ = link.start.z + segmentZ * t
    if (Math.hypot(player.position.x - closestX, player.position.z - closestZ) < 1.75) {
      activeBridge = link
      bridgeT = t
      break
    }
  }
  if (distanceFromIsland > radius && !activeBridge) {
    player.position.x -= direction.x
    player.position.z -= direction.z
  } else if (activeBridge) {
    const destination = activeBridge.from === landedIsland ? activeBridge.to : activeBridge.from
    const destinationDistance = Math.hypot(player.position.x - destination.position.x, player.position.z - destination.position.z)
    if (destinationDistance < Number(destination.userData.radius) * 0.82) {
      landedIsland = destination
      exploreLocation.textContent = String(destination.userData.name).toUpperCase()
    }
  }
  if (activeBridge) {
    const y = THREE.MathUtils.lerp(activeBridge.start.y, activeBridge.end.y, bridgeT) + Math.sin(bridgeT * Math.PI) * 0.75
    player.position.y = y + 0.2
  } else {
    player.position.y = landedIsland.position.y + 0.2
  }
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

  landButton.style.display = gameStarted && findLandingIsland() ? 'block' : 'none'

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

// A soft painted sky dome adds a proper horizon instead of a flat background.
const skyDomeGeometry = new THREE.SphereGeometry(220, 32, 18)
const skyDomeMaterial = new THREE.ShaderMaterial({
  side: THREE.BackSide,
  depthWrite: false,
  vertexShader: `varying vec3 vWorld;
    void main() {
      vec4 worldPosition = modelMatrix * vec4(position, 1.0);
      vWorld = worldPosition.xyz;
      gl_Position = projectionMatrix * viewMatrix * worldPosition;
    }`,
  fragmentShader: `varying vec3 vWorld;
    void main() {
      float h = clamp(normalize(vWorld).y * 0.5 + 0.5, 0.0, 1.0);
      vec3 horizon = vec3(0.82, 0.86, 0.79);
      vec3 zenith = vec3(0.39, 0.58, 0.62);
      vec3 upper = mix(horizon, zenith, smoothstep(0.08, 0.92, h));
      float warmth = exp(-pow((h - 0.43) * 5.0, 2.0)) * 0.12;
      upper = mix(upper, vec3(0.96, 0.79, 0.57), warmth);
      gl_FragColor = vec4(upper, 1.0);
    }`
})
const skyDome = new THREE.Mesh(skyDomeGeometry, skyDomeMaterial)
skyDome.frustumCulled = false
skyDome.renderOrder = -1000
scene.add(skyDome)

// Fine golden pollen catches the light around the settled islands.
const pollenPositions = new Float32Array(420 * 3)
for (let i = 0; i < 420; i++) {
  const island = islands[i % islands.length]
  const angle = rand() * Math.PI * 2
  const radius = Number(island.userData.radius) * (0.45 + rand() * 1.15)
  pollenPositions[i * 3] = island.position.x + Math.cos(angle) * radius
  pollenPositions[i * 3 + 1] = island.position.y + rand() * 7 + 0.5
  pollenPositions[i * 3 + 2] = island.position.z + Math.sin(angle) * radius
}
const pollenGeometry = new THREE.BufferGeometry()
pollenGeometry.setAttribute('position', new THREE.BufferAttribute(pollenPositions, 3))
const pollen = new THREE.Points(pollenGeometry, new THREE.PointsMaterial({
  color: '#f4dba2', size: 0.075, transparent: true, opacity: 0.58,
  sizeAttenuation: true, depthWrite: false
}))
scene.add(pollen)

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
    cloud.position.x = cloud.userData.baseX + Math.sin(elapsed * 0.035 + i * 0.8) * 1.15
    cloud.position.z = cloud.userData.baseZ + Math.cos(elapsed * 0.028 + i * 0.7) * 0.75
  })
  waterfallStreams.forEach((stream, i) => {
    stream.scale.x = 1 + Math.sin(elapsed * 1.35 + i) * 0.035
    stream.scale.z = 1 + Math.cos(elapsed * 1.1 + i * 0.7) * 0.035
  })
  distantIsles.forEach((isle, i) => {
    isle.position.y = isle.userData.baseY + Math.sin(elapsed * 0.22 + isle.userData.phase) * 0.38
    isle.rotation.z = Math.sin(elapsed * 0.12 + i) * 0.018
  })
  birdFlocks.forEach((flock, i) => {
    const phase = elapsed * 0.12 + flock.userData.phase
    flock.position.x = flock.userData.originX + Math.sin(phase) * 5
    flock.position.z = flock.userData.originZ + Math.cos(phase * 0.7) * 3
    flock.rotation.y = Math.sin(phase) * 0.18
  })
  dust.rotation.y = elapsed * 0.003
  pollen.rotation.y = elapsed * 0.002
  renderer.render(scene, camera)
}
animate()

window.addEventListener('resize', () => {
  camera.aspect = window.innerWidth / window.innerHeight
  camera.updateProjectionMatrix()
  renderer.setSize(window.innerWidth, window.innerHeight)
  renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2))
})
