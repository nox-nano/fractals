<script setup lang="ts">
import { shallowRef, computed, watch } from 'vue'
import * as THREE from 'three'

const props = defineProps<{
  layers: number
  pointsPerEdge: number
  multiplier: number
  pyramidSize: number
  color: string
  lineOpacity: number
  showPoints: boolean
  showWireframe: boolean
}>()

// Create modulo web geometry with triangular slices from base to apex
const moduloWebGeometry = computed(() => {
  const positions: number[] = []
  const colors: number[] = []
  const baseColor = new THREE.Color(props.color)

  // Generate triangular slices from base (largest) to apex (point)
  for (let slice = 0; slice < props.layers; slice++) {
    const t = props.layers > 1 ? slice / (props.layers - 1) : 0

    // Scale decreases from 1 (base) to 0 (apex)
    const scale = 1 - t

    // Y position from bottom to top
    const y = -props.pyramidSize / 2 + t * props.pyramidSize

    // Generate points only on the edges of the equilateral triangle
    const N = props.pointsPerEdge
    const points: THREE.Vector3[] = []

    // Triangle vertices at this scale
    const size = props.pyramidSize * scale
    const height = size * Math.sqrt(3) / 2

    // Three corners of equilateral triangle (centered)
    const v1 = new THREE.Vector3(0, y, height * 2 / 3)
    const v2 = new THREE.Vector3(-size / 2, y, -height / 3)
    const v3 = new THREE.Vector3(size / 2, y, -height / 3)

    // Generate points only on the three edges (perimeter)
    // Edge 1: from v1 to v2
    for (let i = 0; i < N; i++) {
      const t = i / (N - 1)
      const point = new THREE.Vector3()
      point.lerpVectors(v1, v2, t)
      points.push(point)
    }

    // Edge 2: from v2 to v3 (skip first point to avoid duplicate)
    for (let i = 1; i < N; i++) {
      const t = i / (N - 1)
      const point = new THREE.Vector3()
      point.lerpVectors(v2, v3, t)
      points.push(point)
    }

    // Edge 3: from v3 to v1 (skip first and last to avoid duplicates)
    for (let i = 1; i < N - 1; i++) {
      const t = i / (N - 1)
      const point = new THREE.Vector3()
      point.lerpVectors(v3, v1, t)
      points.push(point)
    }

    // Create modulo connections for this slice
    createModuloConnections(points, positions, colors, baseColor, 1.0)
  }

  const geometry = new THREE.BufferGeometry()
  geometry.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3))
  geometry.setAttribute('color', new THREE.Float32BufferAttribute(colors, 3))

  return geometry
})

function createModuloConnections(
  points: THREE.Vector3[],
  positions: number[],
  colors: number[],
  baseColor: THREE.Color,
  intensityMultiplier: number
) {
  const N = points.length
  if (N === 0) return

  const edgeUsageMap = new Map<string, number>()

  // Count edge usage
  for (let i = 0; i < N; i++) {
    const targetIndex = Math.floor((i * props.multiplier) % N)
    const edgeKey = [Math.min(i, targetIndex), Math.max(i, targetIndex)].join(',')
    edgeUsageMap.set(edgeKey, (edgeUsageMap.get(edgeKey) || 0) + 1)
  }

  const maxUsage = Math.max(...Array.from(edgeUsageMap.values()), 1)

  // Create connections
  for (let i = 0; i < N; i++) {
    const targetIndex = Math.floor((i * props.multiplier) % N)
    if (i === targetIndex) continue

    const p1 = points[i]
    const p2 = points[targetIndex]

    const edgeKey = [Math.min(i, targetIndex), Math.max(i, targetIndex)].join(',')
    const usage = edgeUsageMap.get(edgeKey) || 1
    const intensity = Math.pow(usage / maxUsage, 0.6) * intensityMultiplier

    // Simple straight line connection
    positions.push(p1.x, p1.y, p1.z)
    positions.push(p2.x, p2.y, p2.z)

    colors.push(
      baseColor.r * intensity,
      baseColor.g * intensity,
      baseColor.b * intensity
    )
    colors.push(
      baseColor.r * intensity,
      baseColor.g * intensity,
      baseColor.b * intensity
    )
  }
}

// Pyramid wireframe geometry
const pyramidWireframeGeometry = computed(() => {
  const positions: number[] = []

  // Generate all slices
  for (let slice = 0; slice < props.layers; slice++) {
    const t = props.layers > 1 ? slice / (props.layers - 1) : 0
    const scale = 1 - t
    const y = -props.pyramidSize / 2 + t * props.pyramidSize

    const N = props.pointsPerEdge
    const size = props.pyramidSize * scale
    const height = size * Math.sqrt(3) / 2

    const v1 = new THREE.Vector3(0, y, height * 2 / 3)
    const v2 = new THREE.Vector3(-size / 2, y, -height / 3)
    const v3 = new THREE.Vector3(size / 2, y, -height / 3)

    // Generate grid points
    const slicePoints: THREE.Vector3[] = []
    for (let i = 0; i < N; i++) {
      const ti = i / (N - 1)

      for (let j = 0; j <= i; j++) {
        const tj = i > 0 ? j / i : 0

        const u = 1 - ti
        const v = ti * (1 - tj)
        const w = ti * tj

        const point = new THREE.Vector3()
        point.addScaledVector(v1, u)
        point.addScaledVector(v2, v)
        point.addScaledVector(v3, w)

        slicePoints.push(point)
      }
    }

    // Draw triangle edges for this slice
    if (slicePoints.length >= 3) {
      // Draw perimeter
      const perimeter: number[] = []

      // Edge 1: from v1 towards v2
      for (let i = 0; i < N; i++) {
        let idx = 0
        for (let k = 0; k < i; k++) {
          idx += k + 1
        }
        perimeter.push(idx)
      }

      // Edge 2: from v2 towards v3 (along bottom)
      for (let i = N - 1; i >= 0; i--) {
        let idx = 0
        for (let k = 0; k < i; k++) {
          idx += k + 1
        }
        idx += i // Last point on row i
        perimeter.push(idx)
      }

      // Draw perimeter edges
      for (let i = 0; i < perimeter.length - 1; i++) {
        const p1 = slicePoints[perimeter[i]]
        const p2 = slicePoints[perimeter[i + 1]]
        if (p1 && p2) {
          positions.push(p1.x, p1.y, p1.z)
          positions.push(p2.x, p2.y, p2.z)
        }
      }

      // Draw internal grid lines
      for (let i = 0; i < N - 1; i++) {
        let rowStart = 0
        for (let k = 0; k < i; k++) {
          rowStart += k + 1
        }

        const nextRowStart = rowStart + i + 1

        for (let j = 0; j <= i; j++) {
          const idx1 = rowStart + j
          const idx2 = nextRowStart + j
          const idx3 = nextRowStart + j + 1

          const p1 = slicePoints[idx1]
          const p2 = slicePoints[idx2]
          const p3 = slicePoints[idx3]

          if (p1 && p2) {
            positions.push(p1.x, p1.y, p1.z)
            positions.push(p2.x, p2.y, p2.z)
          }
          if (p1 && p3) {
            positions.push(p1.x, p1.y, p1.z)
            positions.push(p3.x, p3.y, p3.z)
          }
        }
      }
    }
  }

  // Connect corresponding points between slices
  for (let slice = 0; slice < props.layers - 1; slice++) {
    const t1 = slice / (props.layers - 1)
    const t2 = (slice + 1) / (props.layers - 1)

    const scale1 = 1 - t1
    const scale2 = 1 - t2

    const y1 = -props.pyramidSize / 2 + t1 * props.pyramidSize
    const y2 = -props.pyramidSize / 2 + t2 * props.pyramidSize

    const N = props.pointsPerEdge

    // Generate points for both slices
    const getSlicePoints = (y: number, scale: number) => {
      const size = props.pyramidSize * scale
      const height = size * Math.sqrt(3) / 2
      const v1 = new THREE.Vector3(0, y, height * 2 / 3)
      const v2 = new THREE.Vector3(-size / 2, y, -height / 3)
      const v3 = new THREE.Vector3(size / 2, y, -height / 3)

      const pts: THREE.Vector3[] = []
      for (let i = 0; i < N; i++) {
        const ti = i / (N - 1)
        for (let j = 0; j <= i; j++) {
          const tj = i > 0 ? j / i : 0
          const u = 1 - ti
          const v = ti * (1 - tj)
          const w = ti * tj
          const point = new THREE.Vector3()
          point.addScaledVector(v1, u)
          point.addScaledVector(v2, v)
          point.addScaledVector(v3, w)
          pts.push(point)
        }
      }
      return pts
    }

    const slice1Points = getSlicePoints(y1, scale1)
    const slice2Points = getSlicePoints(y2, scale2)

    // Connect corresponding points
    const minLen = Math.min(slice1Points.length, slice2Points.length)
    for (let i = 0; i < minLen; i++) {
      const p1 = slice1Points[i]
      const p2 = slice2Points[i]
      positions.push(p1.x, p1.y, p1.z)
      positions.push(p2.x, p2.y, p2.z)
    }
  }

  const geometry = new THREE.BufferGeometry()
  geometry.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3))

  return geometry
})

// Points geometry - only edge points
const pointsGeometry = computed(() => {
  const positions: number[] = []

  for (let slice = 0; slice < props.layers; slice++) {
    const t = props.layers > 1 ? slice / (props.layers - 1) : 0
    const scale = 1 - t
    const y = -props.pyramidSize / 2 + t * props.pyramidSize

    const N = props.pointsPerEdge
    const size = props.pyramidSize * scale
    const height = size * Math.sqrt(3) / 2

    const v1 = new THREE.Vector3(0, y, height * 2 / 3)
    const v2 = new THREE.Vector3(-size / 2, y, -height / 3)
    const v3 = new THREE.Vector3(size / 2, y, -height / 3)

    // Edge 1: from v1 to v2
    for (let i = 0; i < N; i++) {
      const t = i / (N - 1)
      const point = new THREE.Vector3()
      point.lerpVectors(v1, v2, t)
      positions.push(point.x, point.y, point.z)
    }

    // Edge 2: from v2 to v3 (skip first point)
    for (let i = 1; i < N; i++) {
      const t = i / (N - 1)
      const point = new THREE.Vector3()
      point.lerpVectors(v2, v3, t)
      positions.push(point.x, point.y, point.z)
    }

    // Edge 3: from v3 to v1 (skip first and last)
    for (let i = 1; i < N - 1; i++) {
      const t = i / (N - 1)
      const point = new THREE.Vector3()
      point.lerpVectors(v3, v1, t)
      positions.push(point.x, point.y, point.z)
    }
  }

  const geometry = new THREE.BufferGeometry()
  geometry.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3))

  return geometry
})

// Materials
const lineMaterial = shallowRef(
  new THREE.LineBasicMaterial({
    vertexColors: true,
    transparent: true,
    opacity: props.lineOpacity,
    blending: THREE.AdditiveBlending,
    linewidth: 2,
  })
)

watch(() => props.lineOpacity, (newOpacity) => {
  lineMaterial.value.opacity = newOpacity
})

const wireframeMaterial = shallowRef(
  new THREE.LineBasicMaterial({
    color: new THREE.Color(props.color),
    transparent: true,
    opacity: 0.15,
    linewidth: 1,
  })
)

watch(() => props.color, (newColor) => {
  wireframeMaterial.value.color.set(newColor)
})

const pointsMaterial = shallowRef(
  new THREE.PointsMaterial({
    color: new THREE.Color(props.color),
    size: 0.08,
    transparent: true,
    opacity: 0.9,
    blending: THREE.AdditiveBlending,
  })
)

watch(() => props.color, (newColor) => {
  pointsMaterial.value.color.set(newColor)
})
</script>

<template>
  <!-- Pyramid wireframe -->
  <TresLineSegments
    v-if="showWireframe"
    :geometry="pyramidWireframeGeometry"
    :material="wireframeMaterial"
    :position="[0, 0, 0]"
  />

  <!-- Modulo web lines -->
  <TresLineSegments
    :geometry="moduloWebGeometry"
    :material="lineMaterial"
    :position="[0, 0, 0]"
  />

  <!-- Point cloud -->
  <TresPoints
    v-if="showPoints"
    :geometry="pointsGeometry"
    :material="pointsMaterial"
    :position="[0, 0, 0]"
  />
</template>
