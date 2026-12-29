import * as THREE from 'three'

// A seamless tile of hand-plastered wall, stored as how much each spot faces the sun at the upper left.
export function plaster(size = 512) {
  const height = new Float32Array(size * size)
  for (const [cells, strength] of [[4, 1], [9, 0.3], [85, 0.03], [230, 0.03]]) {
    const knots = Float32Array.from({ length: cells * cells }, Math.random)
    const ease = (t) => t * t * (3 - 2 * t)
    for (let y = 0; y < size; y++) {
      const gy = (y / size) * cells, y0 = Math.floor(gy), fy = ease(gy - y0), y1 = (y0 + 1) % cells
      for (let x = 0; x < size; x++) {
        const gx = (x / size) * cells, x0 = Math.floor(gx), fx = ease(gx - x0), x1 = (x0 + 1) % cells
        const low = knots[y0 * cells + x0] * (1 - fx) + knots[y0 * cells + x1] * fx
        const high = knots[y1 * cells + x0] * (1 - fx) + knots[y1 * cells + x1] * fx
        height[y * size + x] += (low * (1 - fy) + high * fy) * strength
      }
    }
  }
  const data = new Uint8Array(size * size)
  const at = (x, y) => height[((y + size) % size) * size + ((x + size) % size)]
  for (let y = 0; y < size; y++)
    for (let x = 0; x < size; x++) {
      const slope = (at(x + 1, y) - at(x - 1, y)) * 0.85 - (at(x, y + 1) - at(x, y - 1)) * 0.42
      data[y * size + x] = THREE.MathUtils.clamp(128 + slope * 1500, 0, 255)
    }
  const texture = new THREE.DataTexture(data, size, size, THREE.RedFormat)
  texture.wrapS = texture.wrapT = THREE.RepeatWrapping
  texture.magFilter = texture.minFilter = THREE.LinearFilter
  texture.needsUpdate = true
  return texture
}
