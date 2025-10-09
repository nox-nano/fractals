<script setup lang="ts">
import { shallowRef, computed, watch } from 'vue'
import * as THREE from 'three'

const props = defineProps<{
  layers: number
  pointsPerEdge: number
  multiplier: number
  cubeSize: number
  color: string
  lineOpacity: number
  showPoints: boolean
  showWireframe: boolean
}>()

// Create modulo web geometry with square slices in three perpendicular directions
const moduloWebGeometry = computed(() => {
  const positions: number[] = []
  const colors: number[] = []
  const baseColor = new THREE.Color(props.color)
  const halfSize = props.cubeSize / 2

  // Generate slices perpendicular to X-axis (YZ planes)
  for (let slice = 0; slice < props.layers; slice++) {
    const t = props.layers > 1 ? slice / (props.layers - 1) : 0.5
    const x = (t * 2 - 1) * halfSize // -halfSize to +halfSize

    const N = props.pointsPerEdge
    const points: THREE.Vector3[] = []

    // Generate points only on the perimeter of the square (4 edges)
    // Edge 1: Top (y = halfSize, z varies)
    for (let i = 0; i < N; i++) {
      const tz = i / (N - 1)
      const z = (tz * 2 - 1) * halfSize
      points.push(new THREE.Vector3(x, halfSize, z))
    }

    // Edge 2: Right (z = halfSize, y varies, skip first point)
    for (let i = 1; i < N; i++) {
      const ty = 1 - i / (N - 1) // Go downward
      const y = (ty * 2 - 1) * halfSize
      points.push(new THREE.Vector3(x, y, halfSize))
    }

    // Edge 3: Bottom (y = -halfSize, z varies backwards, skip first point)
    for (let i = 1; i < N; i++) {
      const tz = 1 - i / (N - 1) // Go backwards
      const z = (tz * 2 - 1) * halfSize
      points.push(new THREE.Vector3(x, -halfSize, z))
    }

    // Edge 4: Left (z = -halfSize, y varies upward, skip first and last points)
    for (let i = 1; i < N - 1; i++) {
      const ty = i / (N - 1) // Go upward
      const y = (ty * 2 - 1) * halfSize
      points.push(new THREE.Vector3(x, y, -halfSize))
    }

    // Create modulo connections for this slice
    createModuloConnections(points, positions, colors, baseColor, 1.0)
  }

  // Generate slices perpendicular to Y-axis (XZ planes)
  for (let slice = 0; slice < props.layers; slice++) {
    const t = props.layers > 1 ? slice / (props.layers - 1) : 0.5
    const y = (t * 2 - 1) * halfSize

    const N = props.pointsPerEdge
    const points: THREE.Vector3[] = []

    // Generate points only on the perimeter of the square (4 edges)
    // Edge 1: Front (z = halfSize, x varies)
    for (let i = 0; i < N; i++) {
      const tx = i / (N - 1)
      const x = (tx * 2 - 1) * halfSize
      points.push(new THREE.Vector3(x, y, halfSize))
    }

    // Edge 2: Right (x = halfSize, z varies, skip first point)
    for (let i = 1; i < N; i++) {
      const tz = 1 - i / (N - 1) // Go backward
      const z = (tz * 2 - 1) * halfSize
      points.push(new THREE.Vector3(halfSize, y, z))
    }

    // Edge 3: Back (z = -halfSize, x varies backwards, skip first point)
    for (let i = 1; i < N; i++) {
      const tx = 1 - i / (N - 1) // Go backwards
      const x = (tx * 2 - 1) * halfSize
      points.push(new THREE.Vector3(x, y, -halfSize))
    }

    // Edge 4: Left (x = -halfSize, z varies forward, skip first and last points)
    for (let i = 1; i < N - 1; i++) {
      const tz = i / (N - 1) // Go forward
      const z = (tz * 2 - 1) * halfSize
      points.push(new THREE.Vector3(-halfSize, y, z))
    }

    createModuloConnections(points, positions, colors, baseColor, 0.8)
  }

  // Generate slices perpendicular to Z-axis (XY planes)
  for (let slice = 0; slice < props.layers; slice++) {
    const t = props.layers > 1 ? slice / (props.layers - 1) : 0.5
    const z = (t * 2 - 1) * halfSize

    const N = props.pointsPerEdge
    const points: THREE.Vector3[] = []

    // Generate points only on the perimeter of the square (4 edges)
    // Edge 1: Top (y = halfSize, x varies)
    for (let i = 0; i < N; i++) {
      const tx = i / (N - 1)
      const x = (tx * 2 - 1) * halfSize
      points.push(new THREE.Vector3(x, halfSize, z))
    }

    // Edge 2: Right (x = halfSize, y varies, skip first point)
    for (let i = 1; i < N; i++) {
      const ty = 1 - i / (N - 1) // Go downward
      const y = (ty * 2 - 1) * halfSize
      points.push(new THREE.Vector3(halfSize, y, z))
    }

    // Edge 3: Bottom (y = -halfSize, x varies backwards, skip first point)
    for (let i = 1; i < N; i++) {
      const tx = 1 - i / (N - 1) // Go backwards
      const x = (tx * 2 - 1) * halfSize
      points.push(new THREE.Vector3(x, -halfSize, z))
    }

    // Edge 4: Left (x = -halfSize, y varies upward, skip first and last points)
    for (let i = 1; i < N - 1; i++) {
      const ty = i / (N - 1) // Go upward
      const y = (ty * 2 - 1) * halfSize
      points.push(new THREE.Vector3(-halfSize, y, z))
    }

    createModuloConnections(points, positions, colors, baseColor, 0.6)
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
  const edgeUsageMap = new Map<string, number>()
  const edgeCountMap = new Map<string, number>()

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

// Cube wireframe geometry - edges of the cube and grid lines
const cubeWireframeGeometry = computed(() => {
  const positions: number[] = []
  const halfSize = props.cubeSize / 2

  // Store all slices
  const xSlices: THREE.Vector3[][] = []
  const ySlices: THREE.Vector3[][] = []
  const zSlices: THREE.Vector3[][] = []

  // Generate X-axis slices (YZ planes)
  for (let slice = 0; slice < props.layers; slice++) {
    const t = props.layers > 1 ? slice / (props.layers - 1) : 0.5
    const x = (t * 2 - 1) * halfSize

    const N = props.pointsPerEdge
    const slicePoints: THREE.Vector3[] = []

    for (let i = 0; i < N; i++) {
      const ty = i / (N - 1)
      const y = (ty * 2 - 1) * halfSize

      for (let j = 0; j < N; j++) {
        const tz = j / (N - 1)
        const z = (tz * 2 - 1) * halfSize
        slicePoints.push(new THREE.Vector3(x, y, z))
      }
    }
    xSlices.push(slicePoints)

    // Draw grid on this slice
    const N2 = props.pointsPerEdge
    // Horizontal lines (constant y)
    for (let i = 0; i < N2; i++) {
      for (let j = 0; j < N2 - 1; j++) {
        const idx1 = i * N2 + j
        const idx2 = i * N2 + (j + 1)
        const p1 = slicePoints[idx1]
        const p2 = slicePoints[idx2]
        positions.push(p1.x, p1.y, p1.z)
        positions.push(p2.x, p2.y, p2.z)
      }
    }
    // Vertical lines (constant z)
    for (let j = 0; j < N2; j++) {
      for (let i = 0; i < N2 - 1; i++) {
        const idx1 = i * N2 + j
        const idx2 = (i + 1) * N2 + j
        const p1 = slicePoints[idx1]
        const p2 = slicePoints[idx2]
        positions.push(p1.x, p1.y, p1.z)
        positions.push(p2.x, p2.y, p2.z)
      }
    }
  }

  // Connect adjacent X slices
  for (let slice = 0; slice < props.layers - 1; slice++) {
    const currentSlice = xSlices[slice]
    const nextSlice = xSlices[slice + 1]
    for (let i = 0; i < currentSlice.length; i++) {
      const p1 = currentSlice[i]
      const p2 = nextSlice[i]
      positions.push(p1.x, p1.y, p1.z)
      positions.push(p2.x, p2.y, p2.z)
    }
  }

  const geometry = new THREE.BufferGeometry()
  geometry.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3))

  return geometry
})

// Points geometry - edge-only points
const pointsGeometry = computed(() => {
  const positions: number[] = []
  const uniquePoints = new Map<string, THREE.Vector3>()
  const halfSize = props.cubeSize / 2
  const N = props.pointsPerEdge

  const addUniquePoint = (x: number, y: number, z: number) => {
    const key = `${x.toFixed(4)},${y.toFixed(4)},${z.toFixed(4)}`
    if (!uniquePoints.has(key)) {
      uniquePoints.set(key, new THREE.Vector3(x, y, z))
    }
  }

  // Add points from all slices (edge-only for each square)
  for (let slice = 0; slice < props.layers; slice++) {
    const t = props.layers > 1 ? slice / (props.layers - 1) : 0.5

    // X slices (YZ planes)
    const x = (t * 2 - 1) * halfSize
    // Edge 1: Top
    for (let i = 0; i < N; i++) {
      const tz = i / (N - 1)
      const z = (tz * 2 - 1) * halfSize
      addUniquePoint(x, halfSize, z)
    }
    // Edge 2: Right
    for (let i = 1; i < N; i++) {
      const ty = 1 - i / (N - 1)
      const y = (ty * 2 - 1) * halfSize
      addUniquePoint(x, y, halfSize)
    }
    // Edge 3: Bottom
    for (let i = 1; i < N; i++) {
      const tz = 1 - i / (N - 1)
      const z = (tz * 2 - 1) * halfSize
      addUniquePoint(x, -halfSize, z)
    }
    // Edge 4: Left
    for (let i = 1; i < N - 1; i++) {
      const ty = i / (N - 1)
      const y = (ty * 2 - 1) * halfSize
      addUniquePoint(x, y, -halfSize)
    }

    // Y slices (XZ planes)
    const y = (t * 2 - 1) * halfSize
    // Edge 1: Front
    for (let i = 0; i < N; i++) {
      const tx = i / (N - 1)
      const x = (tx * 2 - 1) * halfSize
      addUniquePoint(x, y, halfSize)
    }
    // Edge 2: Right
    for (let i = 1; i < N; i++) {
      const tz = 1 - i / (N - 1)
      const z = (tz * 2 - 1) * halfSize
      addUniquePoint(halfSize, y, z)
    }
    // Edge 3: Back
    for (let i = 1; i < N; i++) {
      const tx = 1 - i / (N - 1)
      const x = (tx * 2 - 1) * halfSize
      addUniquePoint(x, y, -halfSize)
    }
    // Edge 4: Left
    for (let i = 1; i < N - 1; i++) {
      const tz = i / (N - 1)
      const z = (tz * 2 - 1) * halfSize
      addUniquePoint(-halfSize, y, z)
    }

    // Z slices (XY planes)
    const z = (t * 2 - 1) * halfSize
    // Edge 1: Top
    for (let i = 0; i < N; i++) {
      const tx = i / (N - 1)
      const x = (tx * 2 - 1) * halfSize
      addUniquePoint(x, halfSize, z)
    }
    // Edge 2: Right
    for (let i = 1; i < N; i++) {
      const ty = 1 - i / (N - 1)
      const y = (ty * 2 - 1) * halfSize
      addUniquePoint(halfSize, y, z)
    }
    // Edge 3: Bottom
    for (let i = 1; i < N; i++) {
      const tx = 1 - i / (N - 1)
      const x = (tx * 2 - 1) * halfSize
      addUniquePoint(x, -halfSize, z)
    }
    // Edge 4: Left
    for (let i = 1; i < N - 1; i++) {
      const ty = i / (N - 1)
      const y = (ty * 2 - 1) * halfSize
      addUniquePoint(-halfSize, y, z)
    }
  }

  uniquePoints.forEach(point => {
    positions.push(point.x, point.y, point.z)
  })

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
  <!-- Cube wireframe -->
  <TresLineSegments
    v-if="showWireframe"
    :geometry="cubeWireframeGeometry"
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
