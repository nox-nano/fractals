<template>
  <TresCanvas clear-color="#000000" window-size>
    <TresPerspectiveCamera :position="[0, 0, 35]" :fov="60" />
    <OrbitControls 
      :enable-pan="true" 
      :enable-zoom="true" 
      :enable-damping="true" 
      :target="[0, 0, 0]"
      :auto-rotate="rotationSpeed > 0"
      :auto-rotate-speed="rotationSpeed"
    />

    <Fractal3D
      :iterations="iterations"
      :dimension="dimension"
      :seed="seed"
      :noise-amount="noiseAmount"
      :animation-speed="isAnimating ? animationSpeed * 0.00001 : 0"
      :curvature="curvature"
      :size="size"
      :base-shape="baseShape"
      :scale-x="scaleX"
      :scale-y="scaleY"
      :scale-z="scaleZ"
      :noise-type="noiseType"
      :turbulence="turbulence"
      :branch-probability="branchProbability"
      :render-mode="renderMode"
      :opacity="opacity"
      :color-mode="colorMode"
      :primary-color="primaryColor"
      :secondary-color="secondaryColor"
      :gradient-position="gradientPosition"
      :animation-pattern="animationPattern"
      :pulse-speed="pulseSpeed"
      :symmetry="'none'"
      :point-density="pointDensity"
      :line-curves="lineCurves"
      :curve-smoothness="curveSmoothness"
    />

    <TresAmbientLight :intensity="0.5" />
  </TresCanvas>

  <!-- Enhanced Control Panel -->
  <div class="control-panel">
    <div class="panel-header">
      [ FRACTAL FORGE ]
    </div>

    <!-- Tab Navigation -->
    <div class="tab-nav">
      <button 
        v-for="tab in tabs" 
        :key="tab.id"
        @click="activeTab = tab.id"
        :class="{ active: activeTab === tab.id }"
        class="tab-btn"
      >
        <component :is="tab.icon" />
        <span>{{ tab.label }}</span>
      </button>
    </div>

    <!-- Scrollable Content -->
    <div class="panel-content">
      <!-- SHAPE TAB -->
      <div v-show="activeTab === 'shape'" class="tab-content">
        <div class="control-group">
          <label>Base Shape</label>
          <div class="button-grid">
            <button 
              v-for="shape in baseShapes" 
              :key="shape"
              @click="baseShape = shape"
              :class="{ active: baseShape === shape }"
              class="shape-btn"
            >
              {{ shape }}
            </button>
          </div>
        </div>

        <div class="control">
          <label>Iterations: <strong>{{ iterations }}</strong></label>
          <input type="range" v-model.number="iterations" min="0" max="4" step="1" />
          <div class="hint">// Recursion depth</div>
        </div>

        <div class="control">
          <label>Dimension: <strong>{{ dimension.toFixed(2) }}</strong></label>
          <input type="range" v-model.number="dimension" min="1.0" max="3.0" step="0.01" />
          <div class="hint">// {{ dimensionHint }}</div>
        </div>

        <div class="control">
          <label>Size: <strong>{{ size.toFixed(1) }}</strong></label>
          <input type="range" v-model.number="size" min="2.0" max="20.0" step="0.5" />
          <div class="hint">// Overall scale</div>
        </div>

        <div class="control-group">
          <label class="section-label">Asymmetric Scale</label>
          <div class="control">
            <label>Scale X: <strong>{{ scaleX.toFixed(2) }}</strong></label>
            <input type="range" v-model.number="scaleX" min="0.1" max="3.0" step="0.1" />
          </div>
          <div class="control">
            <label>Scale Y: <strong>{{ scaleY.toFixed(2) }}</strong></label>
            <input type="range" v-model.number="scaleY" min="0.1" max="3.0" step="0.1" />
          </div>
          <div class="control">
            <label>Scale Z: <strong>{{ scaleZ.toFixed(2) }}</strong></label>
            <input type="range" v-model.number="scaleZ" min="0.1" max="3.0" step="0.1" />
          </div>
        </div>
      </div>

      <!-- FRACTAL TAB -->
      <div v-show="activeTab === 'fractal'" class="tab-content">
        <div class="control-group">
          <label>Noise Type</label>
          <select v-model="noiseType" class="select-input">
            <option value="multi-octave">Multi-Octave</option>
            <option value="simplex">Simplex</option>
            <option value="voronoi">Voronoi-like</option>
            <option value="turbulent">Turbulent</option>
            <option value="ridged">Ridged</option>
          </select>
        </div>

        <div class="control">
          <label>Noise Amount: <strong>{{ noiseAmount.toFixed(2) }}</strong></label>
          <input type="range" v-model.number="noiseAmount" min="0" max="2.0" step="0.01" />
          <div class="hint">// Displacement intensity</div>
        </div>

        <div class="control">
          <label>Curvature: <strong>{{ curvature.toFixed(2) }}</strong></label>
          <input type="range" v-model.number="curvature" min="0" max="5.0" step="0.1" />
          <div class="hint">// Wave bend strength</div>
        </div>

        <div class="control">
          <label>Turbulence: <strong>{{ turbulence.toFixed(2) }}</strong></label>
          <input type="range" v-model.number="turbulence" min="0" max="2.0" step="0.05" />
          <div class="hint">// Chaos factor</div>
        </div>

        <div class="control">
          <label>Branch Density: <strong>{{ branchProbability.toFixed(2) }}</strong></label>
          <input type="range" v-model.number="branchProbability" min="0.1" max="1.0" step="0.05" />
          <div class="hint">// Edge visibility</div>
        </div>

        <button @click="randomizeSeed" class="action-btn">
          🎲 RANDOMIZE SEED
        </button>
      </div>

      <!-- VISUAL TAB -->
      <div v-show="activeTab === 'visual'" class="tab-content">
        <div class="control-group">
          <label>Render Mode</label>
          <div class="button-grid-3">
            <button 
              v-for="mode in renderModes" 
              :key="mode"
              @click="renderMode = mode"
              :class="{ active: renderMode === mode }"
              class="mode-btn"
            >
              {{ mode }}
            </button>
          </div>
        </div>

        <div class="control">
          <label>Opacity: <strong>{{ opacity.toFixed(2) }}</strong></label>
          <input type="range" v-model.number="opacity" min="0.1" max="1.0" step="0.05" />
          <div class="hint">// Transparency</div>
        </div>

        <div class="control">
          <label>Line Curves: <strong>{{ lineCurves }}</strong></label>
          <input type="range" v-model.number="lineCurves" min="0" max="3" step="1" />
          <div class="hint">// Curved edge detail (0=straight)</div>
        </div>

        <div class="control">
          <label>Curve Smoothness: <strong>{{ curveSmoothness.toFixed(2) }}</strong></label>
          <input type="range" v-model.number="curveSmoothness" min="0.0" max="1.0" step="0.05" />
          <div class="hint">// Animation flow smoothness</div>
        </div>

        <div class="control-group">
          <label>Color Mode</label>
          <div class="button-grid-3">
            <button
              v-for="mode in colorModes"
              :key="mode"
              @click="colorMode = mode"
              :class="{ active: colorMode === mode }"
              class="mode-btn"
            >
              {{ mode }}
            </button>
          </div>

          <label>Primary Color</label>
          <input type="color" v-model="primaryColor" class="color-picker" />

          <label v-if="colorMode !== 'single'">Secondary Color</label>
          <input v-if="colorMode !== 'single'" type="color" v-model="secondaryColor" class="color-picker" />

          <div v-if="colorMode === 'gradient'" class="control">
            <label>Gradient Position: <strong>{{ gradientPosition.toFixed(2) }}</strong></label>
            <input type="range" v-model.number="gradientPosition" min="0" max="1" step="0.01" />
            <div class="hint">// Color blend point</div>
          </div>
        </div>
      </div>

      <!-- ANIMATION TAB -->
      <div v-show="activeTab === 'animation'" class="tab-content">
        <button @click="isAnimating = !isAnimating" :class="{ active: isAnimating }" class="action-btn toggle-btn">
          {{ isAnimating ? '⏸ PAUSE' : '▶ PLAY' }}
        </button>

        <div class="control-group">
          <label>Animation Pattern</label>
          <div class="button-grid">
            <button 
              v-for="pattern in animationPatterns" 
              :key="pattern"
              @click="animationPattern = pattern"
              :class="{ active: animationPattern === pattern }"
              class="pattern-btn"
            >
              {{ pattern }}
            </button>
          </div>
        </div>

        <div class="control">
          <label>Animation Speed: <strong>{{ animationSpeed.toFixed(1) }}</strong></label>
          <input type="range" v-model.number="animationSpeed" min="0.1" max="3.0" step="0.1" />
          <div class="hint">// Overall tempo</div>
        </div>

        <div class="control">
          <label>Pulse Speed: <strong>{{ pulseSpeed.toFixed(1) }}</strong></label>
          <input type="range" v-model.number="pulseSpeed" min="0.1" max="5.0" step="0.1" />
          <div class="hint">// Expansion/contraction</div>
        </div>

        <div class="control">
          <label>Rotation Speed: <strong>{{ rotationSpeed.toFixed(2) }}</strong></label>
          <input type="range" v-model.number="rotationSpeed" min="0" max="2.0" step="0.05" />
          <div class="hint">// Spin velocity</div>
        </div>
      </div>

      <!-- ADVANCED TAB -->
      <div v-show="activeTab === 'advanced'" class="tab-content">
        <div class="control">
          <label>Point Density: <strong>{{ pointDensity.toFixed(2) }}</strong></label>
          <input type="range" v-model.number="pointDensity" min="0.1" max="2.0" step="0.05" />
          <div class="hint">// Vertex concentration</div>
        </div>

        <div class="stats-panel">
          <div class="stats-title">Performance Stats</div>
          <div class="stats-content">
            // Estimated vertices: ~{{ estimatedVertices }}<br>
            // Render mode: {{ renderMode }}<br>
            // Animation: {{ isAnimating ? 'active' : 'paused' }}
          </div>
        </div>
      </div>
    </div>

    <!-- Footer Actions -->
    <div class="panel-footer">
      <button @click="resetControls" class="footer-btn">RESET</button>
      <button @click="exportConfig" class="footer-btn">EXPORT</button>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, computed } from 'vue'
import { TresCanvas } from '@tresjs/core'
import { OrbitControls } from '@tresjs/cientos'
import Fractal3D from '~/components/Fractal3D.vue'

// Tab system
const activeTab = ref('shape')
const tabs = [
  { id: 'shape', icon: 'BoxIcon', label: 'Shape' },
  { id: 'fractal', icon: 'SparklesIcon', label: 'Fractal' },
  { id: 'visual', icon: 'PaletteIcon', label: 'Visual' },
  { id: 'animation', icon: 'ZapIcon', label: 'Animation' },
  { id: 'advanced', icon: 'WavesIcon', label: 'Advanced' }
]

// Shape controls
const baseShape = ref('icosahedron')
const baseShapes = ['icosahedron', 'octahedron', 'cube', 'tetrahedron', 'sphere', 'torus']
const iterations = ref(1)
const dimension = ref(3.0)
const size = ref(8.0)
const scaleX = ref(1.0)
const scaleY = ref(1.0)
const scaleZ = ref(1.0)

// Fractal controls
const noiseType = ref('multi-octave')
const noiseAmount = ref(1.0)
const curvature = ref(2.0)
const turbulence = ref(0.5)
const branchProbability = ref(1.0)
const seed = ref(42)

// Visual controls
const renderMode = ref('wireframe')
const renderModes = ['wireframe', 'points', 'tubes']
const opacity = ref(0.9)
const lineCurves = ref(0)
const curveSmoothness = ref(0.5)
const colorMode = ref('single')
const colorModes = ['single', 'gradient', 'cycle']
const primaryColor = ref('#00ff00')
const secondaryColor = ref('#ff00ff')
const gradientPosition = ref(0.5)

// Animation controls
const isAnimating = ref(true)
const animationPattern = ref('wave')
const animationPatterns = ['wave', 'pulse', 'spiral', 'chaos', 'breathe', 'twist']
const animationSpeed = ref(0.5)
const pulseSpeed = ref(1.0)
const rotationSpeed = ref(0.1)

// Advanced controls
const pointDensity = ref(1.0)

// Computed values
const dimensionHint = computed(() => {
  if (dimension.value < 1.8) return 'Sparse wireframe (wispy)'
  if (dimension.value < 2.5) return 'Medium density (cloudy)'
  return 'Dense volume (solid)'
})

const estimatedVertices = computed(() => {
  return Math.floor(Math.pow(4, iterations.value) * 60 * pointDensity.value)
})

// Actions
function randomizeSeed() {
  seed.value = Math.floor(Math.random() * 10000)
}

function resetControls() {
  baseShape.value = 'icosahedron'
  iterations.value = 1
  dimension.value = 3.0
  size.value = 8.0
  scaleX.value = 1.0
  scaleY.value = 1.0
  scaleZ.value = 1.0
  noiseAmount.value = 1.0
  curvature.value = 2.0
  turbulence.value = 0.5
  branchProbability.value = 1.0
  renderMode.value = 'wireframe'
  opacity.value = 0.9
  lineCurves.value = 0
  curveSmoothness.value = 0.5
  colorMode.value = 'single'
  primaryColor.value = '#00ff00'
  secondaryColor.value = '#ff00ff'
  animationPattern.value = 'wave'
  animationSpeed.value = 0.5
}

function exportConfig() {
  const config = {
    shape: { baseShape: baseShape.value, iterations: iterations.value, dimension: dimension.value, size: size.value, scaleX: scaleX.value, scaleY: scaleY.value, scaleZ: scaleZ.value },
    fractal: { noiseType: noiseType.value, noiseAmount: noiseAmount.value, curvature: curvature.value, turbulence: turbulence.value, branchProbability: branchProbability.value, seed: seed.value },
    visual: { renderMode: renderMode.value, lineWidth: lineWidth.value, opacity: opacity.value, colorMode: colorMode.value, primaryColor: primaryColor.value, secondaryColor: secondaryColor.value },
    animation: { pattern: animationPattern.value, speed: animationSpeed.value, pulseSpeed: pulseSpeed.value, rotationSpeed: rotationSpeed.value },
    advanced: { symmetry: symmetry.value, pointDensity: pointDensity.value }
  }
  console.log('Fractal Config:', config)
  navigator.clipboard.writeText(JSON.stringify(config, null, 2))
  alert('Configuration copied to clipboard!')
}
</script>

<style scoped>
.control-panel {
  position: absolute;
  bottom: 12px;
  right: 12px;
  background: #000;
  border: 2px solid #00ff00;
  width: 340px;
  max-height: calc(100vh - 24px);
  display: flex;
  flex-direction: column;
  box-shadow: 0 0 20px rgba(0, 255, 0, 0.3);
  font-family: 'Courier New', monospace;
  color: #00ff00;
  overflow: hidden;
}

.panel-header {
  padding: 8px 12px;
  border-bottom: 1px solid #00ff00;
  text-align: center;
  font-size: 12px;
  font-weight: bold;
  letter-spacing: 1px;
}

.tab-nav {
  display: flex;
  border-bottom: 1px solid #00ff00;
  background: #001100;
}

.tab-btn {
  flex: 1;
  padding: 6px 4px;
  background: transparent;
  color: #00ff00;
  border: none;
  border-right: 1px solid #00ff00;
  cursor: pointer;
  font-size: 9px;
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 2px;
  transition: all 0.2s;
  font-family: 'Courier New', monospace;
  text-transform: uppercase;
}

.tab-btn:last-child {
  border-right: none;
}

.tab-btn.active {
  background: #00ff00;
  color: #000;
}

.panel-content {
  padding: 10px 12px;
  overflow-y: auto;
  max-height: 500px;
  font-size: 10px;
}

.tab-content {
  animation: fadeIn 0.3s;
}

@keyframes fadeIn {
  from { opacity: 0; }
  to { opacity: 1; }
}

.control {
  margin-bottom: 10px;
}

.control label {
  display: block;
  margin-bottom: 3px;
  font-size: 9px;
}

.control strong {
  float: right;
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

.hint {
  font-size: 8px;
  color: #00aa00;
  margin-top: 2px;
}

.hint::before {
  content: "";
}

.control-group {
  margin-bottom: 12px;
  padding-bottom: 12px;
  border-bottom: 1px solid #003300;
}

.control-group:last-child {
  border-bottom: none;
}

.section-label {
  display: block;
  margin-bottom: 8px;
  padding-top: 8px;
  border-top: 1px solid #003300;
  font-size: 9px;
}

.button-grid {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 4px;
  margin-top: 4px;
  margin-bottom: 8px;
}

.button-grid-3 {
  display: grid;
  grid-template-columns: 1fr 1fr 1fr;
  gap: 4px;
  margin-top: 4px;
  margin-bottom: 8px;
}

.shape-btn, .mode-btn, .pattern-btn, .sym-btn {
  padding: 6px;
  background: #000;
  color: #00ff00;
  border: 1px solid #00ff00;
  cursor: pointer;
  font-size: 8px;
  font-family: 'Courier New', monospace;
  text-transform: capitalize;
  transition: all 0.1s;
}

.shape-btn.active, .mode-btn.active, .pattern-btn.active, .sym-btn.active {
  background: #00ff00;
  color: #000;
}

.shape-btn:hover, .mode-btn:hover, .pattern-btn:hover, .sym-btn:hover {
  opacity: 0.8;
}

.select-input {
  width: 100%;
  padding: 6px;
  background: #000;
  color: #00ff00;
  border: 1px solid #00ff00;
  font-size: 10px;
  font-family: 'Courier New', monospace;
  margin-top: 4px;
  cursor: pointer;
}

.color-picker {
  width: 100%;
  height: 28px;
  border: 1px solid #00ff00;
  cursor: pointer;
  margin-top: 4px;
  margin-bottom: 8px;
}

.action-btn {
  width: 100%;
  padding: 8px;
  background: #000;
  color: #00ff00;
  border: 1px solid #00ff00;
  cursor: pointer;
  font-size: 10px;
  font-family: 'Courier New', monospace;
  margin-top: 8px;
  transition: all 0.1s;
}

.action-btn:hover {
  background: #00ff00;
  color: #000;
}

.toggle-btn.active {
  background: #00ff00;
  color: #000;
  font-weight: bold;
}

.stats-panel {
  margin-top: 12px;
  padding: 8px;
  background: #001100;
  border: 1px solid #003300;
}

.stats-title {
  font-size: 9px;
  margin-bottom: 4px;
}

.stats-content {
  font-size: 8px;
  color: #00aa00;
  line-height: 1.4;
}

.panel-footer {
  padding: 8px 12px;
  border-top: 1px solid #00ff00;
  display: flex;
  gap: 6px;
}

.footer-btn {
  flex: 1;
  padding: 6px;
  background: #000;
  color: #00ff00;
  border: 1px solid #00ff00;
  cursor: pointer;
  font-size: 9px;
  font-family: 'Courier New', monospace;
  transition: all 0.1s;
}

.footer-btn:hover {
  background: #00ff00;
  color: #000;
}

.footer-btn:active {
  transform: scale(0.95);
}
</style>