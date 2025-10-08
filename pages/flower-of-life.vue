<template>
  <TresCanvas clear-color="#000000" window-size>
    <TresPerspectiveCamera :position="[0, 0, 15]" :fov="60" />
    <OrbitControls :enable-pan="true" :enable-zoom="true" :enable-damping="true" :target="[0, 0, 0]" />

    <FlowerOfLife3D
      :rings="rings"
      :sphereColor="sphereColor"
      :sphereSize="sphereSize"
      :sphereDetail="sphereDetail"
      :pyramidHeight="pyramidHeight"
    />

    <TresAmbientLight :intensity="0.5" />
  </TresCanvas>

  <div class="ui">
    <h3 class="title">Flower of Life 3D</h3>

    <div class="control">
      <label>Pyramid Color:</label>
      <input type="color" v-model="sphereColor" class="color-picker" />
    </div>

    <div class="control">
      <label>Rings: <strong>{{ rings }}</strong></label>
      <input type="range" v-model.number="rings" min="1" max="5" step="1" />
      <div class="hint-small">
        Hexagonal rings: 1, 7, 19, 37, 61, 91 pyramids
      </div>
    </div>

    <div class="control">
      <label>Base Size: <strong>{{ sphereSize.toFixed(1) }}</strong></label>
      <input type="range" v-model.number="sphereSize" min="0.5" max="3.0" step="0.1" />
    </div>

    <div class="control">
      <label>Height: <strong>{{ pyramidHeight.toFixed(1) }}</strong></label>
      <input type="range" v-model.number="pyramidHeight" min="0.5" max="20.0" step="0.1" />
      <div class="hint-small">
        Apex distance from center (tallest at center)
      </div>
    </div>

    <div class="control">
      <label>Detail: <strong>{{ sphereDetail }}</strong></label>
      <input type="range" v-model.number="sphereDetail" min="4" max="32" step="1" />
      <div class="hint-small">
        Base edges & curve smoothness
      </div>
    </div>

    <div class="buttons">
      <button @click="setRings(1)" class="preset-btn">Seed (7)</button>
      <button @click="setRings(2)" class="preset-btn">Classic (19)</button>
      <button @click="setRings(3)" class="preset-btn">Extended (37)</button>
      <button @click="setRings(4)" class="preset-btn">Complex (61)</button>
      <button @click="setRings(5)" class="preset-btn">Full (91)</button>
      <button class="preset-btn" style="opacity: 0; pointer-events: none;"></button>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref } from 'vue'
import { TresCanvas } from '@tresjs/core'
import { OrbitControls } from '@tresjs/cientos'
import FlowerOfLife3D from '~/components/FlowerOfLife3D.vue'

const rings = ref(2)
const sphereColor = ref('#00ff00')
const sphereSize = ref(2.0)
const pyramidHeight = ref(8.0)
const sphereDetail = ref(8)

function setRings(n: number) {
  rings.value = n
}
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
