<script setup lang="ts">
import { ref } from 'vue'
import { useLoop } from '@tresjs/core'

const cubeRef = ref()

const { onBeforeRender } = useLoop()
onBeforeRender(() => {
  if (cubeRef.value) {
    cubeRef.value.rotation.x += 0.01
    cubeRef.value.rotation.y += 0.01
  }
})
</script>

<template>
  <TresMesh ref="cubeRef" :position="[0, 0, 0]">
    <TresBoxGeometry :args="[2, 2, 2]" />
    <TresMeshStandardMaterial color="#ff6b35" />
  </TresMesh>
</template>
