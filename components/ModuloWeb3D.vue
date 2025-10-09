<script setup lang="ts">
import { shallowRef, computed, watch } from 'vue'
import * as THREE from 'three'

const props = defineProps<{
  layers: number
  pointsPerCircle: number
  multiplier: number
  sphereRadius: number
  color: string
  lineOpacity: number
  showPoints: boolean
  showWireframe: boolean
}>()

// Create modulo web geometry with spherical slices in both directions
const moduloWebGeometry = computed(() => {
  const positions: number[] = []
  const colors: number[] = []
  const baseColor = new THREE.Color(props.color)

  // Generate horizontal slices (Y-axis slices)
  for (let slice = 0; slice < props.layers; slice++) {
    const t = props.layers > 1 ? slice / (props.layers - 1) : 0.5
    const y = (t * 2 - 1) * props.sphereRadius

    const sliceRadius = Math.sqrt(Math.max(0, props.sphereRadius * props.sphereRadius - y * y))
    const N = props.pointsPerCircle

    const points: THREE.Vector3[] = []
    for (let i = 0; i < N; i++) {
      const angle = (Math.PI * 2 * i) / N - Math.PI / 2
      const x = Math.cos(angle) * sliceRadius
      const z = Math.sin(angle) * sliceRadius
      const point = new THREE.Vector3(x, y, z)
      points.push(point)
    }

    // Create modulo connections for this horizontal slice
    const edgeUsageMap = new Map<string, number>()
    const edgeCountMap = new Map<string, number>()

    for (let i = 0; i < N; i++) {
      const targetIndex = Math.floor((i * props.multiplier) % N)
      const edgeKey = [Math.min(i, targetIndex), Math.max(i, targetIndex)].join(',')
      edgeUsageMap.set(edgeKey, (edgeUsageMap.get(edgeKey) || 0) + 1)
    }

    const maxUsage = Math.max(...Array.from(edgeUsageMap.values()), 1)
    const curveSegments = 8

    for (let i = 0; i < N; i++) {
      const targetIndex = Math.floor((i * props.multiplier) % N)
      const p1 = points[i]
      const p2 = points[targetIndex]

      if (i === targetIndex) continue

      const edgeKey = [Math.min(i, targetIndex), Math.max(i, targetIndex)].join(',')
      const usage = edgeUsageMap.get(edgeKey) || 1
      const intensity = Math.pow(usage / maxUsage, 0.6)

      const occurrence = edgeCountMap.get(edgeKey) || 0
      edgeCountMap.set(edgeKey, occurrence + 1)

      const midPoint = new THREE.Vector3().addVectors(p1, p2).multiplyScalar(0.5)
      const direction = new THREE.Vector3().subVectors(p2, p1)
      const up = new THREE.Vector3(0, 1, 0)
      const perpendicular = new THREE.Vector3().crossVectors(direction, up).normalize()

      const offset = (occurrence - (usage - 1) / 2) * 0.15
      const curveHeight = 0.3 + offset
      const controlPoint = midPoint.clone().add(perpendicular.multiplyScalar(curveHeight))

      const curve = new THREE.QuadraticBezierCurve3(p1, controlPoint, p2)
      const curvePoints = curve.getPoints(curveSegments)

      for (let j = 0; j < curvePoints.length - 1; j++) {
        positions.push(curvePoints[j].x, curvePoints[j].y, curvePoints[j].z)
        positions.push(curvePoints[j + 1].x, curvePoints[j + 1].y, curvePoints[j + 1].z)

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
  }

  // Generate vertical slices (Z-axis slices) - perpendicular to horizontal
  for (let slice = 0; slice < props.layers; slice++) {
    const t = props.layers > 1 ? slice / (props.layers - 1) : 0.5
    const z = (t * 2 - 1) * props.sphereRadius

    const sliceRadius = Math.sqrt(Math.max(0, props.sphereRadius * props.sphereRadius - z * z))
    const N = props.pointsPerCircle

    const points: THREE.Vector3[] = []
    for (let i = 0; i < N; i++) {
      const angle = (Math.PI * 2 * i) / N - Math.PI / 2
      const x = Math.cos(angle) * sliceRadius
      const y = Math.sin(angle) * sliceRadius
      const point = new THREE.Vector3(x, y, z)
      points.push(point)
    }

    // Create modulo connections for this vertical slice
    const edgeUsageMap = new Map<string, number>()
    const edgeCountMap = new Map<string, number>()

    for (let i = 0; i < N; i++) {
      const targetIndex = Math.floor((i * props.multiplier) % N)
      const edgeKey = [Math.min(i, targetIndex), Math.max(i, targetIndex)].join(',')
      edgeUsageMap.set(edgeKey, (edgeUsageMap.get(edgeKey) || 0) + 1)
    }

    const maxUsage = Math.max(...Array.from(edgeUsageMap.values()), 1)
    const curveSegments = 8

    for (let i = 0; i < N; i++) {
      const targetIndex = Math.floor((i * props.multiplier) % N)
      const p1 = points[i]
      const p2 = points[targetIndex]

      if (i === targetIndex) continue

      const edgeKey = [Math.min(i, targetIndex), Math.max(i, targetIndex)].join(',')
      const usage = edgeUsageMap.get(edgeKey) || 1
      const intensity = Math.pow(usage / maxUsage, 0.6)

      const occurrence = edgeCountMap.get(edgeKey) || 0
      edgeCountMap.set(edgeKey, occurrence + 1)

      const midPoint = new THREE.Vector3().addVectors(p1, p2).multiplyScalar(0.5)
      const direction = new THREE.Vector3().subVectors(p2, p1)
      const forward = new THREE.Vector3(0, 0, 1)
      const perpendicular = new THREE.Vector3().crossVectors(direction, forward).normalize()

      const offset = (occurrence - (usage - 1) / 2) * 0.15
      const curveHeight = 0.3 + offset
      const controlPoint = midPoint.clone().add(perpendicular.multiplyScalar(curveHeight))

      const curve = new THREE.QuadraticBezierCurve3(p1, controlPoint, p2)
      const curvePoints = curve.getPoints(curveSegments)

      for (let j = 0; j < curvePoints.length - 1; j++) {
        positions.push(curvePoints[j].x, curvePoints[j].y, curvePoints[j].z)
        positions.push(curvePoints[j + 1].x, curvePoints[j + 1].y, curvePoints[j + 1].z)

        // Slightly different color intensity for vertical slices
        colors.push(
          baseColor.r * intensity * 0.8,
          baseColor.g * intensity * 0.8,
          baseColor.b * intensity * 0.8
        )
        colors.push(
          baseColor.r * intensity * 0.8,
          baseColor.g * intensity * 0.8,
          baseColor.b * intensity * 0.8
        )
      }
    }
  }

  const geometry = new THREE.BufferGeometry()
  geometry.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3))
  geometry.setAttribute('color', new THREE.Float32BufferAttribute(colors, 3))

  return geometry
})

// Sphere wireframe geometry - connects adjacent points in cardinal directions
const sphereWireframeGeometry = computed(() => {
  const positions: number[] = []

  // Store all points from both slice directions in a structured way
  const horizontalSlices: THREE.Vector3[][] = []
  const verticalSlices: THREE.Vector3[][] = []

  // Generate horizontal slices (Y-axis slices)
  for (let slice = 0; slice < props.layers; slice++) {
    const t = props.layers > 1 ? slice / (props.layers - 1) : 0.5
    const y = (t * 2 - 1) * props.sphereRadius

    const sliceRadius = Math.sqrt(Math.max(0, props.sphereRadius * props.sphereRadius - y * y))
    const N = props.pointsPerCircle

    const slicePoints: THREE.Vector3[] = []
    for (let i = 0; i < N; i++) {
      const angle = (Math.PI * 2 * i) / N - Math.PI / 2
      const x = Math.cos(angle) * sliceRadius
      const z = Math.sin(angle) * sliceRadius
      slicePoints.push(new THREE.Vector3(x, y, z))
    }
    horizontalSlices.push(slicePoints)

    // Connect points around this circle (tangential connections)
    for (let i = 0; i < N; i++) {
      const p1 = slicePoints[i]
      const p2 = slicePoints[(i + 1) % N]
      positions.push(p1.x, p1.y, p1.z)
      positions.push(p2.x, p2.y, p2.z)
    }
  }

  // Generate vertical slices (Z-axis slices)
  for (let slice = 0; slice < props.layers; slice++) {
    const t = props.layers > 1 ? slice / (props.layers - 1) : 0.5
    const z = (t * 2 - 1) * props.sphereRadius

    const sliceRadius = Math.sqrt(Math.max(0, props.sphereRadius * props.sphereRadius - z * z))
    const N = props.pointsPerCircle

    const slicePoints: THREE.Vector3[] = []
    for (let i = 0; i < N; i++) {
      const angle = (Math.PI * 2 * i) / N - Math.PI / 2
      const x = Math.cos(angle) * sliceRadius
      const y = Math.sin(angle) * sliceRadius
      slicePoints.push(new THREE.Vector3(x, y, z))
    }
    verticalSlices.push(slicePoints)

    // Connect points around this circle (tangential connections)
    for (let i = 0; i < N; i++) {
      const p1 = slicePoints[i]
      const p2 = slicePoints[(i + 1) % N]
      positions.push(p1.x, p1.y, p1.z)
      positions.push(p2.x, p2.y, p2.z)
    }
  }

  // Connect adjacent horizontal slices (radial connections along Y-axis)
  for (let slice = 0; slice < props.layers - 1; slice++) {
    const currentSlice = horizontalSlices[slice]
    const nextSlice = horizontalSlices[slice + 1]
    const N = Math.min(currentSlice.length, nextSlice.length)

    for (let i = 0; i < N; i++) {
      const p1 = currentSlice[i]
      const p2 = nextSlice[i]
      positions.push(p1.x, p1.y, p1.z)
      positions.push(p2.x, p2.y, p2.z)
    }
  }

  // Connect adjacent vertical slices (radial connections along Z-axis)
  for (let slice = 0; slice < props.layers - 1; slice++) {
    const currentSlice = verticalSlices[slice]
    const nextSlice = verticalSlices[slice + 1]
    const N = Math.min(currentSlice.length, nextSlice.length)

    for (let i = 0; i < N; i++) {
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

// Points geometry for showing vertices from both slice directions
const pointsGeometry = computed(() => {
  const positions: number[] = []
  const uniquePoints = new Map<string, THREE.Vector3>()

  // Horizontal slices (Y-axis)
  for (let slice = 0; slice < props.layers; slice++) {
    const t = props.layers > 1 ? slice / (props.layers - 1) : 0.5
    const y = (t * 2 - 1) * props.sphereRadius

    const sliceRadius = Math.sqrt(Math.max(0, props.sphereRadius * props.sphereRadius - y * y))
    const N = props.pointsPerCircle

    for (let i = 0; i < N; i++) {
      const angle = (Math.PI * 2 * i) / N - Math.PI / 2
      const x = Math.cos(angle) * sliceRadius
      const z = Math.sin(angle) * sliceRadius
      const key = `${x.toFixed(4)},${y.toFixed(4)},${z.toFixed(4)}`
      if (!uniquePoints.has(key)) {
        uniquePoints.set(key, new THREE.Vector3(x, y, z))
      }
    }
  }

  // Vertical slices (Z-axis)
  for (let slice = 0; slice < props.layers; slice++) {
    const t = props.layers > 1 ? slice / (props.layers - 1) : 0.5
    const z = (t * 2 - 1) * props.sphereRadius

    const sliceRadius = Math.sqrt(Math.max(0, props.sphereRadius * props.sphereRadius - z * z))
    const N = props.pointsPerCircle

    for (let i = 0; i < N; i++) {
      const angle = (Math.PI * 2 * i) / N - Math.PI / 2
      const x = Math.cos(angle) * sliceRadius
      const y = Math.sin(angle) * sliceRadius
      const key = `${x.toFixed(4)},${y.toFixed(4)},${z.toFixed(4)}`
      if (!uniquePoints.has(key)) {
        uniquePoints.set(key, new THREE.Vector3(x, y, z))
      }
    }
  }

  // Convert unique points to position array
  uniquePoints.forEach(point => {
    positions.push(point.x, point.y, point.z)
  })

  const geometry = new THREE.BufferGeometry()
  geometry.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3))

  return geometry
})

// Line material with vertex colors and additive blending
const lineMaterial = shallowRef(
  new THREE.LineBasicMaterial({
    vertexColors: true,
    transparent: true,
    opacity: props.lineOpacity,
    blending: THREE.AdditiveBlending,
    linewidth: 2,
  })
)

// Update material when opacity changes
watch(() => props.lineOpacity, (newOpacity) => {
  lineMaterial.value.opacity = newOpacity
})

// Update material when color changes (triggers geometry recompute)
watch(() => props.color, () => {
  // Color change handled by computed geometry
})

// Points material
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

// Wireframe material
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
</script>

<template>
  <!-- Sphere wireframe -->
  <TresLineSegments
    v-if="showWireframe"
    :geometry="sphereWireframeGeometry"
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
