import { Application, Graphics } from 'pixi.js'
import gsap from 'gsap'

async function init() {
  const app = new Application()

  await app.init({
    resizeTo: window,
    backgroundColor: 0x1a1a2e,
  })

  document.querySelector('#app').appendChild(app.canvas)

  // Create a rectangle
  const rectangle = new Graphics()
  rectangle.rect(-50, -50, 100, 100)
  rectangle.fill(0x646cff)

  // Center it on screen
  rectangle.x = app.screen.width / 2
  rectangle.y = app.screen.height / 2

  app.stage.addChild(rectangle)

  // Animate rotation with GSAP
  gsap.to(rectangle, {
    rotation: Math.PI * 2,
    duration: 2,
    ease: 'none',
    repeat: -1,
  })

  // Handle window resize
  window.addEventListener('resize', () => {
    rectangle.x = app.screen.width / 2
    rectangle.y = app.screen.height / 2
  })
}

init()
