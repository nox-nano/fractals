<template>
  <TresCanvas clear-color="#000000" window-size>
    <TresPerspectiveCamera :position="[0, 0, 25]" :fov="60" />
    <OrbitControls :enable-pan="true" :enable-zoom="true" :enable-damping="true" :auto-rotate="autoRotate" :auto-rotate-speed="rotationSpeed" />

    <Fractal3D
      :iterations="iterations"
      :dimension="dimension"
      :seed="seed"
      :noise-amount="noiseAmount"
      :animation-speed="0.00001"
      :curvature="curvature"
      :size="size"
      :base-shape="baseShape"
      :scale-x="1.0"
      :scale-y="1.0"
      :scale-z="1.0"
      :noise-type="'multi-octave'"
      :turbulence="0"
      :branch-probability="1.0"
      :render-mode="'wireframe'"
      :opacity="opacity"
      :color-mode="'single'"
      :primary-color="color"
      :secondary-color="'#ff00ff'"
      :gradient-position="0.5"
      :animation-pattern="'wave'"
      :pulse-speed="1.0"
      :symmetry="'none'"
      :point-density="1.0"
      :line-curves="0"
      :curve-smoothness="0.5"
    />

    <TresAmbientLight :intensity="0.5" />
  </TresCanvas>

  <!-- Simplified Control Panel -->
  <div class="controls">
    <h3>FRACTAL FORGE</h3>

    <div class="section">
      <label>Shape</label>
      <div class="buttons">
        <button @click="baseShape = 'icosahedron'" :class="{ active: baseShape === 'icosahedron' }">Icosa</button>
        <button @click="baseShape = 'octahedron'" :class="{ active: baseShape === 'octahedron' }">Octa</button>
        <button @click="baseShape = 'cube'" :class="{ active: baseShape === 'cube' }">Cube</button>
        <button @click="baseShape = 'tetrahedron'" :class="{ active: baseShape === 'tetrahedron' }">Tetra</button>
      </div>
    </div>

    <div class="control">
      <label>Iterations: <span>{{ iterations }}</span></label>
      <input type="range" v-model.number="iterations" min="0" max="2" step="1" />
    </div>

    <div class="control">
      <label>Dimension: <span>{{ dimension.toFixed(2) }}</span></label>
      <input type="range" v-model.number="dimension" min="1.0" max="3.0" step="0.1" />
    </div>

    <div class="control">
      <label>Size: <span>{{ size.toFixed(1) }}</span></label>
      <input type="range" v-model.number="size" min="4" max="12" step="0.5" />
    </div>

    <div class="control">
      <label>Noise: <span>{{ noiseAmount.toFixed(2) }}</span></label>
      <input type="range" v-model.number="noiseAmount" min="0" max="1.5" step="0.05" />
    </div>

    <div class="control">
      <label>Curvature: <span>{{ curvature.toFixed(1) }}</span></label>
      <input type="range" v-model.number="curvature" min="0" max="3" step="0.1" />
    </div>

    <div class="control">
      <label>Opacity: <span>{{ opacity.toFixed(2) }}</span></label>
      <input type="range" v-model.number="opacity" min="0.3" max="1.0" step="0.05" />
    </div>

    <div class="control">
      <label>Color:</label>
      <input type="color" v-model="color" class="color-input" />
    </div>

    <div class="section">
      <label>
        <input type="checkbox" v-model="autoRotate" />
        Auto Rotate
      </label>
      <input v-if="autoRotate" type="range" v-model.number="rotationSpeed" min="0.1" max="5" step="0.1" />
    </div>

    <button @click="randomize" class="action-btn">🎲 RANDOMIZE</button>
    <button @click="reset" class="action-btn">↺ RESET</button>
  </div>
</template>

<script setup lang="ts">
import { ref } from 'vue'
import { TresCanvas } from '@tresjs/core'
import { OrbitControls } from '@tresjs/cientos'
import Fractal3D from '~/components/Fractal3D.vue'

// Simple controls
const baseShape = ref('icosahedron')
const iterations = ref(1)
const dimension = ref(3.0)
const size = ref(8.0)
const noiseAmount = ref(1.0)
const curvature = ref(2.0)
const opacity = ref(0.9)
const color = ref('#00ff00')
const seed = ref(42)
const autoRotate = ref(false)
const rotationSpeed = ref(1.0)

function randomize() {
  seed.value = Math.floor(Math.random() * 10000)
  dimension.value = 1.0 + Math.random() * 2.0
  noiseAmount.value = Math.random() * 1.5
  curvature.value = Math.random() * 3
}

function reset() {
  baseShape.value = 'icosahedron'
  iterations.value = 1
  dimension.value = 3.0
  size.value = 8.0
  noiseAmount.value = 1.0
  curvature.value = 2.0
  opacity.value = 0.9
  color.value = '#00ff00'
  autoRotate.value = false
  rotationSpeed.value = 1.0
}
</script>

<style scoped>
.controls {
  position: fixed;
  bottom: 20px;
  right: 20px;
  background: #000;
  border: 2px solid #00ff00;
  padding: 20px;
  color: #00ff00;
  font-family: 'Courier New', monospace;
  font-size: 12px;
  width: 300px;
  max-height: 90vh;
  overflow-y: auto;
  box-shadow: 0 0 30px rgba(0, 255, 0, 0.3);
}

h3 {
  margin: 0 0 20px 0;
  font-size: 16px;
  text-align: center;
  border-bottom: 2px solid #00ff00;
  padding-bottom: 10px;
}

.section {
  margin: 15px 0;
  padding: 10px 0;
  border-top: 1px solid #003300;
}

.section label {
  display: block;
  margin-bottom: 8px;
  font-weight: bold;
}

.buttons {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 5px;
}

.buttons button {
  padding: 8px;
  background: #000;
  color: #00ff00;
  border: 1px solid #00ff00;
  cursor: pointer;
  font-family: 'Courier New', monospace;
  font-size: 11px;
  transition: all 0.2s;
}

.buttons button:hover,
.buttons button.active {
  background: #00ff00;
  color: #000;
}

.control {
  margin: 15px 0;
}

.control label {
  display: flex;
  justify-content: space-between;
  margin-bottom: 5px;
  font-size: 11px;
}

.control label span {
  color: #00ff00;
  font-weight: bold;
}

input[type="range"] {
  width: 100%;
  height: 6px;
  background: #003300;
  border: 1px solid #00ff00;
  outline: none;
  cursor: pointer;
  appearance: none;
}

input[type="range"]::-webkit-slider-thumb {
  appearance: none;
  width: 14px;
  height: 14px;
  background: #00ff00;
  cursor: pointer;
  border: 1px solid #00ff00;
}

input[type="range"]::-moz-range-thumb {
  width: 12px;
  height: 12px;
  background: #00ff00;
  border: 1px solid #00ff00;
  cursor: pointer;
}

.color-input {
  width: 100%;
  height: 35px;
  border: 2px solid #00ff00;
  cursor: pointer;
  background: transparent;
}

input[type="checkbox"] {
  margin-right: 10px;
  accent-color: #00ff00;
}

.action-btn {
  width: 100%;
  padding: 12px;
  margin: 5px 0;
  background: #000;
  color: #00ff00;
  border: 2px solid #00ff00;
  cursor: pointer;
  font-family: 'Courier New', monospace;
  font-size: 12px;
  font-weight: bold;
  transition: all 0.2s;
}

.action-btn:hover {
  background: #00ff00;
  color: #000;
}

.action-btn:active {
  transform: scale(0.98);
}
</style>
