<script setup lang="ts">
import { shallowRef, computed, watch, ref, onMounted, onUnmounted } from 'vue'
import * as THREE from 'three'

const props = defineProps<{
  iterations: number
  dimension: number
  seed: number
  noiseAmount: number
  animationSpeed: number
  curvature: number
  size: number
  baseShape: string
  scaleX: number
  scaleY: number
  scaleZ: number
  noiseType: string
  turbulence: number
  branchProbability: number
  renderMode: string
  opacity: number
  colorMode: string
  primaryColor: string
  secondaryColor: string
  gradientPosition: number
  animationPattern: string
  pulseSpeed: number
  symmetry: string
  pointDensity: number
  lineCurves: number
  curveSmoothness: number
}>()

// Animated time value
const animatedTime = ref(0)
let animationFrameId: number | null = null

onMounted(() => {
  const animate = () => {
    animatedTime.value += props.animationSpeed
    animationFrameId = requestAnimationFrame(animate)
  }
  animate()
})

onUnmounted(() => {
  if (animationFrameId !== null) {
    cancelAnimationFrame(animationFrameId)
  }
})

// Seeded random for consistency
function seededRandom(s: number): number {
  const x = Math.sin(s) * 10000
  return x - Math.floor(x)
}

// Enhanced 3D noise functions
function noise3D(x: number, y: number, z: number): number {
  const seed1 = Math.sin(x * 12.9898 + y * 78.233 + z * 45.164) * 43758.5453
  return (seed1 - Math.floor(seed1)) * 2 - 1
}

function simplexNoise3D(x: number, y: number, z: number): number {
  // Simplified simplex-like noise
  const n1 = noise3D(x, y, z)
  const n2 = noise3D(x + 100, y + 100, z + 100)
  return (n1 + n2) * 0.5
}

function voronoiNoise3D(x: number, y: number, z: number, scale: number = 2): number {
  // Cell-based noise
  const ix = Math.floor(x * scale)
  const iy = Math.floor(y * scale)
  const iz = Math.floor(z * scale)
  
  let minDist = Infinity
  for (let dx = -1; dx <= 1; dx++) {
    for (let dy = -1; dy <= 1; dy++) {
      for (let dz = -1; dz <= 1; dz++) {
        const cx = ix + dx + seededRandom(ix + dx + iy + dy + iz + dz)
        const cy = iy + dy + seededRandom(ix + dx + iy + dy + iz + dz + 100)
        const cz = iz + dz + seededRandom(ix + dx + iy + dy + iz + dz + 200)
        const dist = Math.sqrt(
          Math.pow(x * scale - cx, 2) +
          Math.pow(y * scale - cy, 2) +
          Math.pow(z * scale - cz, 2)
        )
        minDist = Math.min(minDist, dist)
      }
    }
  }
  return minDist * 2 - 1
}

function turbulentNoise3D(x: number, y: number, z: number): number {
  return Math.abs(noise3D(x, y, z))
}

function ridgedNoise3D(x: number, y: number, z: number): number {
  return 1 - Math.abs(noise3D(x, y, z))
}

// Get noise value based on type
function getNoise(x: number, y: number, z: number, type: string): number {
  switch (type) {
    case 'simplex':
      return simplexNoise3D(x, y, z)
    case 'voronoi':
      return voronoiNoise3D(x, y, z, 0.5)
    case 'turbulent':
      return turbulentNoise3D(x, y, z)
    case 'ridged':
      return ridgedNoise3D(x, y, z)
    default: // multi-octave
      return noise3D(x, y, z)
  }
}

// Animation patterns
function getAnimationOffset(v: THREE.Vector3, time: number, pattern: string, pulseSpeed: number): number {
  const iterationFactor = Math.pow(4, props.iterations)
  const timeScale = (time / iterationFactor) * 0.00005
  
  switch (pattern) {
    case 'pulse':
      return Math.sin(timeScale * pulseSpeed) * 0.5
    case 'spiral':
      const angle = Math.atan2(v.y, v.x)
      return Math.sin(timeScale * pulseSpeed + angle * 3) * 0.5
    case 'chaos':
      return getNoise(v.x * 0.05 + timeScale, v.y * 0.05, v.z * 0.05, 'turbulent')
    case 'breathe':
      const dist = v.length()
      return Math.sin(timeScale * pulseSpeed + dist * 0.1) * 0.3
    case 'twist':
      const twist = Math.atan2(v.y, v.x) + timeScale * pulseSpeed
      return Math.sin(twist * 2) * 0.4
    default: // wave
      return Math.sin(timeScale + v.length() * 0.3) * 0.5 + 0.5
  }
}

// Color calculation with gradient support
function getColor(v: THREE.Vector3, waveValue: number, colorMode: string, primaryColor: string, secondaryColor: string, gradientPos: number): THREE.Color {
  const primary = new THREE.Color(primaryColor)
  const secondary = new THREE.Color(secondaryColor)
  
  switch (colorMode) {
    case 'gradient':
      const t = (v.length() / props.size) * gradientPos
      return primary.clone().lerp(secondary, Math.min(Math.max(t, 0), 1))
    case 'cycle':
      const angle = (Math.atan2(v.y, v.x) + Math.PI) / (2 * Math.PI)
      return primary.clone().lerp(secondary, angle)
    default: // single
      const intensity = 0.8 + waveValue * 0.4
      return primary.clone().multiplyScalar(intensity)
  }
}

// Base shape generators
function generateIcosahedronVertices(size: number): THREE.Vector3[] {
  const t = (1.0 + Math.sqrt(5.0)) / 2.0
  return [
    new THREE.Vector3(-1, t, 0).normalize().multiplyScalar(size),
    new THREE.Vector3(1, t, 0).normalize().multiplyScalar(size),
    new THREE.Vector3(-1, -t, 0).normalize().multiplyScalar(size),
    new THREE.Vector3(1, -t, 0).normalize().multiplyScalar(size),
    new THREE.Vector3(0, -1, t).normalize().multiplyScalar(size),
    new THREE.Vector3(0, 1, t).normalize().multiplyScalar(size),
    new THREE.Vector3(0, -1, -t).normalize().multiplyScalar(size),
    new THREE.Vector3(0, 1, -t).normalize().multiplyScalar(size),
    new THREE.Vector3(t, 0, -1).normalize().multiplyScalar(size),
    new THREE.Vector3(t, 0, 1).normalize().multiplyScalar(size),
    new THREE.Vector3(-t, 0, -1).normalize().multiplyScalar(size),
    new THREE.Vector3(-t, 0, 1).normalize().multiplyScalar(size),
  ]
}

function generateOctahedronVertices(size: number): THREE.Vector3[] {
  return [
    new THREE.Vector3(1, 0, 0).multiplyScalar(size),
    new THREE.Vector3(-1, 0, 0).multiplyScalar(size),
    new THREE.Vector3(0, 1, 0).multiplyScalar(size),
    new THREE.Vector3(0, -1, 0).multiplyScalar(size),
    new THREE.Vector3(0, 0, 1).multiplyScalar(size),
    new THREE.Vector3(0, 0, -1).multiplyScalar(size),
  ]
}

function generateCubeVertices(size: number): THREE.Vector3[] {
  const s = size / Math.sqrt(3)
  return [
    new THREE.Vector3(-s, -s, -s),
    new THREE.Vector3(s, -s, -s),
    new THREE.Vector3(s, s, -s),
    new THREE.Vector3(-s, s, -s),
    new THREE.Vector3(-s, -s, s),
    new THREE.Vector3(s, -s, s),
    new THREE.Vector3(s, s, s),
    new THREE.Vector3(-s, s, s),
  ]
}

function generateTetrahedronVertices(size: number): THREE.Vector3[] {
  const a = size / Math.sqrt(2)
  return [
    new THREE.Vector3(a, a, a),
    new THREE.Vector3(a, -a, -a),
    new THREE.Vector3(-a, a, -a),
    new THREE.Vector3(-a, -a, a),
  ]
}

function generateSphereVertices(size: number): THREE.Vector3[] {
  // Use icosahedron as base - it's already spherical
  return generateIcosahedronVertices(size)
}

function generateTorusVertices(size: number): THREE.Vector3[] {
  const vertices: THREE.Vector3[] = []
  const majorRadius = size * 0.7
  const minorRadius = size * 0.3
  const segments = 12

  for (let i = 0; i < segments; i++) {
    const u = (i / segments) * Math.PI * 2
    for (let j = 0; j < segments; j++) {
      const v = (j / segments) * Math.PI * 2
      const x = (majorRadius + minorRadius * Math.cos(v)) * Math.cos(u)
      const y = minorRadius * Math.sin(v)
      const z = (majorRadius + minorRadius * Math.cos(v)) * Math.sin(u)
      vertices.push(new THREE.Vector3(x, y, z))
    }
  }
  return vertices
}

// Get base shape faces
function getBaseFaces(shape: string): number[][] {
  switch (shape) {
    case 'icosahedron':
      return [
        [0, 11, 5], [0, 5, 1], [0, 1, 7], [0, 7, 10], [0, 10, 11],
        [1, 5, 9], [5, 11, 4], [11, 10, 2], [10, 7, 6], [7, 1, 8],
        [3, 9, 4], [3, 4, 2], [3, 2, 6], [3, 6, 8], [3, 8, 9],
        [4, 9, 5], [2, 4, 11], [6, 2, 10], [8, 6, 7], [9, 8, 1]
      ]
    case 'octahedron':
      return [
        [0, 2, 4], [0, 4, 3], [0, 3, 5], [0, 5, 2],
        [1, 4, 2], [1, 3, 4], [1, 5, 3], [1, 2, 5]
      ]
    case 'cube':
      return [
        [0, 1, 2], [0, 2, 3], [4, 6, 5], [4, 7, 6],
        [0, 4, 5], [0, 5, 1], [2, 6, 7], [2, 7, 3],
        [0, 3, 7], [0, 7, 4], [1, 5, 6], [1, 6, 2]
      ]
    case 'tetrahedron':
      return [
        [0, 1, 2], [0, 2, 3], [0, 3, 1], [1, 3, 2]
      ]
    default:
      return [[0, 1, 2]] // Fallback
  }
}

// Main fractal generation
function createFractalCloud(
  iterations: number,
  dimension: number,
  size: number,
  seed: number,
  noiseAmount: number,
  time: number,
  curvature: number,
  baseShape: string,
  scaleX: number,
  scaleY: number,
  scaleZ: number,
  noiseType: string,
  turbulence: number,
  branchProbability: number,
  colorMode: string,
  primaryColor: string,
  secondaryColor: string,
  gradientPosition: number,
  animationPattern: string,
  pulseSpeed: number,
  symmetry: string,
  pointDensity: number,
  lineCurves: number,
  curveSmoothness: number
) {
  const positions: number[] = []
  const colors: number[] = []

  function subdivideTriangle(
    v1: THREE.Vector3,
    v2: THREE.Vector3,
    v3: THREE.Vector3,
    depth: number,
    s: number
  ) {
    // Apply density culling
    if (seededRandom(s * 12345) > pointDensity) return

    if (depth === 0) {
      const hash = s * 1000
      const keepProbability = (dimension / 3.0) * branchProbability

      const wave1 = getAnimationOffset(v1, time, animationPattern, pulseSpeed)
      const wave2 = getAnimationOffset(v2, time, animationPattern, pulseSpeed)
      const wave3 = getAnimationOffset(v3, time, animationPattern, pulseSpeed)

      const color1 = getColor(v1, wave1, colorMode, primaryColor, secondaryColor, gradientPosition)
      const color2 = getColor(v2, wave2, colorMode, primaryColor, secondaryColor, gradientPosition)
      const color3 = getColor(v3, wave3, colorMode, primaryColor, secondaryColor, gradientPosition)

      // Helper function to create curved line between two points
      function addCurvedLine(p1: THREE.Vector3, p2: THREE.Vector3, c1: THREE.Color, c2: THREE.Color, curveLevel: number) {
        if (curveLevel === 0) {
          // Straight line
          positions.push(p1.x, p1.y, p1.z, p2.x, p2.y, p2.z)
          colors.push(c1.r, c1.g, c1.b, c2.r, c2.g, c2.b)
        } else {
          // Curved line with subdivision
          const segments = curveLevel * 3 + 1
          const curve = new THREE.QuadraticBezierCurve3(
            p1,
            new THREE.Vector3().addVectors(p1, p2).multiplyScalar(0.5).add(
              new THREE.Vector3().subVectors(p2, p1).normalize()
                .applyAxisAngle(new THREE.Vector3(0, 0, 1), Math.PI / 2)
                .multiplyScalar(p1.distanceTo(p2) * curveSmoothness * 0.2 *
                  Math.sin(time * 0.0001 + p1.length() * 0.1))
            ),
            p2
          )

          const curvePoints = curve.getPoints(segments)
          for (let i = 0; i < curvePoints.length - 1; i++) {
            const t1 = i / (curvePoints.length - 1)
            const t2 = (i + 1) / (curvePoints.length - 1)
            const interpolatedColor1 = c1.clone().lerp(c2, t1)
            const interpolatedColor2 = c1.clone().lerp(c2, t2)

            positions.push(
              curvePoints[i].x, curvePoints[i].y, curvePoints[i].z,
              curvePoints[i + 1].x, curvePoints[i + 1].y, curvePoints[i + 1].z
            )
            colors.push(
              interpolatedColor1.r, interpolatedColor1.g, interpolatedColor1.b,
              interpolatedColor2.r, interpolatedColor2.g, interpolatedColor2.b
            )
          }
        }
      }

      // Draw edges with probability and curves
      if (seededRandom(hash) < keepProbability) {
        addCurvedLine(v1, v2, color1, color2, lineCurves)
      }
      if (seededRandom(hash + 1) < keepProbability) {
        addCurvedLine(v2, v3, color2, color3, lineCurves)
      }
      if (seededRandom(hash + 2) < keepProbability) {
        addCurvedLine(v3, v1, color3, color1, lineCurves)
      }
    } else {
      const displacement = size / Math.pow(2, depth + 2)
      const dimFactor = (dimension - 1.0) / 2.0

      const m1 = new THREE.Vector3().addVectors(v1, v2).multiplyScalar(0.5)
      const m2 = new THREE.Vector3().addVectors(v2, v3).multiplyScalar(0.5)
      const m3 = new THREE.Vector3().addVectors(v3, v1).multiplyScalar(0.5)

      const rand1 = seededRandom(s * 7 + depth + seed)
      const rand2 = seededRandom(s * 11 + depth + seed)
      const rand3 = seededRandom(s * 13 + depth + seed)

      const iterationFactor = Math.pow(4, iterations)
      const timeScale = (time / iterationFactor) * 0.00005

      // Enhanced noise with multiple patterns
      const noise1 = getNoise(m1.x * 0.03 + timeScale, m1.y * 0.03, m1.z * 0.03, noiseType)
      const noise2 = getNoise(m2.x * 0.03, m2.y * 0.03 + timeScale, m2.z * 0.03, noiseType)
      const noise3 = getNoise(m3.x * 0.03, m3.y * 0.03, m3.z * 0.03 + timeScale, noiseType)

      // Add turbulence
      const turb1 = turbulentNoise3D(m1.x * 0.1, m1.y * 0.1, m1.z * 0.1) * turbulence
      const turb2 = turbulentNoise3D(m2.x * 0.1, m2.y * 0.1, m2.z * 0.1) * turbulence
      const turb3 = turbulentNoise3D(m3.x * 0.1, m3.y * 0.1, m3.z * 0.1) * turbulence

      const curveFactor = curvature / (1 + iterations * 0.5)
      const n1 = m1.clone().normalize().multiplyScalar(displacement * (rand1 - 0.5 + noise1 * noiseAmount + turb1) * curveFactor * dimFactor)
      const n2 = m2.clone().normalize().multiplyScalar(displacement * (rand2 - 0.5 + noise2 * noiseAmount + turb2) * curveFactor * dimFactor)
      const n3 = m3.clone().normalize().multiplyScalar(displacement * (rand3 - 0.5 + noise3 * noiseAmount + turb3) * curveFactor * dimFactor)

      m1.add(n1)
      m2.add(n2)
      m3.add(n3)

      subdivideTriangle(v1, m1, m3, depth - 1, s * 2)
      subdivideTriangle(v2, m2, m1, depth - 1, s * 3)
      subdivideTriangle(v3, m3, m2, depth - 1, s * 5)
      subdivideTriangle(m1, m2, m3, depth - 1, s * 7)
    }
  }

  // Get base geometry
  let vertices: THREE.Vector3[]
  let faces: number[][]

  switch (baseShape) {
    case 'sphere':
      vertices = generateSphereVertices(size)
      faces = getBaseFaces('icosahedron') // Sphere uses icosahedron structure
      break
    case 'torus':
      vertices = generateTorusVertices(size)
      faces = []
      // Generate torus faces by connecting adjacent vertices
      const segments = 12
      for (let i = 0; i < segments; i++) {
        for (let j = 0; j < segments; j++) {
          const a = i * segments + j
          const b = i * segments + ((j + 1) % segments)
          const c = ((i + 1) % segments) * segments + j
          const d = ((i + 1) % segments) * segments + ((j + 1) % segments)
          faces.push([a, b, d])
          faces.push([a, d, c])
        }
      }
      break
    case 'octahedron':
      vertices = generateOctahedronVertices(size)
      faces = getBaseFaces('octahedron')
      break
    case 'cube':
      vertices = generateCubeVertices(size)
      faces = getBaseFaces('cube')
      break
    case 'tetrahedron':
      vertices = generateTetrahedronVertices(size)
      faces = getBaseFaces('tetrahedron')
      break
    default:
      vertices = generateIcosahedronVertices(size)
      faces = getBaseFaces('icosahedron')
  }

  // Apply asymmetric scaling
  vertices = vertices.map(v => new THREE.Vector3(v.x * scaleX, v.y * scaleY, v.z * scaleZ))

  // Apply symmetry
  if (symmetry !== 'none') {
    const originalVertices = [...vertices]
    if (symmetry === 'x-axis' || symmetry === 'octant') {
      vertices.push(...originalVertices.map(v => new THREE.Vector3(-v.x, v.y, v.z)))
    }
    if (symmetry === 'y-axis' || symmetry === 'octant') {
      vertices.push(...originalVertices.map(v => new THREE.Vector3(v.x, -v.y, v.z)))
    }
    if (symmetry === 'z-axis' || symmetry === 'octant') {
      vertices.push(...originalVertices.map(v => new THREE.Vector3(v.x, v.y, -v.z)))
    }
    if (symmetry === 'radial') {
      for (let i = 1; i < 6; i++) {
        const angle = (i / 6) * Math.PI * 2
        vertices.push(...originalVertices.map(v => {
          return new THREE.Vector3(
            v.x * Math.cos(angle) - v.z * Math.sin(angle),
            v.y,
            v.x * Math.sin(angle) + v.z * Math.cos(angle)
          )
        }))
      }
    }
  }

  // Subdivide faces
  faces.forEach((face, idx) => {
    if (face[0] < vertices.length && face[1] < vertices.length && face[2] < vertices.length) {
      subdivideTriangle(
        vertices[face[0]],
        vertices[face[1]],
        vertices[face[2]],
        iterations,
        idx + 1 + seed
      )
    }
  })

  const geometry = new THREE.BufferGeometry()
  geometry.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3))
  geometry.setAttribute('color', new THREE.Float32BufferAttribute(colors, 3))
  return geometry
}

const fractalGeometry = computed(() => {
  return createFractalCloud(
    props.iterations,
    props.dimension,
    props.size,
    props.seed,
    props.noiseAmount,
    animatedTime.value,
    props.curvature,
    props.baseShape,
    props.scaleX,
    props.scaleY,
    props.scaleZ,
    props.noiseType,
    props.turbulence,
    props.branchProbability,
    props.colorMode,
    props.primaryColor,
    props.secondaryColor,
    props.gradientPosition,
    props.animationPattern,
    props.pulseSpeed,
    props.symmetry,
    props.pointDensity,
    props.lineCurves,
    props.curveSmoothness
  )
})

// Material based on render mode
const fractalMaterial = computed(() => {
  if (props.renderMode === 'points') {
    return new THREE.PointsMaterial({
      vertexColors: true,
      size: 3,
      transparent: true,
      opacity: props.opacity,
      sizeAttenuation: true,
    })
  } else {
    return new THREE.LineBasicMaterial({
      vertexColors: true,
      transparent: true,
      opacity: props.opacity,
    })
  }
})

// Pulsing scale effect
const pulseScale = computed(() => {
  if (props.animationPattern === 'pulse' || props.animationPattern === 'breathe') {
    const pulseValue = Math.sin(animatedTime.value * props.pulseSpeed * 0.001) * 0.15 + 1
    return pulseValue
  }
  return 1.0
})
</script>

<template>
  <!-- Render based on mode with pulse/breathe scale -->
  <TresGroup :scale="[pulseScale, pulseScale, pulseScale]">
    <TresPoints
      v-if="renderMode === 'points'"
      :geometry="fractalGeometry"
      :material="fractalMaterial"
      :position="[0, 0, 0]"
    />
    <TresLineSegments
      v-else
      :geometry="fractalGeometry"
      :material="fractalMaterial"
      :position="[0, 0, 0]"
    />
  </TresGroup>
</template>