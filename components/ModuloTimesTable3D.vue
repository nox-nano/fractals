<script setup lang="ts">
import { shallowRef, ref, computed, watch } from 'vue'
import * as THREE from 'three'

const props = defineProps<{
  N: number
  color: string
  m: number
  stringColor: string
}>()

const polyhedronRef = ref()
const moduloStringsRef = ref()

// Create polyhedra based on N FACES (not vertices)
function createPolyhedronByFaces(N: number, radius: number) {
  let geometry: THREE.BufferGeometry

  if (N === 4) {
    // Tetrahedron - 4 faces
    geometry = new THREE.TetrahedronGeometry(radius)
  } else if (N === 6) {
    // Cube - 6 faces
    geometry = new THREE.BoxGeometry(radius * 2, radius * 2, radius * 2)
  } else if (N === 8) {
    // Octahedron - 8 faces
    geometry = new THREE.OctahedronGeometry(radius)
  } else if (N === 12) {
    // Dodecahedron - 12 faces
    geometry = new THREE.DodecahedronGeometry(radius)
  } else if (N === 20) {
    // Icosahedron - 20 faces
    geometry = new THREE.IcosahedronGeometry(radius)
  } else {
    // For other values, use icosphere with subdivision
    const subdivisions = Math.max(0, Math.floor((N - 20) / 20))
    geometry = new THREE.IcosahedronGeometry(radius, subdivisions)
  }

  return geometry
}

// Wireframe geometry for the polyhedron
const wireframeGeometry = computed(() => {
  return createPolyhedronByFaces(props.N, 5)
})

// Wireframe material
const wireframeMaterial = shallowRef(
  new THREE.MeshBasicMaterial({
    color: new THREE.Color(props.color),
    wireframe: true,
  })
)

watch(() => props.color, (newColor) => {
  wireframeMaterial.value.color.set(newColor)
})

// Extract vertices from polyhedron for modulo connections
function getPolyhedronVertices(N: number, radius: number): THREE.Vector3[] {
  const geometry = createPolyhedronByFaces(N, radius)
  const positionAttr = geometry.getAttribute('position')
  const positions = positionAttr.array as Float32Array

  // Get unique vertices (BufferGeometry may have duplicates)
  const vertices: THREE.Vector3[] = []
  const uniqueMap = new Map<string, THREE.Vector3>()

  for (let i = 0; i < positions.length; i += 3) {
    const v = new THREE.Vector3(positions[i], positions[i + 1], positions[i + 2])
    const key = `${v.x.toFixed(5)},${v.y.toFixed(5)},${v.z.toFixed(5)}`
    if (!uniqueMap.has(key)) {
      uniqueMap.set(key, v)
      vertices.push(v)
    }
  }

  return vertices
}

// Create curved modulo multiplication table strings
const moduloStringsGeometry = computed(() => {
  const vertices = getPolyhedronVertices(props.N, 5)
  const numVertices = vertices.length
  const positions: number[] = []
  const colors: number[] = []

  // Count how many times each edge is used
  const edgeUsageMap = new Map<string, number>()
  const edgeCountMap = new Map<string, number>()

  for (let i = 0; i < numVertices; i++) {
    const targetIndex = Math.floor((i * props.m) % numVertices)
    const edgeKey = [Math.min(i, targetIndex), Math.max(i, targetIndex)].join(',')
    edgeUsageMap.set(edgeKey, (edgeUsageMap.get(edgeKey) || 0) + 1)
  }

  // Find max usage for normalization
  const maxUsage = Math.max(...Array.from(edgeUsageMap.values()))

  // Create geometry with curved paths
  const baseColor = new THREE.Color(props.stringColor)
  const curveSegments = 10

  for (let i = 0; i < numVertices; i++) {
    const targetIndex = Math.floor((i * props.m) % numVertices)
    const p1 = vertices[i]
    const p2 = vertices[targetIndex]

    const edgeKey = [Math.min(i, targetIndex), Math.max(i, targetIndex)].join(',')
    const usage = edgeUsageMap.get(edgeKey) || 1
    const intensity = Math.pow(usage / maxUsage, 0.5) // Square root for better visibility

    // Get which occurrence this is for offsetting
    const occurrence = edgeCountMap.get(edgeKey) || 0
    edgeCountMap.set(edgeKey, occurrence + 1)

    // Calculate curve control point
    const midPoint = new THREE.Vector3().addVectors(p1, p2).multiplyScalar(0.5)
    const direction = new THREE.Vector3().subVectors(p2, p1)
    const perpendicular = new THREE.Vector3(-direction.y, direction.x, direction.z).normalize()

    // Offset curve based on occurrence to separate overlapping strings
    const offset = (occurrence - (usage - 1) / 2) * 0.3
    const curveHeight = 0.5 + offset
    const controlPoint = midPoint.clone().add(perpendicular.multiplyScalar(curveHeight))

    // Create quadratic bezier curve
    const curve = new THREE.QuadraticBezierCurve3(p1, controlPoint, p2)
    const curvePoints = curve.getPoints(curveSegments)

    // Add curve segments
    for (let j = 0; j < curvePoints.length - 1; j++) {
      positions.push(curvePoints[j].x, curvePoints[j].y, curvePoints[j].z)
      positions.push(curvePoints[j + 1].x, curvePoints[j + 1].y, curvePoints[j + 1].z)

      // Color with intensity, but keep hue
      colors.push(baseColor.r * intensity, baseColor.g * intensity, baseColor.b * intensity)
      colors.push(baseColor.r * intensity, baseColor.g * intensity, baseColor.b * intensity)
    }
  }

  const geometry = new THREE.BufferGeometry()
  geometry.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3))
  geometry.setAttribute('color', new THREE.Float32BufferAttribute(colors, 3))
  return geometry
})

// Modulo strings material - curved strings with intensity-based colors
const moduloStringsMaterial = shallowRef(
  new THREE.LineBasicMaterial({
    vertexColors: true,
    transparent: true,
    opacity: 0.95,
    blending: THREE.AdditiveBlending,
    linewidth: 2,
  })
)

watch(() => props.stringColor, () => {
  // Trigger geometry recompute to update colors
  moduloStringsGeometry.value
})

// No automatic rotation - user can rotate with mouse via OrbitControls
</script>

<template>
  <!-- Polyhedron wireframe with N faces -->
  <TresMesh
    ref="polyhedronRef"
    :geometry="wireframeGeometry"
    :material="wireframeMaterial"
    :position="[0, 0, 0]"
  />

  <!-- Modulo multiplication table curved connection strings -->
  <TresLineSegments
    ref="moduloStringsRef"
    :geometry="moduloStringsGeometry"
    :material="moduloStringsMaterial"
    :position="[0, 0, 0]"
  />
</template>
