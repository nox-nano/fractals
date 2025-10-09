<template>
  <TresCanvas clear-color="#000000" window-size>
    <TresPerspectiveCamera :position="[0, 0, 20]" :fov="60" />
    <OrbitControls :enable-pan="true" :enable-zoom="true" :enable-damping="true" :target="[0, 0, 0]" />

    <TresGroup :rotation="[0, 0, rotation]">
      <ModuloPyramid3D
        :layers="pyramidSlices"
        :points-per-edge="pointsPerEdge"
        :multiplier="multiplier"
        :pyramid-size="pyramidSize"
        :color="color"
        :line-opacity="lineOpacity"
        :show-points="showPoints"
        :show-wireframe="showWireframe"
      />
    </TresGroup>

    <TresAmbientLight :intensity="0.3" />
  </TresCanvas>

  <div class="ui">
    <h3 class="title">Modulo Pyramid</h3>

    <div class="control">
      <label>Web Color:</label>
      <input type="color" v-model="color" class="color-picker" />
    </div>

    <div class="control">
      <label>
        Pyramid Slices: <strong>{{ pyramidSlices }}</strong>
      </label>
      <input type="range" v-model.number="pyramidSlices" min="2" max="20" step="1" />
      <div class="hint-small">
        Parallel triangle slices forming pyramid
      </div>
    </div>

    <div class="control">
      <label>
        Points per Edge: <strong>{{ pointsPerEdge }}</strong>
      </label>
      <input type="range" v-model.number="pointsPerEdge" min="2" max="50" step="1" />
      <div class="hint-small">
        Points along each edge of triangle
      </div>
    </div>

    <div class="control">
      <label>
        Pyramid Size: <strong>{{ pyramidSize.toFixed(1) }}</strong>
      </label>
      <input type="range" v-model.number="pyramidSize" min="3" max="10" step="0.1" />
    </div>

    <div class="control">
      <label>
        Multiplier (m): <strong>{{ multiplier.toFixed(3) }}</strong>
        <button @click="toggleAnimation" class="anim-toggle">
          {{ isAnimating ? '⏸' : '▶' }}
        </button>
      </label>
      <input
        type="range"
        v-model.number="multiplier"
        min="0.1"
        max="100"
        step="0.001"
        :disabled="isAnimating"
      />
      <div class="hint-small">
        point i → point (i × m) mod total_points
      </div>
    </div>

    <div class="control">
      <label>Line Opacity: <strong>{{ lineOpacity.toFixed(2) }}</strong></label>
      <input type="range" v-model.number="lineOpacity" min="0.05" max="1" step="0.01" />
    </div>

    <div class="control">
      <label>Rotation Speed: <strong>{{ rotationSpeed.toFixed(4) }}</strong></label>
      <input type="range" v-model.number="rotationSpeed" min="0" max="0.02" step="0.0001" />
    </div>

    <div class="control">
      <label>Animation Speed: <strong>{{ animSpeed.toFixed(4) }}</strong></label>
      <input type="range" v-model.number="animSpeed" min="0.0001" max="0.02" step="0.0001" />
    </div>

    <div class="control">
      <label>
        <input type="checkbox" v-model="showWireframe" />
        Show Pyramid Wireframe
      </label>
    </div>

    <div class="control">
      <label>
        <input type="checkbox" v-model="showPoints" />
        Show Points
      </label>
    </div>

    <div class="control">
      <label>
        <input type="checkbox" v-model="autoRotate" />
        Auto Rotate
      </label>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, onMounted, onUnmounted } from 'vue'
import { TresCanvas } from '@tresjs/core'
import { OrbitControls } from '@tresjs/cientos'
import ModuloPyramid3D from '~/components/ModuloPyramid3D.vue'

// Controls
const pyramidSlices = ref(8)
const pointsPerEdge = ref(15)
const multiplier = ref(2.0)
const pyramidSize = ref(6.0)
const rotationSpeed = ref(0.002)
const lineOpacity = ref(0.25)
const color = ref('#00ffff')
const showWireframe = ref(true)
const showPoints = ref(false)
const autoRotate = ref(true)
const isAnimating = ref(false)
const animSpeed = ref(0.002)

// Animation
const rotation = ref(0)
let rotationFrameId: number | null = null
let animationFrameId: number | null = null

// Rotation loop
const startRotation = () => {
  if (typeof window === 'undefined') return

  const animate = () => {
    if (autoRotate.value) {
      rotation.value += rotationSpeed.value
    }
    rotationFrameId = requestAnimationFrame(animate)
  }
  animate()
}

// Multiplier animation
function animateMultiplier() {
  if (!isAnimating.value || typeof window === 'undefined') return

  multiplier.value += animSpeed.value

  // Loop back
  if (multiplier.value >= 100) {
    multiplier.value = 0.1
  }

  animationFrameId = requestAnimationFrame(animateMultiplier)
}

function toggleAnimation() {
  isAnimating.value = !isAnimating.value

  if (isAnimating.value) {
    animateMultiplier()
  } else if (animationFrameId !== null) {
    cancelAnimationFrame(animationFrameId)
    animationFrameId = null
  }
}

// Start rotation on client side only
onMounted(() => {
  startRotation()
})

onUnmounted(() => {
  if (rotationFrameId !== null) {
    cancelAnimationFrame(rotationFrameId)
  }
  if (animationFrameId !== null) {
    cancelAnimationFrame(animationFrameId)
  }
})
</script>

<style scoped>
.ui {
  position: absolute;
  bottom: 12px;
  right: 12px;
  background: #000;
  border: 2px solid #00ffff;
  padding: 8px 12px;
  color: #00ffff;
  font-family: 'Courier New', monospace;
  font-size: 11px;
  width: 280px;
  box-shadow: 0 0 20px rgba(0, 255, 255, 0.3);
  text-transform: uppercase;
  letter-spacing: 0.5px;
  max-height: calc(100vh - 40px);
  overflow-y: auto;
}

.title {
  margin: 0 0 8px 0;
  font-size: 12px;
  font-weight: bold;
  color: #00ffff;
  border-bottom: 1px solid #00ffff;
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
  color: #00ffff;
  position: relative;
  font-size: 10px;
}

.control strong {
  color: #00ffff;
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
  border: 1px solid #00ffff;
  color: #00ffff;
  font-size: 10px;
  cursor: pointer;
  transition: all 0.1s;
  display: flex;
  align-items: center;
  justify-content: center;
}

.anim-toggle:hover {
  background: #00ffff;
  color: #000;
}

.color-picker {
  width: 100%;
  height: 24px;
  border: 1px solid #00ffff;
  cursor: pointer;
  background: transparent;
}

.color-picker::-webkit-color-swatch-wrapper {
  padding: 0;
}

.color-picker::-webkit-color-swatch {
  border: 1px solid #00ffff;
}

.color-picker::-moz-color-swatch {
  border: 1px solid #00ffff;
}

.control input[type="range"] {
  width: 100%;
  height: 4px;
  background: #003333;
  border: 1px solid #00ffff;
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
  background: #00ffff;
  cursor: pointer;
  border: 1px solid #00ffff;
}

.control input[type="range"]::-moz-range-thumb {
  width: 10px;
  height: 10px;
  background: #00ffff;
  border: 1px solid #00ffff;
  cursor: pointer;
}

.control input[type="checkbox"] {
  margin-right: 6px;
  accent-color: #00ffff;
  cursor: pointer;
}

.hint-small {
  font-size: 8px;
  color: #00aaaa;
  margin-top: 3px;
  line-height: 1.3;
  text-transform: none;
}

.hint-small::before {
  content: "// ";
}

/* Scrollbar styling */
.ui::-webkit-scrollbar {
  width: 6px;
}

.ui::-webkit-scrollbar-track {
  background: #003333;
  border-radius: 3px;
}

.ui::-webkit-scrollbar-thumb {
  background: #00ffff;
  border-radius: 3px;
}

.ui::-webkit-scrollbar-thumb:hover {
  background: #00ffff;
  opacity: 0.8;
}
</style>
