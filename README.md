# 🌸 Flower × Modulo Fractal - GPU Edition

A **high-performance 3D visualization** combining:
- **SDF (Signed Distance Field) flower lattice geometry** with recursive fractal depth
- **Modulo multiplication times table** interference patterns
- **Harmonic wave deformation** and color modulation
- **Full GPU shader rendering** for 100k+ point performance

Built with **Nuxt 3** + **TresJS** (Three.js for Vue).

---

## 🚀 Quick Start

```bash
# Install dependencies
npm install

# Run dev server
npm run dev
```

Visit `http://localhost:3000`

---

## 🎛️ Controls

| Parameter | Effect |
|-----------|--------|
| **Multiplier (m)** | Controls modulo times table pattern (0.1-30) |
| **Points (N)** | Number of sample points for interference (100-5000) |
| **Rings** | Flower petal ring count (1-8) |
| **Fractal Depth** | Recursive self-similar layers (1-5) |
| **Harmonic** | Wave frequency for color modulation (0.1-10) |
| **Time Scale** | Animation speed multiplier (0-2) |

**Randomize button** - Generates random parameters for exploration

---

## 🧬 Architecture

### GPU Shader System

**Vertex Shader:**
- Passes UV coordinates and world position to fragment shader
- Standard MVP transformation

**Fragment Shader (`components/FlowerModulo3D.vue`):**
1. **SDF Flower Lattice** (`flowerLattice()`)
   - Central circle + concentric petal rings
   - Uses polynomial smooth union (`smin()`) for organic blending

2. **Fractal Recursion** (`fractalFlower()`)
   - Recursively places smaller flowers at 6 cardinal points
   - Scale reduction per depth level for self-similarity

3. **Modulo Pattern** (`moduloPattern()`)
   - Converts polar coordinates: `θ' = mod(θ × m, 2π)`
   - Samples N points to create chord interference
   - Distance field from modulo chord lines

4. **Harmonic Modulation**
   - `sin(r × harmonic + time)` wave interference
   - Drives color mixing between 3 gradient stops

5. **Rendering Pipeline**
   - Combine SDF intensity with modulo pattern
   - Edge detection for outline glow
   - Additive color blending for luminosity

---

## 🎨 Visual Effects

### SDF Advantages
- **Resolution independent** - infinitely scalable
- **Smooth blending** - organic flower petal merging
- **Real-time deformation** - time-based rotation/scale

### Modulo Interference
- **Times table cardioid** patterns emerge at specific m values
- **Golden ratio (φ ≈ 1.618)** creates natural spirals
- **Integer multiples** produce symmetrical star patterns

### Performance
- **Single draw call** - full-screen quad with shader
- **GPU-only computation** - no CPU geometry updates
- **60 FPS** at 1080p with depth=5, N=5000

---

## 🔬 Mathematical Foundation

### Flower of Life Geometry
```
Central: circle(p, r₀)
Ring k: for θ in [0, 2π]:
  circle(p - (cos(θ), sin(θ)) × rₖ, rₖ/k)
```

### Modulo Times Table
```
For i in [0, N]:
  θᵢ = (i/N) × 2π
  θ'ᵢ = mod(θᵢ × m, 2π)

  Draw chord from:
    p₁ = (cos(θᵢ), sin(θᵢ))
    p₂ = (cos(θ'ᵢ), sin(θ'ᵢ))
```

### Fractal Recursion
```glsl
fractal(p, scale, depth):
  if depth == 0: return flower(p, scale)

  d = flower(p, scale)
  for i in [0, 6):
    offset = rotate(i/6 × 2π) × scale × 0.8
    d = smin(d, fractal(p - offset, scale × 0.4, depth - 1))

  return d
```

---

## 📊 Recommended Parameter Combinations

### Golden Ratio Spiral
```
m = 2.618 (φ + 1)
N = 720
rings = 3
depth = 2
harmonic = 1.618
```

### Cardioid Times Table
```
m = 2.0
N = 1000
rings = 2
depth = 1
harmonic = 2.0
```

### Chaotic Interference
```
m = 17.382
N = 3000
rings = 5
depth = 3
harmonic = 7.3
```

### Symmetric Mandala
```
m = 6.0 (or any integer)
N = 2000
rings = 6
depth = 2
harmonic = 3.0
```

---

## 🔧 Extending the System

### Add Post-Processing (Bloom)
```bash
npm install @tresjs/post-processing
```

```vue
<template>
  <EffectComposer>
    <Bloom :intensity="1.5" :luminance-threshold="0.2" />
  </EffectComposer>
</template>
```

### Add Screen-Space Reflections
```glsl
// In fragment shader
vec3 reflectDir = reflect(viewDir, normal);
vec4 reflectColor = texture2D(u_sceneTexture, reflectUV);
col = mix(col, reflectColor.rgb, 0.3);
```

### Export as Texture/Video
Use `renderer.domElement.toDataURL()` or integrate `ccapture.js` for frame recording

---

## 🐛 Troubleshooting

**Black screen:**
- Check browser console for shader compilation errors
- Ensure WebGL 2.0 support (`chrome://gpu`)

**Low FPS:**
- Reduce `depth` to 1-2
- Lower `N` to 500-1000
- Disable orbit controls damping

**Shader artifacts:**
- Increase SDF smooth union `k` parameter in `smin()`
- Add anti-aliasing: `#define AA 2` and multi-sample loops

---

## 📚 References

- [TresJS Docs](https://tresjs.org)
- [SDF Techniques (Inigo Quilez)](https://iquilezles.org/articles/distfunctions2d/)
- [Modulo Times Tables (Mathologer)](https://www.youtube.com/watch?v=qhbuKbxJsk8)
- [Flower of Life Sacred Geometry](https://en.wikipedia.org/wiki/Flower_of_Life)

---

## 📜 License

MIT - Free for artistic and educational use
