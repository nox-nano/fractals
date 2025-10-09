<template>
  <TresCanvas clear-color="#000000" window-size>
    <TresPerspectiveCamera :position="[3, 2, 12]" :fov="60" />
    <OrbitControls :enable-pan="true" :enable-zoom="true" :enable-damping="true" :target="[0, 0, 0]" />

    <ModuloTimesTable3D
      :N="faces"
      :color="selectedColor"
      :m="multiplier"
      :stringColor="stringColor"
      :pointsPerEdge="pointsPerEdge"
    />

    <TresAmbientLight :intensity="0.5" />
  </TresCanvas>

  <div class="ui">
    <h3 class="title">Modulo Times Table</h3>

    <div class="control">
      <label>Polyhedron:</label>
      <input type="color" v-model="selectedColor" class="color-picker" />
    </div>

    <div class="control">
      <label>Strings:</label>
      <input type="color" v-model="stringColor" class="color-picker" />
    </div>

    <div class="control">
      <label>Shape: <strong>{{ getShapeName(faces) }}</strong></label>
      <input type="range" v-model.number="shapeIndex" min="0" max="5" step="1" @input="updateFaces" />
      <div class="hint-small">
        Tetra → Cube → Octa → Dodeca → Icosa → Sphere
      </div>
    </div>

    <div class="control">
      <label>Points per Edge: <strong>{{ pointsPerEdge }}</strong></label>
      <input type="range" v-model.number="pointsPerEdge" min="3" max="20" step="1" />
      <div class="hint-small">
        Points distributed along each edge
      </div>
    </div>

    <div class="control">
      <label>
        Multiplier (m): <strong>{{ multiplier.toFixed(2) }}</strong>
        <button @click="toggleAnimation" class="anim-toggle">
          {{ isAnimating ? '⏸' : '▶' }}
        </button>
      </label>
      <input
        type="range"
        v-model.number="multiplier"
        min="0.1"
        max="200"
        step="0.01"
        :disabled="isAnimating"
      />
      <div class="hint-small">
        point i → point (i × m) mod total_points
      </div>
    </div>

    <div class="control">
      <label>Speed: <strong>{{ animSpeed.toFixed(4) }}</strong></label>
      <input type="range" v-model.number="animSpeed" min="0.0001" max="0.02" step="0.0001" />
    </div>

    <div class="buttons">
      <button @click="setShapeIndex(0)" class="preset-btn">Tetra</button>
      <button @click="setShapeIndex(1)" class="preset-btn">Cube</button>
      <button @click="setShapeIndex(2)" class="preset-btn">Octa</button>
      <button @click="setShapeIndex(3)" class="preset-btn">Dodeca</button>
      <button @click="setShapeIndex(4)" class="preset-btn">Icosa</button>
      <button @click="setShapeIndex(5)" class="preset-btn">Sphere</button>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, onUnmounted } from 'vue'
import { TresCanvas } from '@tresjs/core'
import { OrbitControls } from '@tresjs/cientos'
import ModuloTimesTable3D from '~/components/ModuloTimesTable3D.vue'

// Valid polyhedra and geodesic sphere
const validShapes = [
  { faces: 4, name: 'Tetrahedron' },
  { faces: 6, name: 'Cube' },
  { faces: 8, name: 'Octahedron' },
  { faces: 12, name: 'Dodecahedron' },
  { faces: 20, name: 'Icosahedron' },
  { faces: 80, name: 'Geodesic Sphere' },
]

const shapeIndex = ref(3) // Start with Dodecahedron
const faces = ref(12)
const multiplier = ref(2)
const selectedColor = ref('#00ff00')
const stringColor = ref('#ff00ff')
const isAnimating = ref(false)
const animSpeed = ref(0.005)
const pointsPerEdge = ref(8)

let animationFrame: number | null = null

function updateFaces() {
  faces.value = validShapes[shapeIndex.value].faces
}

function getShapeName(faceCount: number): string {
  const shape = validShapes.find(s => s.faces === faceCount)
  return shape ? shape.name : 'Unknown'
}

function setShapeIndex(index: number) {
  shapeIndex.value = index
  updateFaces()
}

function animate() {
  if (!isAnimating.value) return

  multiplier.value += animSpeed.value

  // Loop back to start when reaching max
  if (multiplier.value >= 200) {
    multiplier.value = 0.1
  }

  animationFrame = requestAnimationFrame(animate)
}

function toggleAnimation() {
  isAnimating.value = !isAnimating.value

  if (isAnimating.value) {
    animate()
  } else if (animationFrame !== null) {
    cancelAnimationFrame(animationFrame)
    animationFrame = null
  }
}

onUnmounted(() => {
  if (animationFrame !== null) {
    cancelAnimationFrame(animationFrame)
  }
})
</script>

<style scoped>
.ui {
  position: absolute;
  bottom: 12px;
  right: 12px;
  background: #000;
  border: 2px solid #00ff00;
  padding: 8px 12px;
  color: #00ff00;
  font-family: 'Courier New', monospace;
  font-size: 11px;
  width: 280px;
  box-shadow: 0 0 20px rgba(0, 255, 0, 0.3);
  text-transform: uppercase;
  letter-spacing: 0.5px;
}

.title {
  margin: 0 0 8px 0;
  font-size: 12px;
  font-weight: bold;
  color: #00ff00;
  border-bottom: 1px solid #00ff00;
  padding-bottom: 4px;
  text-align: center;
}

.title::before {
  content: "[ ";
}

.title::after {
  content: " ]";
}

.control {
  margin-bottom: 10px;
}

.control label {
  display: block;
  margin-bottom: 3px;
  font-weight: normal;
  color: #00ff00;
  position: relative;
  font-size: 10px;
}

.control strong {
  color: #00ff00;
  float: right;
  font-size: 10px;
  margin-right: 20px;
}

.anim-toggle {
  position: absolute;
  right: 0;
  top: -2px;
  width: 18px;
  height: 18px;
  background: #000;
  border: 1px solid #00ff00;
  color: #00ff00;
  font-size: 10px;
  cursor: pointer;
  transition: all 0.1s;
  display: flex;
  align-items: center;
  justify-content: center;
}

.anim-toggle:hover {
  background: #00ff00;
  color: #000;
}

.color-picker {
  width: 100%;
  height: 24px;
  border: 1px solid #00ff00;
  cursor: pointer;
  background: transparent;
}

.color-picker::-webkit-color-swatch-wrapper {
  padding: 0;
}

.color-picker::-webkit-color-swatch {
  border: 1px solid #00ff00;
}

.color-picker::-moz-color-swatch {
  border: 1px solid #00ff00;
}

.control input[type="range"] {
  width: 100%;
  height: 4px;
  background: #003300;
  border: 1px solid #00ff00;
  outline: none;
  cursor: pointer;
  appearance: none;
}

.control input[type="range"]:disabled {
  opacity: 0.4;
  cursor: not-allowed;
}

.control input[type="range"]::-webkit-slider-thumb {
  appearance: none;
  width: 12px;
  height: 12px;
  background: #00ff00;
  cursor: pointer;
  border: 1px solid #00ff00;
}

.control input[type="range"]::-moz-range-thumb {
  width: 10px;
  height: 10px;
  background: #00ff00;
  border: 1px solid #00ff00;
  cursor: pointer;
}

.buttons {
  display: grid;
  grid-template-columns: 1fr 1fr 1fr;
  gap: 4px;
  margin: 8px 0;
}

.preset-btn {
  padding: 4px 6px;
  background: #000;
  color: #00ff00;
  border: 1px solid #00ff00;
  font-size: 9px;
  font-weight: normal;
  cursor: pointer;
  transition: all 0.1s;
  font-family: 'Courier New', monospace;
  text-transform: uppercase;
}

.preset-btn:hover {
  background: #00ff00;
  color: #000;
}

.preset-btn:active {
  transform: scale(0.95);
}

.hint {
  font-size: 9px;
  color: #00ff00;
  line-height: 1.4;
  padding-top: 6px;
  border-top: 1px solid #00ff00;
  text-transform: none;
}

.hint strong {
  color: #00ff00;
  display: block;
  margin-bottom: 3px;
  text-transform: uppercase;
}

.hint strong::before {
  content: "> ";
}

.hint-small {
  font-size: 8px;
  color: #00aa00;
  margin-top: 3px;
  line-height: 1.3;
  text-transform: none;
}

.hint-small::before {
  content: "// ";
}
</style>
