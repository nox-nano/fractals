<script setup lang="ts">
import { shallowRef, ref, computed, watch } from 'vue'
import * as THREE from 'three'

const props = defineProps<{
  rings: number
  sphereColor: string
  sphereSize: number
  sphereDetail: number
  pyramidHeight: number
}>()

// Generate Flower of Life hexagonal pattern centers
// Each circle's center is on the circumference of 6 surrounding circles
function generateFlowerOfLifeCenters(rings: number) {
  const centers: Array<{ x: number; y: number; z: number; ring: number }> = []
  const SQRT3 = Math.sqrt(3)
  const radius = 2.0 // Circle radius

  // Central pyramid
  centers.push({ x: 0, y: 0, z: 0, ring: 0 })

  // Hexagonal rings using axial coordinates
  for (let ring = 1; ring <= rings; ring++) {
    for (let q = -ring; q <= ring; q++) {
      for (let r = -ring; r <= ring; r++) {
        const s = -q - r

        // Only points on the ring border
        const distance = (Math.abs(q) + Math.abs(r) + Math.abs(s)) / 2
        if (distance !== ring) continue

        // Convert hex coordinates to cartesian (flat-topped hexagon)
        const x = radius * (3/2 * q)
        const y = radius * (SQRT3/2 * q + SQRT3 * r)
        const z = 0

        centers.push({ x, y, z, ring })
      }
    }
  }

  return centers
}

// Pyramid data with exponential height based on geometric distance from center
const pyramidData = computed(() => {
  const centers = generateFlowerOfLifeCenters(props.rings)

  // Find maximum distance from center for normalization
  let maxDistance = 0
  centers.forEach(c => {
    const dist = Math.sqrt(c.x * c.x + c.y * c.y)
    if (dist > maxDistance) maxDistance = dist
  })

  return centers.map(c => {
    // Calculate actual Euclidean distance from center
    const distance = Math.sqrt(c.x * c.x + c.y * c.y)

    // Normalize distance (0 at center, 1 at furthest point)
    const normalizedDistance = maxDistance > 0 ? distance / maxDistance : 0

    // Exponential decay based on actual geometric distance
    // This follows the natural Flower of Life circular geometry
    const k = 3.5 // Steepness factor
    const heightMultiplier = Math.exp(-k * normalizedDistance)

    // Map to height range with minimum at edges
    const minHeightRatio = 0.05 // Minimum 5% of max height at edges
    const scaledMultiplier = minHeightRatio + (1 - minHeightRatio) * heightMultiplier

    const pyramidHeight = props.pyramidHeight * scaledMultiplier

    return {
      position: new THREE.Vector3(c.x, c.y, 0), // All on same plane
      height: pyramidHeight
    }
  })
})

// Create double-sided incurved pyramid with circular base
function createDoublePyramid(radius: number, height: number, segments: number) {
  const positions: number[] = []

  // Top and bottom apexes
  const apexTop = new THREE.Vector3(0, 0, height)
  const apexBottom = new THREE.Vector3(0, 0, -height)

  // Create curved base circle
  const basePoints: THREE.Vector3[] = []
  for (let i = 0; i < segments; i++) {
    const angle = (i / segments) * Math.PI * 2
    const x = Math.cos(angle) * radius
    const y = Math.sin(angle) * radius
    basePoints.push(new THREE.Vector3(x, y, 0))
  }

  // Create incurved edges (curves bulge INWARD)
  const curveSegments = Math.max(4, Math.floor(props.sphereDetail / 2))

  for (let i = 0; i < segments; i++) {
    const nextI = (i + 1) % segments
    const basePoint = basePoints[i]

    // TOP PYRAMID - incurved edges
    const midTop = new THREE.Vector3()
      .addVectors(apexTop, basePoint)
      .multiplyScalar(0.5)

    // Control point for incurve (pull INWARD toward center)
    const directionTop = new THREE.Vector3(basePoint.x, basePoint.y, 0).normalize()
    const controlPointTop = midTop.clone().add(directionTop.multiplyScalar(-radius * 0.3)) // Negative = inward

    const curveTop = new THREE.QuadraticBezierCurve3(apexTop, controlPointTop, basePoint)
    const curvePointsTop = curveTop.getPoints(curveSegments)

    for (let j = 0; j < curvePointsTop.length - 1; j++) {
      positions.push(curvePointsTop[j].x, curvePointsTop[j].y, curvePointsTop[j].z)
      positions.push(curvePointsTop[j + 1].x, curvePointsTop[j + 1].y, curvePointsTop[j + 1].z)
    }

    // BOTTOM PYRAMID - incurved edges (mirror)
    const midBottom = new THREE.Vector3()
      .addVectors(apexBottom, basePoint)
      .multiplyScalar(0.5)

    const directionBottom = new THREE.Vector3(basePoint.x, basePoint.y, 0).normalize()
    const controlPointBottom = midBottom.clone().add(directionBottom.multiplyScalar(-radius * 0.3)) // Negative = inward

    const curveBottom = new THREE.QuadraticBezierCurve3(apexBottom, controlPointBottom, basePoint)
    const curvePointsBottom = curveBottom.getPoints(curveSegments)

    for (let j = 0; j < curvePointsBottom.length - 1; j++) {
      positions.push(curvePointsBottom[j].x, curvePointsBottom[j].y, curvePointsBottom[j].z)
      positions.push(curvePointsBottom[j + 1].x, curvePointsBottom[j + 1].y, curvePointsBottom[j + 1].z)
    }

    // Connect base points to form circle
    positions.push(basePoint.x, basePoint.y, basePoint.z)
    positions.push(basePoints[nextI].x, basePoints[nextI].y, basePoints[nextI].z)
  }

  const geometry = new THREE.BufferGeometry()
  geometry.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3))
  return geometry
}

// Individual pyramid geometries with varying heights
const pyramidGeometries = computed(() => {
  return pyramidData.value.map(data =>
    createDoublePyramid(props.sphereSize, data.height, props.sphereDetail)
  )
})

const pyramidMaterial = shallowRef(
  new THREE.LineBasicMaterial({
    color: new THREE.Color(props.sphereColor),
    transparent: true,
    opacity: 0.8,
  })
)

watch(() => props.sphereColor, (newColor) => {
  pyramidMaterial.value.color.set(newColor)
})
</script>

<template>
  <!-- Curved pyramids with height decreasing from center to exterior -->
  <TresLineSegments
    v-for="(data, index) in pyramidData"
    :key="index"
    :geometry="pyramidGeometries[index]"
    :material="pyramidMaterial"
    :position="[data.position.x, data.position.y, data.position.z]"
  />
</template>
