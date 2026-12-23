<script setup lang="ts">
const canvasRef = ref<HTMLCanvasElement | null>(null)

let cleanup: (() => void) | null = null

onMounted(async () => {
  const canvas = canvasRef.value
  if (!canvas) return

  const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches
  if (reducedMotion) return

  const [THREE, { gsap }, { ScrollTrigger }] = await Promise.all([
    import('three'),
    import('gsap'),
    import('gsap/ScrollTrigger'),
  ])

  gsap.registerPlugin(ScrollTrigger)

  const width = window.innerWidth
  const height = window.innerHeight

  const scene = new THREE.Scene()
  const camera = new THREE.PerspectiveCamera(55, width / height, 0.1, 100)
  camera.position.z = 14

  let renderer: InstanceType<typeof THREE.WebGLRenderer>
  try {
    renderer = new THREE.WebGLRenderer({
      canvas,
      alpha: true,
      antialias: true,
      powerPreference: 'low-power',
    })
  } catch {
    return
  }

  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 1.5))
  renderer.setSize(width, height, false)

  // Nuage discret de particules or et blanc cassé.
  const particleCount = width < 768 ? 55 : 105
  const positions = new Float32Array(particleCount * 3)
  const colors = new Float32Array(particleCount * 3)
  const gold = new THREE.Color('#C9A24B')
  const ivory = new THREE.Color('#F2EFEA')

  for (let i = 0; i < particleCount; i++) {
    const i3 = i * 3
    positions[i3] = (Math.random() - 0.5) * 34
    positions[i3 + 1] = (Math.random() - 0.5) * 26
    positions[i3 + 2] = (Math.random() - 0.5) * 18

    const mixed = i % 3 === 0 ? gold : ivory
    colors[i3] = mixed.r
    colors[i3 + 1] = mixed.g
    colors[i3 + 2] = mixed.b
  }

  const particleGeometry = new THREE.BufferGeometry()
  particleGeometry.setAttribute('position', new THREE.BufferAttribute(positions, 3))
  particleGeometry.setAttribute('color', new THREE.BufferAttribute(colors, 3))

  const particleMaterial = new THREE.PointsMaterial({
    size: 0.06,
    vertexColors: true,
    transparent: true,
    opacity: 0.14,
    depthWrite: false,
  })

  const particles = new THREE.Points(particleGeometry, particleMaterial)
  scene.add(particles)

  // Forme filaire sobre inspirée du graphisme géométrique.
  const wireGeometry = new THREE.IcosahedronGeometry(6.2, 1)
  const wireMaterial = new THREE.MeshBasicMaterial({
    color: '#C9A24B',
    wireframe: true,
    transparent: true,
    opacity: 0.02,
    depthWrite: false,
  })
  const wireMesh = new THREE.Mesh(wireGeometry, wireMaterial)
  wireMesh.position.set(width < 768 ? 0 : 4.2, -0.8, -3)
  scene.add(wireMesh)

  // Animations continues orchestrées par GSAP.
  const floatTween = gsap.to(wireMesh.position, {
    y: 0.55,
    duration: 14,
    repeat: -1,
    yoyo: true,
    ease: 'sine.inOut',
  })

  const rotateTween = gsap.to(wireMesh.rotation, {
    y: Math.PI * 2,
    x: Math.PI * 0.35,
    duration: 110,
    repeat: -1,
    ease: 'none',
  })

  const scrollTween = gsap.to(particles.rotation, {
    y: 0.35,
    x: 0.12,
    ease: 'none',
    scrollTrigger: {
      trigger: document.documentElement,
      start: 'top top',
      end: 'bottom bottom',
      scrub: 1.2,
    },
  })

  const pointer = { x: 0, y: 0 }
  const onPointerMove = (event: PointerEvent) => {
    pointer.x = (event.clientX / window.innerWidth - 0.5) * 0.8
    pointer.y = (event.clientY / window.innerHeight - 0.5) * 0.5
    gsap.to(camera.position, {
      x: pointer.x,
      y: -pointer.y,
      duration: 1.6,
      ease: 'power2.out',
      overwrite: 'auto',
    })
  }

  const onResize = () => {
    const w = window.innerWidth
    const h = window.innerHeight
    camera.aspect = w / h
    camera.updateProjectionMatrix()
    renderer.setSize(w, h, false)
    wireMesh.position.x = w < 768 ? 0 : 4.2
  }

  window.addEventListener('pointermove', onPointerMove, { passive: true })
  window.addEventListener('resize', onResize, { passive: true })

  let frameId = 0
  const renderLoop = () => {
    frameId = requestAnimationFrame(renderLoop)
    particles.rotation.z += 0.00018
    renderer.render(scene, camera)
  }
  renderLoop()

  cleanup = () => {
    cancelAnimationFrame(frameId)
    window.removeEventListener('pointermove', onPointerMove)
    window.removeEventListener('resize', onResize)
    floatTween.kill()
    rotateTween.kill()
    scrollTween.scrollTrigger?.kill()
    scrollTween.kill()
    particleGeometry.dispose()
    particleMaterial.dispose()
    wireGeometry.dispose()
    wireMaterial.dispose()
    renderer.dispose()
  }
})

onBeforeUnmount(() => {
  cleanup?.()
  cleanup = null
})
</script>

<template>
  <div
    class="pointer-events-none fixed inset-0 z-0 overflow-hidden"
    aria-hidden="true"
  >
    <canvas ref="canvasRef" class="block h-full w-full" />
  </div>
</template>
