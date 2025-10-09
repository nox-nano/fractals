<template>
  <div v-if="isReady" class="hub">
    <h1 class="main-title">[ FRACTAL HUB ]</h1>

    <div class="projects">
      <!-- Modulo Web (Sphere) -->
      <NuxtLink to="/modulo-web" class="project-card card-green">
        <div class="preview">
          <div v-if="isReady" class="canvas-container">
            <TresCanvas clear-color="#000000">
              <TresPerspectiveCamera :position="[0, 0, 15]" :fov="60" />
              <TresGroup :rotation="[0, rotation * 0.3, 0]">
                <ModuloWeb3D
                  :layers="4"
                  :points-per-circle="40"
                  :multiplier="2.0"
                  :sphere-radius="4.0"
                  :color="'#00ff00'"
                  :line-opacity="0.4"
                  :show-points="false"
                  :show-wireframe="false"
                />
              </TresGroup>
              <TresAmbientLight :intensity="0.3" />
            </TresCanvas>
          </div>
        </div>
        <div class="info">
          <h2>MODULO WEB</h2>
          <p class="description">// Sphere from circular slices<br>// Modulo pattern connections<br>// Perpendicular slice directions</p>
        </div>
      </NuxtLink>

      <!-- Modulo Cube -->
      <NuxtLink to="/modulo-cube" class="project-card card-magenta">
        <div class="preview">
          <div v-if="isReady" class="canvas-container">
            <TresCanvas clear-color="#000000">
              <TresPerspectiveCamera :position="[0, 0, 15]" :fov="60" />
              <TresGroup :rotation="[rotation * 0.2, rotation * 0.3, 0]">
                <ModuloCube3D
                  :layers="4"
                  :points-per-edge="12"
                  :multiplier="2.0"
                  :cube-size="4.0"
                  :color="'#ff00ff'"
                  :line-opacity="0.4"
                  :show-points="false"
                  :show-wireframe="false"
                />
              </TresGroup>
              <TresAmbientLight :intensity="0.3" />
            </TresCanvas>
          </div>
        </div>
        <div class="info">
          <h2>MODULO CUBE</h2>
          <p class="description">// Cube from square slices<br>// Edge-only point distribution<br>// Three perpendicular planes</p>
        </div>
      </NuxtLink>

      <!-- Modulo Pyramid -->
      <NuxtLink to="/modulo-pyramid" class="project-card card-cyan">
        <div class="preview">
          <div v-if="isReady" class="canvas-container">
            <TresCanvas clear-color="#000000">
              <TresPerspectiveCamera :position="[0, 0, 15]" :fov="60" />
              <TresGroup :rotation="[rotation * 0.15, rotation * 0.25, 0]">
                <ModuloPyramid3D
                  :layers="6"
                  :points-per-edge="12"
                  :multiplier="2.0"
                  :pyramid-size="4.0"
                  :color="'#00ffff'"
                  :line-opacity="0.4"
                  :show-points="false"
                  :show-wireframe="false"
                />
              </TresGroup>
              <TresAmbientLight :intensity="0.3" />
            </TresCanvas>
          </div>
        </div>
        <div class="info">
          <h2>MODULO PYRAMID</h2>
          <p class="description">// Pyramid from triangular slices<br>// Edge perimeter connections<br>// Scaling from base to apex</p>
        </div>
      </NuxtLink>

      <!-- Modulo Times Table -->
      <NuxtLink to="/modulo-times-table" class="project-card card-green">
        <div class="preview">
          <div v-if="isReady" class="canvas-container">
            <TresCanvas clear-color="#000000">
              <TresPerspectiveCamera :position="[0, 0, 15]" :fov="60" />
              <TresGroup :rotation="[0, rotation * 0.3, 0]">
                <TresLineSegments :geometry="icosahedronGeometry" :material="wireMaterialGreen" />
              </TresGroup>
              <TresAmbientLight :intensity="0.5" />
            </TresCanvas>
          </div>
        </div>
        <div class="info">
          <h2>MODULO TIMES TABLE</h2>
          <p class="description">// Multiplication table on polyhedra<br>// Curved glowing strings<br>// Geometric harmony</p>
        </div>
      </NuxtLink>

      <!-- Flower of Life -->
      <NuxtLink to="/flower-of-life" class="project-card card-green">
        <div class="preview">
          <div v-if="isReady" class="canvas-container">
            <TresCanvas clear-color="#000000">
              <TresPerspectiveCamera :position="[0, 0, 25]" :fov="60" />
              <TresGroup :rotation="[rotation * 0.2, 0, 0]">
                <TresLineSegments :geometry="pyramidGeometry" :material="wireMaterialGreen" />
              </TresGroup>
              <TresAmbientLight :intensity="0.5" />
            </TresCanvas>
          </div>
        </div>
        <div class="info">
          <h2>FLOWER OF LIFE</h2>
          <p class="description">// Sacred geometry in 3D<br>// Hexagonal pyramid arrays<br>// Exponential height distribution</p>
        </div>
      </NuxtLink>

      <!-- Simple Fractal -->
      <NuxtLink to="/fractal-simple" class="project-card card-green">
        <div class="preview">
          <div v-if="isReady" class="canvas-container">
            <TresCanvas clear-color="#000000">
              <TresPerspectiveCamera :position="[0, 0, 12]" :fov="60" />
              <TresGroup :rotation="[0, rotation * 0.4, 0]">
                <TresLineSegments :geometry="octahedronGeometry" :material="wireMaterialGreen" />
              </TresGroup>
              <TresAmbientLight :intensity="0.5" />
            </TresCanvas>
          </div>
        </div>
        <div class="info">
          <h2>FRACTAL SIMPLE</h2>
          <p class="description">// Minimal wireframe viewer<br>// Maximum performance<br>// Essential controls only</p>
        </div>
      </NuxtLink>
    </div>

    <div class="footer">
      <p>// SELECT A PROJECT TO BEGIN</p>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, onMounted, onUnmounted } from 'vue'
import { TresCanvas } from '@tresjs/core'
import * as THREE from 'three'
import ModuloWeb3D from '~/components/ModuloWeb3D.vue'
import ModuloCube3D from '~/components/ModuloCube3D.vue'
import ModuloPyramid3D from '~/components/ModuloPyramid3D.vue'

const rotation = ref(0)
const isReady = ref(false)
let animationFrame: number | null = null

onMounted(() => {
  // Wait for client-side rendering and screen size detection
  setTimeout(() => {
    isReady.value = true
  }, 100)

  const animate = () => {
    rotation.value += 0.005
    animationFrame = requestAnimationFrame(animate)
  }
  animate()
})

onUnmounted(() => {
  if (animationFrame !== null) {
    cancelAnimationFrame(animationFrame)
  }
})

// Create color-specific materials
const wireMaterialGreen = new THREE.LineBasicMaterial({
  color: 0x00ff00,
  transparent: true,
  opacity: 0.8
})

// Icosahedron for Modulo Times Table
const icosahedronGeometry = new THREE.EdgesGeometry(
  new THREE.IcosahedronGeometry(4, 0)
)

// Pyramid for Flower of Life
const pyramidGeometry = (() => {
  const positions: number[] = []
  const h = 3
  const r = 2
  const segments = 12

  // Base circle
  for (let i = 0; i < segments; i++) {
    const angle1 = (i / segments) * Math.PI * 2
    const angle2 = ((i + 1) / segments) * Math.PI * 2
    positions.push(
      Math.cos(angle1) * r, 0, Math.sin(angle1) * r,
      Math.cos(angle2) * r, 0, Math.sin(angle2) * r
    )
    // Edge to apex
    positions.push(
      Math.cos(angle1) * r, 0, Math.sin(angle1) * r,
      0, h, 0
    )
  }

  const geometry = new THREE.BufferGeometry()
  geometry.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3))
  return geometry
})()

// Octahedron for Simple Fractal
const octahedronGeometry = new THREE.EdgesGeometry(
  new THREE.OctahedronGeometry(3, 0)
)
</script>

<style>
* {
  box-sizing: border-box;
  margin: 0;
  padding: 0;
}

body {
  background: #000;
  overflow-x: hidden;
}

.hub {
  width: 100%;
  min-height: 100vh;
  background: #000;
  color: #00ff00;
  font-family: 'Courier New', monospace;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: flex-start;
  padding: 40px 40px;
  overflow: hidden;
}

.main-title {
  font-size: clamp(24px, 5vw, 48px);
  font-weight: bold;
  margin: 0 0 40px 0;
  text-align: center;
  letter-spacing: 4px;
  text-shadow: 0 0 20px rgba(0, 255, 0, 0.5);
  border-bottom: 3px solid #00ff00;
  padding-bottom: 15px;
  width: 100%;
  max-width: 1400px;
}

.projects {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(280px, 1fr));
  gap: 30px;
  max-width: 1200px;
  width: 100%;
  margin: 0 auto 30px auto;
}

.project-card {
  background: #000;
  border: 2px solid #00ff00;
  text-decoration: none;
  color: #00ff00;
  transition: all 0.3s ease;
  cursor: pointer;
  overflow: hidden;
  box-shadow: 0 0 20px rgba(0, 255, 0, 0.2);
  display: flex;
  flex-direction: column;
}

.project-card:hover {
  border-color: #00ff00;
  box-shadow: 0 0 40px rgba(0, 255, 0, 0.6);
  transform: translateY(-5px);
}

/* Green theme (default) */
.card-green {
  border-color: #00ff00;
  color: #00ff00;
  box-shadow: 0 0 20px rgba(0, 255, 0, 0.2);
}

.card-green:hover {
  border-color: #00ff00;
  box-shadow: 0 0 40px rgba(0, 255, 0, 0.6);
}

.card-green .preview {
  border-bottom-color: #00ff00;
}

.card-green .info h2 {
  color: #00ff00;
  border-bottom-color: #003300;
}

.card-green .description {
  color: #00aa00;
}

/* Magenta theme */
.card-magenta {
  border-color: #ff00ff;
  color: #ff00ff;
  box-shadow: 0 0 20px rgba(255, 0, 255, 0.2);
}

.card-magenta:hover {
  border-color: #ff00ff;
  box-shadow: 0 0 40px rgba(255, 0, 255, 0.6);
}

.card-magenta .preview {
  border-bottom-color: #ff00ff;
}

.card-magenta .info h2 {
  color: #ff00ff;
  border-bottom-color: #330033;
}

.card-magenta .description {
  color: #ff00aa;
}

/* Cyan theme */
.card-cyan {
  border-color: #00ffff;
  color: #00ffff;
  box-shadow: 0 0 20px rgba(0, 255, 255, 0.2);
}

.card-cyan:hover {
  border-color: #00ffff;
  box-shadow: 0 0 40px rgba(0, 255, 255, 0.6);
}

.card-cyan .preview {
  border-bottom-color: #00ffff;
}

.card-cyan .info h2 {
  color: #00ffff;
  border-bottom-color: #003333;
}

.card-cyan .description {
  color: #00aaaa;
}

.preview {
  width: 100%;
  height: 250px;
  background: #000;
  border-bottom: 2px solid #00ff00;
  position: relative;
  overflow: hidden;
  flex-shrink: 0;
}

.canvas-container {
  width: 100%;
  height: 100%;
  position: absolute;
  top: 0;
  left: 0;
}

.info {
  padding: 20px;
  flex-grow: 1;
  display: flex;
  flex-direction: column;
}

.info h2 {
  margin: 0 0 15px 0;
  font-size: clamp(14px, 2.5vw, 18px);
  font-weight: bold;
  letter-spacing: 2px;
  border-bottom: 1px solid #003300;
  padding-bottom: 10px;
}

.description {
  margin: 0;
  font-size: clamp(10px, 1.5vw, 12px);
  line-height: 1.8;
  color: #00aa00;
}

.footer {
  margin-top: 30px;
  text-align: center;
  font-size: clamp(11px, 1.8vw, 14px);
  color: #00aa00;
  letter-spacing: 2px;
  opacity: 0.7;
  padding-bottom: 20px;
}

/* Tablet styles */
@media (max-width: 1024px) {
  .hub {
    padding: 30px 15px;
  }

  .main-title {
    margin-bottom: 30px;
    padding-bottom: 12px;
  }

  .projects {
    gap: 20px;
    grid-template-columns: repeat(auto-fit, minmax(250px, 1fr));
  }

  .preview {
    height: 220px;
  }

  .info {
    padding: 15px;
  }
}

/* Mobile styles */
@media (max-width: 768px) {
  .hub {
    padding: 20px 12px;
  }

  .main-title {
    margin-bottom: 25px;
    letter-spacing: 2px;
  }

  .projects {
    grid-template-columns: 1fr;
    gap: 20px;
  }

  .preview {
    height: 200px;
  }

  .info {
    padding: 15px;
  }

  .info h2 {
    margin-bottom: 12px;
    letter-spacing: 1px;
  }

  .project-card:hover {
    transform: translateY(-2px);
  }
}

/* Small mobile */
@media (max-width: 480px) {
  .hub {
    padding: 15px 10px;
  }

  .main-title {
    letter-spacing: 1px;
    padding-bottom: 10px;
  }

  .projects {
    gap: 15px;
  }

  .preview {
    height: 180px;
  }

  .info {
    padding: 12px;
  }

  .footer {
    margin-top: 20px;
  }
}
</style>
