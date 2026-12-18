import { useEffect, useRef } from 'react'
import * as THREE from 'three'

/**
 * Decorative hero scene: golden fries and potatoes drifting in warm fog.
 * aria-hidden + pointer-events none — content stays in the DOM.
 */
export default function Hero3D() {
  const mountRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    const mount = mountRef.current
    if (!mount) return

    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches

    const scene = new THREE.Scene()
    scene.fog = new THREE.Fog(0x171009, 8, 26)

    const camera = new THREE.PerspectiveCamera(
      50,
      mount.clientWidth / mount.clientHeight,
      0.1,
      100,
    )
    camera.position.set(0, 0, 13)

    const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true })
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2))
    renderer.setSize(mount.clientWidth, mount.clientHeight)
    mount.appendChild(renderer.domElement)

    // ---- Lights: warm fryer glow ----
    scene.add(new THREE.AmbientLight(0x3a2a18, 1.4))
    const key = new THREE.PointLight(0xf2a93b, 90, 40)
    key.position.set(4, 6, 6)
    scene.add(key)
    const rim = new THREE.PointLight(0xe2572b, 60, 40)
    rim.position.set(-6, -3, 4)
    scene.add(rim)
    const fill = new THREE.PointLight(0xfff1d6, 25, 30)
    fill.position.set(0, -6, 8)
    scene.add(fill)

    const group = new THREE.Group()
    scene.add(group)

    // ---- Fries: instanced golden batons ----
    const fryGeo = new THREE.BoxGeometry(0.28, 1.7, 0.28)
    // slight taper so they read as cut potato batons
    const pos = fryGeo.attributes.position
    for (let i = 0; i < pos.count; i++) {
      const y = pos.getY(i)
      if (y > 0) {
        pos.setX(i, pos.getX(i) * 0.82)
        pos.setZ(i, pos.getZ(i) * 0.82)
      }
    }
    fryGeo.computeVertexNormals()

    const fryMat = new THREE.MeshStandardMaterial({
      color: 0xf2b04a,
      roughness: 0.55,
      metalness: 0.05,
      emissive: 0x3a2205,
      emissiveIntensity: 0.6,
    })

    const FRIES = 42
    const fries = new THREE.InstancedMesh(fryGeo, fryMat, FRIES)
    const fryData: { p: THREE.Vector3; r: THREE.Euler; s: number; spin: number }[] = []
    const dummy = new THREE.Object3D()
    for (let i = 0; i < FRIES; i++) {
      const d = {
        p: new THREE.Vector3(
          (Math.random() - 0.5) * 22,
          (Math.random() - 0.5) * 14,
          (Math.random() - 0.5) * 12 - 3,
        ),
        r: new THREE.Euler(
          Math.random() * Math.PI,
          Math.random() * Math.PI,
          Math.random() * Math.PI,
        ),
        s: 0.7 + Math.random() * 0.9,
        spin: (Math.random() - 0.5) * 0.6,
      }
      fryData.push(d)
      dummy.position.copy(d.p)
      dummy.rotation.copy(d.r)
      dummy.scale.setScalar(d.s)
      dummy.updateMatrix()
      fries.setMatrixAt(i, dummy.matrix)
    }
    group.add(fries)

    // ---- Potatoes: rough russet spheres ----
    const potatoGeo = new THREE.SphereGeometry(0.55, 24, 18)
    potatoGeo.scale(1, 0.78, 0.85)
    const potatoMat = new THREE.MeshStandardMaterial({
      color: 0xb07a3e,
      roughness: 0.9,
      metalness: 0,
    })
    const potatoes: { mesh: THREE.Mesh; baseY: number; phase: number }[] = []
    for (let i = 0; i < 7; i++) {
      const m = new THREE.Mesh(potatoGeo, potatoMat)
      m.position.set(
        (Math.random() - 0.5) * 20,
        (Math.random() - 0.5) * 12,
        (Math.random() - 0.5) * 10 - 4,
      )
      m.rotation.set(Math.random() * 3, Math.random() * 3, 0)
      m.scale.setScalar(0.8 + Math.random() * 1.4)
      group.add(m)
      potatoes.push({ mesh: m, baseY: m.position.y, phase: Math.random() * Math.PI * 2 })
    }

    // ---- Ember sparks ----
    const sparkGeo = new THREE.BufferGeometry()
    const N = 120
    const sparkPos = new Float32Array(N * 3)
    for (let i = 0; i < N; i++) {
      sparkPos[i * 3] = (Math.random() - 0.5) * 26
      sparkPos[i * 3 + 1] = (Math.random() - 0.5) * 16
      sparkPos[i * 3 + 2] = (Math.random() - 0.5) * 14 - 2
    }
    sparkGeo.setAttribute('position', new THREE.BufferAttribute(sparkPos, 3))
    const sparks = new THREE.Points(
      sparkGeo,
      new THREE.PointsMaterial({
        color: 0xffc766,
        size: 0.06,
        transparent: true,
        opacity: 0.8,
      }),
    )
    group.add(sparks)

    // ---- Interaction: gentle pointer parallax ----
    let targetX = 0
    let targetY = 0
    const onPointer = (e: PointerEvent) => {
      targetX = (e.clientX / window.innerWidth - 0.5) * 0.6
      targetY = (e.clientY / window.innerHeight - 0.5) * 0.4
    }
    window.addEventListener('pointermove', onPointer)

    const onResize = () => {
      if (!mount) return
      camera.aspect = mount.clientWidth / mount.clientHeight
      camera.updateProjectionMatrix()
      renderer.setSize(mount.clientWidth, mount.clientHeight)
    }
    window.addEventListener('resize', onResize)

    const clock = new THREE.Clock()
    let raf = 0
    const animate = () => {
      const t = clock.getElapsedTime()
      group.rotation.y += (targetX - group.rotation.y) * 0.04
      group.rotation.x += (targetY - group.rotation.x) * 0.04

      for (let i = 0; i < FRIES; i++) {
        const d = fryData[i]
        dummy.position.set(
          d.p.x,
          d.p.y + Math.sin(t * 0.6 + i * 1.7) * 0.5,
          d.p.z,
        )
        dummy.rotation.set(d.r.x + t * d.spin * 0.4, d.r.y + t * d.spin, d.r.z)
        dummy.scale.setScalar(d.s)
        dummy.updateMatrix()
        fries.setMatrixAt(i, dummy.matrix)
      }
      fries.instanceMatrix.needsUpdate = true

      for (const p of potatoes) {
        p.mesh.position.y = p.baseY + Math.sin(t * 0.5 + p.phase) * 0.45
        p.mesh.rotation.y += 0.002
      }

      sparks.rotation.y = t * 0.02
      renderer.render(scene, camera)
      if (!reduced) raf = requestAnimationFrame(animate)
    }
    animate()

    return () => {
      cancelAnimationFrame(raf)
      window.removeEventListener('pointermove', onPointer)
      window.removeEventListener('resize', onResize)
      renderer.dispose()
      fryGeo.dispose()
      fryMat.dispose()
      potatoGeo.dispose()
      potatoMat.dispose()
      sparkGeo.dispose()
      ;(sparks.material as THREE.Material).dispose()
      mount.removeChild(renderer.domElement)
    }
  }, [])

  return (
    <div
      ref={mountRef}
      aria-hidden="true"
      className="pointer-events-none absolute inset-0"
      style={{
        background:
          'radial-gradient(ellipse 70% 55% at 65% 40%, rgba(242,169,59,0.14), transparent 65%), radial-gradient(ellipse 50% 40% at 20% 80%, rgba(226,87,43,0.12), transparent 70%)',
      }}
    />
  )
}
