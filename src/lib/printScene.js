import * as THREE from 'three'
import { MODEL_HEIGHT, PROFILE, TOTAL_LAYERS, printState } from './printModel.js'

// Os shaders escrevem as cores direto na tela, então a conversão automática
// de espaço de cor fica desligada: #22231f aparece exatamente como #22231f.
THREE.ColorManagement.enabled = false

const SOLID_VERTEX = /* glsl */ `
  varying vec3 vPos;
  varying vec3 vNormal;
  void main() {
    vPos = position;
    vNormal = normalize(normalMatrix * normal);
    gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
  }
`

// Descarta tudo acima da altura impressa até agora e marca as linhas de camada.
const SOLID_FRAGMENT = /* glsl */ `
  uniform float uClip;
  uniform float uLayers;
  uniform vec3 uInk;
  uniform vec3 uPaper;
  varying vec3 vPos;
  varying vec3 vNormal;
  void main() {
    if (uClip < 0.001 || vPos.y > uClip) discard;
    vec3 n = normalize(vNormal);
    if (!gl_FrontFacing) n = -n;
    float light = clamp(dot(n, normalize(vec3(0.45, 0.8, 0.55))) * 0.5 + 0.5, 0.0, 1.0);
    float groove = abs(fract(vPos.y * uLayers) - 0.5) * 2.0;
    float line = smoothstep(0.82, 1.0, groove);
    vec3 col = uInk * (0.8 + 0.9 * light);
    col = mix(col, uPaper, line * 0.28);
    float fresh = 1.0 - smoothstep(0.0, 0.06, uClip - vPos.y);
    col = mix(col, uPaper, fresh * 0.55);
    gl_FragColor = vec4(col, 1.0);
  }
`

const WIRE_VERTEX = /* glsl */ `
  varying vec3 vPos;
  void main() {
    vPos = position;
    gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
  }
`

// O wireframe some onde o sólido já foi impresso.
const WIRE_FRAGMENT = /* glsl */ `
  uniform float uClip;
  uniform vec3 uInk;
  varying vec3 vPos;
  void main() {
    float printed = step(vPos.y, uClip - 0.002);
    gl_FragColor = vec4(uInk, mix(0.5, 0.0, printed));
  }
`

export function createPrintScene(container, { onContextLost } = {}) {
  const renderer = new THREE.WebGLRenderer({ alpha: true, antialias: true, powerPreference: 'low-power' })
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2))
  renderer.setClearColor(0x000000, 0)
  const canvas = renderer.domElement
  canvas.className = 'print-canvas'
  container.appendChild(canvas)

  const handleContextLost = event => {
    event.preventDefault()
    onContextLost?.()
  }
  canvas.addEventListener('webglcontextlost', handleContextLost)

  const scene = new THREE.Scene()
  const camera = new THREE.PerspectiveCamera(30, 1, 0.1, 60)

  const ink = new THREE.Color('#22231f')
  const paper = new THREE.Color('#efeee8')
  const uniforms = {
    uClip: { value: 0 },
    uLayers: { value: TOTAL_LAYERS / MODEL_HEIGHT },
    uInk: { value: ink },
    uPaper: { value: paper },
  }

  // Vaso: perfil suave girado em torno do eixo Y.
  const curve = new THREE.SplineCurve(PROFILE.map(([radius, height]) => new THREE.Vector2(radius, height)))
  const profile = curve.getPoints(90)
  const solidGeometry = new THREE.LatheGeometry(profile, 72)
  const wireGeometry = new THREE.WireframeGeometry(new THREE.LatheGeometry(curve.getPoints(36), 28))
  const baseGeometry = new THREE.CircleGeometry(PROFILE[0][0], 72)
  baseGeometry.rotateX(-Math.PI / 2)

  const solidMaterial = new THREE.ShaderMaterial({
    uniforms, vertexShader: SOLID_VERTEX, fragmentShader: SOLID_FRAGMENT, side: THREE.DoubleSide,
  })
  const wireMaterial = new THREE.ShaderMaterial({
    uniforms, vertexShader: WIRE_VERTEX, fragmentShader: WIRE_FRAGMENT, transparent: true, depthWrite: false,
  })

  const root = new THREE.Group()
  root.add(new THREE.Mesh(solidGeometry, solidMaterial))
  root.add(new THREE.Mesh(baseGeometry, solidMaterial))
  root.add(new THREE.LineSegments(wireGeometry, wireMaterial))

  // Anel da camada atual + bico de impressão.
  const ringPoints = []
  for (let index = 0; index < 96; index += 1) {
    const angle = (index / 96) * Math.PI * 2
    ringPoints.push(new THREE.Vector3(Math.cos(angle), 0, Math.sin(angle)))
  }
  const ringGeometry = new THREE.BufferGeometry().setFromPoints(ringPoints)
  const ringMaterial = new THREE.LineBasicMaterial({ color: ink, transparent: true, opacity: 0.9 })
  const ring = new THREE.LineLoop(ringGeometry, ringMaterial)
  root.add(ring)

  const inkBasic = new THREE.MeshBasicMaterial({ color: ink })
  const tipGeometry = new THREE.ConeGeometry(0.12, 0.34, 20)
  const bodyGeometry = new THREE.CylinderGeometry(0.12, 0.12, 0.5, 20)
  const gantryGeometry = new THREE.BufferGeometry().setFromPoints([new THREE.Vector3(0, 0.84, 0), new THREE.Vector3(0, 3.4, 0)])
  const gantryMaterial = new THREE.LineBasicMaterial({ color: ink, transparent: true, opacity: 0.35 })
  const nozzle = new THREE.Group()
  const tip = new THREE.Mesh(tipGeometry, inkBasic)
  tip.rotation.x = Math.PI
  tip.position.y = 0.17
  const body = new THREE.Mesh(bodyGeometry, inkBasic)
  body.position.y = 0.59
  nozzle.add(tip, body, new THREE.Line(gantryGeometry, gantryMaterial))
  root.add(nozzle)
  scene.add(root)

  // Mesa de impressão: fica parada enquanto o objeto gira.
  const bed = new THREE.GridHelper(9, 18, ink, ink)
  bed.material.transparent = true
  bed.material.opacity = 0.22
  bed.position.y = -0.002
  scene.add(bed)

  function radiusAt(height) {
    for (let index = 1; index < profile.length; index += 1) {
      if (profile[index].y >= height) {
        const a = profile[index - 1]
        const b = profile[index]
        const t = (height - a.y) / Math.max(1e-6, b.y - a.y)
        return a.x + (b.x - a.x) * t
      }
    }
    return profile[profile.length - 1].x
  }

  const smoothPointer = { x: 0, y: 0 }

  function resize() {
    const width = container.clientWidth
    const height = container.clientHeight
    if (!width || !height) return
    renderer.setSize(width, height, false)
    const aspect = width / height
    camera.aspect = aspect
    camera.position.set(0, 5.4, 12.8 * Math.max(1, 0.85 / aspect))
    camera.lookAt(0, 1.9, 0)
    camera.updateProjectionMatrix()
  }

  function render(progress, time = 0, pointer = { x: 0, y: 0 }) {
    const state = printState(progress)
    const height = state.fraction * MODEL_HEIGHT
    uniforms.uClip.value = height

    const printing = state.status === 'printing'
    ring.visible = printing
    nozzle.visible = printing
    if (printing) {
      const radius = radiusAt(height)
      ring.position.y = height + 0.004
      ring.scale.set(radius + 0.006, 1, radius + 0.006)
      const angle = state.progress * Math.PI * 56
      nozzle.position.set(Math.cos(angle) * (radius + 0.02), height, Math.sin(angle) * (radius + 0.02))
    }

    smoothPointer.x += (pointer.x - smoothPointer.x) * 0.08
    smoothPointer.y += (pointer.y - smoothPointer.y) * 0.08
    root.rotation.y = 0.55 + state.progress * Math.PI * 1.5 + Math.sin(time * 0.0004) * 0.06 + smoothPointer.x * 0.28
    root.rotation.x = smoothPointer.y * 0.05
    renderer.render(scene, camera)
  }

  function dispose() {
    canvas.removeEventListener('webglcontextlost', handleContextLost)
    ;[solidGeometry, wireGeometry, baseGeometry, ringGeometry, tipGeometry, bodyGeometry, gantryGeometry].forEach(item => item.dispose())
    ;[solidMaterial, wireMaterial, ringMaterial, inkBasic, gantryMaterial, bed.material].forEach(item => item.dispose())
    bed.geometry.dispose()
    renderer.dispose()
    renderer.forceContextLoss()
    canvas.remove()
  }

  resize()
  return { render, resize, dispose }
}
