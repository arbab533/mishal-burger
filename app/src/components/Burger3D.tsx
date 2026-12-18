import { useEffect, useRef } from 'react'
import * as THREE from 'three'
import gsap from 'gsap'

/**
 * Procedural 3D smash burger. Layers drop in on load, the stack spins slowly,
 * users can drag to rotate, and scrolling past the hero "explodes" the layers.
 */
export default function Burger3D({ className = '' }: { className?: string }) {
  const mountRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    const mount = mountRef.current
    if (!mount) return
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches

    const scene = new THREE.Scene()
    const camera = new THREE.PerspectiveCamera(32, mount.clientWidth / mount.clientHeight, 0.1, 100)
    camera.position.set(0, 3.4, 14.5)
    camera.lookAt(0, 0.2, 0)

    const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true })
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2))
    renderer.setSize(mount.clientWidth, mount.clientHeight)
    renderer.outputColorSpace = THREE.SRGBColorSpace
    renderer.toneMapping = THREE.ACESFilmicToneMapping
    renderer.toneMappingExposure = 1.15
    mount.appendChild(renderer.domElement)

    // ---------- Lights ----------
    scene.add(new THREE.HemisphereLight(0xffe7c2, 0x2a1408, 1.3))
    const key = new THREE.DirectionalLight(0xfff0d8, 2.6)
    key.position.set(5, 8, 6)
    scene.add(key)
    const rim = new THREE.DirectionalLight(0xff7a3d, 2.2)
    rim.position.set(-6, 3, -5)
    scene.add(rim)
    const under = new THREE.PointLight(0xf2a93b, 18, 20)
    under.position.set(0, -3, 4)
    scene.add(under)

    const disposables: { dispose: () => void }[] = []
    const track = <T extends { dispose: () => void }>(x: T) => (disposables.push(x), x)

    const burger = new THREE.Group()
    scene.add(burger)

    type Layer = { obj: THREE.Object3D; y: number; spread: number }
    const layers: Layer[] = []
    const addLayer = (obj: THREE.Object3D, y: number, spread: number) => {
      obj.position.y = y
      burger.add(obj)
      layers.push({ obj, y, spread })
    }

    const R = 2.05

    // ---------- Bottom bun ----------
    const bottomPts: THREE.Vector2[] = [new THREE.Vector2(0, 0)]
    for (let i = 0; i <= 10; i++) {
      const a = (i / 10) * (Math.PI / 2)
      bottomPts.push(new THREE.Vector2(R * 0.88 + Math.sin(a) * R * 0.12, 0.22 - Math.cos(a) * 0.22))
    }
    bottomPts.push(new THREE.Vector2(R, 0.45), new THREE.Vector2(R * 0.97, 0.58), new THREE.Vector2(0, 0.58))
    const bunMat = track(
      new THREE.MeshStandardMaterial({ color: 0xc9772c, roughness: 0.6, metalness: 0 }),
    )
    const crumbMat = track(new THREE.MeshStandardMaterial({ color: 0xf1d6a4, roughness: 0.95 }))
    const bottomBun = new THREE.Group()
    const bottomGeo = track(new THREE.LatheGeometry(bottomPts, 64))
    bottomBun.add(new THREE.Mesh(bottomGeo, bunMat))
    const crumbTop = new THREE.Mesh(track(new THREE.CircleGeometry(R * 0.96, 64)), crumbMat)
    crumbTop.rotation.x = -Math.PI / 2
    crumbTop.position.y = 0.585
    bottomBun.add(crumbTop)
    addLayer(bottomBun, 0, 0)

    // ---------- Patty (smash, craggy edges) ----------
    const makePatty = () => {
      const g = track(new THREE.CylinderGeometry(R * 1.04, R * 1.06, 0.42, 72, 3))
      const p = g.attributes.position
      const v = new THREE.Vector3()
      for (let i = 0; i < p.count; i++) {
        v.fromBufferAttribute(p, i)
        const ang = Math.atan2(v.z, v.x)
        const rr = Math.hypot(v.x, v.z)
        if (rr > 0.5) {
          const n = 1 + Math.sin(ang * 9) * 0.03 + Math.sin(ang * 23 + 1) * 0.025 + (Math.random() - 0.5) * 0.04
          v.x *= n
          v.z *= n
        }
        v.y += (Math.random() - 0.5) * 0.05
        p.setXYZ(i, v.x, v.y, v.z)
      }
      g.computeVertexNormals()
      return new THREE.Mesh(
        g,
        track(new THREE.MeshStandardMaterial({ color: 0x4b2614, roughness: 0.95, flatShading: true })),
      )
    }
    addLayer(makePatty(), 0.82, 0.9)

    // ---------- Cheese (drooping square slice) ----------
    const cheeseGeo = track(new THREE.PlaneGeometry(4.1, 4.1, 32, 32))
    cheeseGeo.rotateX(-Math.PI / 2)
    cheeseGeo.rotateY(Math.PI / 4.6)
    {
      const p = cheeseGeo.attributes.position
      for (let i = 0; i < p.count; i++) {
        const x = p.getX(i)
        const z = p.getZ(i)
        const d = Math.hypot(x, z)
        let y = 0
        if (d > R * 0.92) y -= Math.pow(d - R * 0.92, 1.6) * 0.75
        p.setY(i, y)
      }
      cheeseGeo.computeVertexNormals()
    }
    const cheese = new THREE.Mesh(
      cheeseGeo,
      track(
        new THREE.MeshStandardMaterial({
          color: 0xffb21e,
          roughness: 0.35,
          emissive: 0x6b3a00,
          emissiveIntensity: 0.25,
          side: THREE.DoubleSide,
        }),
      ),
    )
    addLayer(cheese, 1.06, 1.6)

    // ---------- Sautéed onions ----------
    const onions = new THREE.Group()
    const onionGeo = track(new THREE.TorusGeometry(0.32, 0.055, 8, 24))
    const onionMat = track(
      new THREE.MeshStandardMaterial({ color: 0xd9a35a, roughness: 0.4, transparent: true, opacity: 0.92 }),
    )
    for (let i = 0; i < 16; i++) {
      const m = new THREE.Mesh(onionGeo, onionMat)
      const a = Math.random() * Math.PI * 2
      const r = Math.random() * 1.5
      m.position.set(Math.cos(a) * r, Math.random() * 0.06, Math.sin(a) * r)
      m.rotation.set(Math.PI / 2 + (Math.random() - 0.5) * 0.5, 0, Math.random() * Math.PI)
      m.scale.setScalar(0.7 + Math.random() * 0.6)
      onions.add(m)
    }
    addLayer(onions, 1.12, 2.3)

    // ---------- Lettuce (ruffled disc) ----------
    const lettuceGeo = track(new THREE.CircleGeometry(R * 1.13, 160, 0, Math.PI * 2))
    lettuceGeo.rotateX(-Math.PI / 2)
    {
      const p = lettuceGeo.attributes.position
      for (let i = 0; i < p.count; i++) {
        const x = p.getX(i)
        const z = p.getZ(i)
        const d = Math.hypot(x, z) / (R * 1.13)
        const a = Math.atan2(z, x)
        const ruffle = Math.sin(a * 17) * 0.11 + Math.sin(a * 7 + 2) * 0.06
        p.setY(i, ruffle * d * d - Math.max(0, d - 0.8) * 0.35)
      }
      lettuceGeo.computeVertexNormals()
    }
    const lettuce = new THREE.Mesh(
      lettuceGeo,
      track(new THREE.MeshStandardMaterial({ color: 0x74c043, roughness: 0.55, side: THREE.DoubleSide })),
    )
    addLayer(lettuce, 1.3, 3.0)

    // ---------- Top bun with sesame ----------
    const H = 1.45
    const topPts: THREE.Vector2[] = [new THREE.Vector2(0, -0.18), new THREE.Vector2(R * 0.96, -0.18)]
    for (let i = 0; i <= 24; i++) {
      const a = (i / 24) * (Math.PI / 2)
      topPts.push(new THREE.Vector2(R * Math.cos(a), H * Math.sin(a) * (1 - 0.05 * Math.sin(a * 4))))
    }
    topPts[topPts.length - 1].x = 0
    const topBun = new THREE.Group()
    const topGeo = track(new THREE.LatheGeometry(topPts, 72))
    topBun.add(new THREE.Mesh(topGeo, bunMat))

    const seedGeo = track(new THREE.SphereGeometry(0.06, 8, 6))
    seedGeo.scale(1, 0.45, 1.9)
    const seedMat = track(new THREE.MeshStandardMaterial({ color: 0xfff2d2, roughness: 0.5 }))
    const SEEDS = 70
    const seeds = new THREE.InstancedMesh(seedGeo, seedMat, SEEDS)
    const dummy = new THREE.Object3D()
    for (let i = 0; i < SEEDS; i++) {
      const a = 0.25 + Math.random() * 1.1 // polar-ish angle from the edge up
      const th = Math.random() * Math.PI * 2
      const x = R * Math.cos(a) * Math.cos(th)
      const z = R * Math.cos(a) * Math.sin(th)
      const y = H * Math.sin(a) * (1 - 0.05 * Math.sin(a * 4))
      dummy.position.set(x * 1.01, y + 0.01, z * 1.01)
      const normal = new THREE.Vector3(x / (R * R), y / (H * H), z / (R * R)).normalize()
      dummy.lookAt(dummy.position.clone().add(normal))
      dummy.rotateX(Math.PI / 2)
      dummy.rotateY(Math.random() * Math.PI)
      dummy.updateMatrix()
      seeds.setMatrixAt(i, dummy.matrix)
    }
    topBun.add(seeds)
    addLayer(topBun, 1.58, 3.9)

    burger.position.y = -1.25
    burger.rotation.x = 0.08

    // ---------- Intro drop-in ----------
    const intro = gsap.timeline({ delay: 0.25 })
    if (!reduced) {
      layers.forEach((l, i) => {
        intro.fromTo(
          l.obj.position,
          { y: l.y + 9 },
          { y: l.y, duration: 0.9, ease: 'bounce.out' },
          i * 0.14,
        )
      })
      intro.fromTo(burger.rotation, { y: -2.2 }, { y: 0, duration: 2.2, ease: 'power3.out' }, 0)
    }

    // ---------- Interaction ----------
    let dragging = false
    let lastX = 0
    let spinVel = 0
    let userRot = 0
    let tiltX = 0
    let tiltTarget = 0
    const onDown = (e: PointerEvent) => {
      dragging = true
      lastX = e.clientX
      mount.setPointerCapture(e.pointerId)
    }
    const onMove = (e: PointerEvent) => {
      const rect = mount.getBoundingClientRect()
      tiltTarget = ((e.clientY - rect.top) / rect.height - 0.5) * 0.35
      if (!dragging) return
      const dx = e.clientX - lastX
      lastX = e.clientX
      spinVel = dx * 0.008
      userRot += spinVel
    }
    const onUp = () => (dragging = false)
    mount.addEventListener('pointerdown', onDown)
    mount.addEventListener('pointermove', onMove)
    mount.addEventListener('pointerup', onUp)
    mount.addEventListener('pointercancel', onUp)

    // Explode on scroll through the hero
    let explode = 0
    const onScroll = () => {
      const r = mount.getBoundingClientRect()
      const prog = Math.min(1, Math.max(0, -r.top / (r.height * 0.9)))
      explode = prog
    }
    window.addEventListener('scroll', onScroll, { passive: true })

    const onResize = () => {
      camera.aspect = mount.clientWidth / mount.clientHeight
      camera.updateProjectionMatrix()
      renderer.setSize(mount.clientWidth, mount.clientHeight)
    }
    const ro = new ResizeObserver(onResize)
    ro.observe(mount)

    // Pause rendering when offscreen
    let visible = true
    const io = new IntersectionObserver(([e]) => (visible = e.isIntersecting))
    io.observe(mount)

    const clock = new THREE.Clock()
    let raf = 0
    let smoothExplode = 0
    const tick = () => {
      raf = requestAnimationFrame(tick)
      if (!visible) return
      const t = clock.getElapsedTime()
      if (!dragging) {
        spinVel *= 0.94
        userRot += spinVel
      }
      const auto = reduced ? 0 : t * 0.35
      burger.rotation.y = auto + userRot + (intro.isActive() ? 0 : 0)
      tiltX += (tiltTarget - tiltX) * 0.05
      burger.rotation.x = 0.08 + tiltX
      burger.position.y = -1.25 + (reduced ? 0 : Math.sin(t * 1.3) * 0.08)

      smoothExplode += (explode - smoothExplode) * 0.1
      if (!intro.isActive()) {
        for (const l of layers) l.obj.position.y = l.y + l.spread * smoothExplode * 0.9
      }
      onions.rotation.y = smoothExplode * 1.2
      renderer.render(scene, camera)
    }
    tick()

    return () => {
      cancelAnimationFrame(raf)
      intro.kill()
      ro.disconnect()
      io.disconnect()
      window.removeEventListener('scroll', onScroll)
      mount.removeEventListener('pointerdown', onDown)
      mount.removeEventListener('pointermove', onMove)
      mount.removeEventListener('pointerup', onUp)
      mount.removeEventListener('pointercancel', onUp)
      seeds.dispose()
      disposables.forEach((d) => d.dispose())
      renderer.dispose()
      mount.removeChild(renderer.domElement)
    }
  }, [])

  return (
    <div
      ref={mountRef}
      role="img"
      aria-label="3D smash burger — drag to spin"
      className={`cursor-grab touch-pan-y active:cursor-grabbing ${className}`}
    />
  )
}
