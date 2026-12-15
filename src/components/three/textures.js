/**
 * Procedurally generated canvas textures: no image downloads needed for the stand-in tyre.
 * All textures are created once and cached.
 */
import * as THREE from 'three'

const cache = new Map()
const memo = (key, make) => {
  if (!cache.has(key)) cache.set(key, make())
  return cache.get(key)
}

function canvas(w, h) {
  const c = document.createElement('canvas')
  c.width = w
  c.height = h
  return [c, c.getContext('2d')]
}

/**
 * Sidewall texture laid out in LatheGeometry UV space:
 *   u (canvas x) = angle around the tyre, v (canvas y, flipped) = position along the profile.
 * `bands` gives the v-ranges of the outer (+Z, wheel face) and inner sidewalls.
 */
export function sidewallTexture({ outer, inner, rimStripe, brand = 'NEXTRIDE', model = 'SPORT X1', size = '225/45 R18 95Y' }) {
  return memo(`sidewall:${brand}:${model}:${size}`, () => {
    const W = 4096
    const H = 1024
    const [c, g] = canvas(W, H)
    g.fillStyle = '#0c0c0c'
    g.fillRect(0, 0, W, H)

    // Subtle rubber grain
    const img = g.getImageData(0, 0, W, H)
    for (let i = 0; i < img.data.length; i += 4) {
      const n = (Math.random() - 0.5) * 6
      img.data[i] += n
      img.data[i + 1] += n
      img.data[i + 2] += n
    }
    g.putImageData(img, 0, 0)

    const vToY = (v) => (1 - v) * H

    const drawBand = ([v0, v1], flipX, flipY) => {
      const y0 = vToY(v1)
      const y1 = vToY(v0)
      const bh = y1 - y0
      g.save()
      g.translate(0, y0)
      if (flipX) {
        g.translate(W, 0)
        g.scale(-1, 1)
      }
      if (flipY) {
        g.translate(0, bh)
        g.scale(1, -1)
      }
      // Concentric moulding rings
      g.strokeStyle = '#1c1c1c'
      g.lineWidth = 3
      ;[0.08, 0.93].forEach((f) => {
        g.beginPath()
        g.moveTo(0, bh * f)
        g.lineTo(W, bh * f)
        g.stroke()
      })
      g.textBaseline = 'middle'
      g.textAlign = 'center'
      for (let k = 0; k < 2; k++) {
        const x = W * (0.25 + k * 0.5)
        g.fillStyle = '#454545'
        g.font = `800 ${bh * 0.5}px "Red Hat Display", Arial, sans-serif`
        g.save()
        g.translate(x, bh * 0.5)
        g.scale(1.5, 1)
        g.fillText(brand, 0, 0)
        g.restore()
        g.font = `700 ${bh * 0.26}px "Red Hat Display", Arial, sans-serif`
        g.fillStyle = '#323232'
        g.fillText(model, x + W * 0.17, bh * 0.5)
        g.fillText(size, x - W * 0.16, bh * 0.5)
        g.font = `600 ${bh * 0.13}px "Red Hat Display", Arial, sans-serif`
        g.fillStyle = '#2a2a2a'
        g.fillText('TUBELESS  ·  RADIAL', x + W * 0.17, bh * 0.76)
        g.fillText('ALL SEASON  ·  M+S', x - W * 0.16, bh * 0.76)
      }
      g.restore()
    }

    drawBand(outer, false, false)
    drawBand(inner, true, true)

    // Red pin-stripe near the rim on the outer sidewall
    if (rimStripe) {
      g.fillStyle = '#b3121b'
      const y0 = vToY(rimStripe[1])
      g.fillRect(0, y0, W, Math.max(vToY(rimStripe[0]) - y0, 3))
    }

    const tex = new THREE.CanvasTexture(c)
    tex.colorSpace = THREE.SRGBColorSpace
    tex.anisotropy = 8
    tex.wrapS = THREE.RepeatWrapping
    return tex
  })
}

/** Belt-cord pattern for the x-ray construction overlay. */
export function cordTexture() {
  return memo('cord', () => {
    const [c, g] = canvas(1024, 128)
    g.clearRect(0, 0, 1024, 128)
    g.strokeStyle = 'rgba(255,255,255,0.9)'
    g.lineWidth = 2
    for (let x = -128; x < 1024 + 128; x += 16) {
      g.beginPath()
      g.moveTo(x, 0)
      g.lineTo(x + 64, 128)
      g.stroke()
    }
    g.strokeStyle = 'rgba(255,60,60,0.9)'
    g.lineWidth = 3
    g.strokeRect(1, 1, 1022, 126)
    const tex = new THREE.CanvasTexture(c)
    tex.wrapS = THREE.RepeatWrapping
    tex.repeat.set(8, 1)
    return tex
  })
}

/** Centre cap logo: slanted N on dark metal. */
export function capTexture() {
  return memo('cap', () => {
    const S = 256
    const [c, g] = canvas(S, S)
    const grd = g.createRadialGradient(S * 0.4, S * 0.35, 10, S / 2, S / 2, S / 2)
    grd.addColorStop(0, '#3a3a3e')
    grd.addColorStop(1, '#0b0b0c')
    g.fillStyle = grd
    g.fillRect(0, 0, S, S)
    g.fillStyle = '#f4f4f4'
    g.font = 'italic 900 150px "Red Hat Display", Arial, sans-serif'
    g.textAlign = 'center'
    g.textBaseline = 'middle'
    g.fillText('N', S / 2, S / 2 + 8)
    const tex = new THREE.CanvasTexture(c)
    tex.colorSpace = THREE.SRGBColorSpace
    return tex
  })
}

/** Soft radial gradient (white → transparent), used for glows, halos and the contact shadow. */
export function radialTexture(inner = 'rgba(255,255,255,1)', outer = 'rgba(255,255,255,0)', key = 'radial') {
  return memo(`${key}:${inner}:${outer}`, () => {
    const S = 256
    const [c, g] = canvas(S, S)
    const grd = g.createRadialGradient(S / 2, S / 2, 0, S / 2, S / 2, S / 2)
    grd.addColorStop(0, inner)
    grd.addColorStop(1, outer)
    g.fillStyle = grd
    g.fillRect(0, 0, S, S)
    const tex = new THREE.CanvasTexture(c)
    return tex
  })
}

/** Wispy smoke puff built from many soft blobs. */
export function smokeTexture() {
  return memo('smoke', () => {
    const S = 256
    const [c, g] = canvas(S, S)
    let seed = 7
    const rnd = () => {
      seed = (seed * 16807) % 2147483647
      return seed / 2147483647
    }
    for (let i = 0; i < 60; i++) {
      const a = rnd() * Math.PI * 2
      const r = rnd() * S * 0.28
      const x = S / 2 + Math.cos(a) * r
      const y = S / 2 + Math.sin(a) * r * 0.6
      const rad = S * (0.08 + rnd() * 0.16)
      const grd = g.createRadialGradient(x, y, 0, x, y, rad)
      grd.addColorStop(0, `rgba(255,255,255,${0.05 + rnd() * 0.06})`)
      grd.addColorStop(1, 'rgba(255,255,255,0)')
      g.fillStyle = grd
      g.fillRect(0, 0, S, S)
    }
    const tex = new THREE.CanvasTexture(c)
    return tex
  })
}
