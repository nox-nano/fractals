<script setup lang="ts">
import { shallowRef, ref, computed, watch } from 'vue'
import * as THREE from 'three'

const props = defineProps<{
  N: number
  color: string
  m: number
  stringColor: string
  pointsPerEdge?: number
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

// Distribute points evenly along polyhedron edges
function getEdgePoints(N: number, radius: number, pointsPerEdge: number): THREE.Vector3[] {
  const geometry = createPolyhedronByFaces(N, radius)

  // Convert to non-indexed geometry to ensure we have all data
  if (geometry.index) {
    geometry.toNonIndexed()
  }

  const positionAttr = geometry.getAttribute('position')
  const positions = positionAttr.array as Float32Array

  // Get unique vertices first
  const uniqueVertices: THREE.Vector3[] = []
  const vertexMap = new Map<string, number>()

  for (let i = 0; i < positions.length; i += 3) {
    const v = new THREE.Vector3(positions[i], positions[i + 1], positions[i + 2])
    const key = `${v.x.toFixed(5)},${v.y.toFixed(5)},${v.z.toFixed(5)}`
    if (!vertexMap.has(key)) {
      vertexMap.set(key, uniqueVertices.length)
      uniqueVertices.push(v)
    }
  }

  // Extract unique edges from triangles
  const edgeSet = new Set<string>()
  const edges: [number, number][] = []

  // Process every 3 vertices as a triangle
  for (let i = 0; i < positions.length; i += 9) {
    const v1 = new THREE.Vector3(positions[i], positions[i + 1], positions[i + 2])
    const v2 = new THREE.Vector3(positions[i + 3], positions[i + 4], positions[i + 5])
    const v3 = new THREE.Vector3(positions[i + 6], positions[i + 7], positions[i + 8])

    const k1 = `${v1.x.toFixed(5)},${v1.y.toFixed(5)},${v1.z.toFixed(5)}`
    const k2 = `${v2.x.toFixed(5)},${v2.y.toFixed(5)},${v2.z.toFixed(5)}`
    const k3 = `${v3.x.toFixed(5)},${v3.y.toFixed(5)},${v3.z.toFixed(5)}`

    const idx1 = vertexMap.get(k1)
    const idx2 = vertexMap.get(k2)
    const idx3 = vertexMap.get(k3)

    if (idx1 !== undefined && idx2 !== undefined && idx3 !== undefined) {
      const edgePairs: [number, number][] = [
        [idx1, idx2],
        [idx2, idx3],
        [idx3, idx1]
      ]

      edgePairs.forEach(([a, b]) => {
        const edgeKey = [Math.min(a, b), Math.max(a, b)].join(',')
        if (!edgeSet.has(edgeKey)) {
          edgeSet.add(edgeKey)
          edges.push([a, b])
        }
      })
    }
  }

  // Distribute points along each edge
  const edgePoints: THREE.Vector3[] = []
  const pointsMap = new Map<string, THREE.Vector3>()

  edges.forEach(([idxA, idxB]) => {
    const vA = uniqueVertices[idxA]
    const vB = uniqueVertices[idxB]

    // Add points along edge (skip last point to avoid duplicates at vertices)
    for (let i = 0; i < pointsPerEdge - 1; i++) {
      const t = i / (pointsPerEdge - 1)
      const point = new THREE.Vector3().lerpVectors(vA, vB, t)
      const key = `${point.x.toFixed(5)},${point.y.toFixed(5)},${point.z.toFixed(5)}`

      if (!pointsMap.has(key)) {
        pointsMap.set(key, point)
        edgePoints.push(point)
      }
    }
  })

  return edgePoints
}

// Create curved modulo multiplication table strings
const moduloStringsGeometry = computed(() => {
  const ptsPerEdge = props.pointsPerEdge ?? 8
  const vertices = getEdgePoints(props.N, 5, ptsPerEdge)
  const numVertices = vertices.length
  const positions: number[] = []
  const colors: number[] = []

  // Count how many times each edge is used
  const edgeUsageMap = new Map<string, number>()

  for (let i = 0; i < numVertices; i++) {
    const targetIndex = Math.floor((i * props.m) % numVertices)
    if (i === targetIndex) continue
    const edgeKey = [Math.min(i, targetIndex), Math.max(i, targetIndex)].join(',')
    edgeUsageMap.set(edgeKey, (edgeUsageMap.get(edgeKey) || 0) + 1)
  }

  // Find max usage for normalization
  const maxUsage = Math.max(...Array.from(edgeUsageMap.values()), 1)

  // Create geometry with straight line connections
  const baseColor = new THREE.Color(props.stringColor)

  for (let i = 0; i < numVertices; i++) {
    const targetIndex = Math.floor((i * props.m) % numVertices)
    if (i === targetIndex) continue

    const p1 = vertices[i]
    const p2 = vertices[targetIndex]

    const edgeKey = [Math.min(i, targetIndex), Math.max(i, targetIndex)].join(',')
    const usage = edgeUsageMap.get(edgeKey) || 1
    const intensity = Math.pow(usage / maxUsage, 0.6)

    // Simple straight line connection
    positions.push(p1.x, p1.y, p1.z)
    positions.push(p2.x, p2.y, p2.z)

    // Color with intensity
    colors.push(baseColor.r * intensity, baseColor.g * intensity, baseColor.b * intensity)
    colors.push(baseColor.r * intensity, baseColor.g * intensity, baseColor.b * intensity)
  }

  const geometry = new THREE.BufferGeometry()
  geometry.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3))
  geometry.setAttribute('color', new THREE.Float32BufferAttribute(colors, 3))
  return geometry
})

// Modulo strings material - straight lines with intensity-based colors
const moduloStringsMaterial = shallowRef(
  new THREE.LineBasicMaterial({
    vertexColors: true,
    transparent: true,
    opacity: 0.6,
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
