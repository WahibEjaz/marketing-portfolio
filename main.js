// 1. The post, drawn as 605 squares. Pressing a number lights up as many squares as it is thousands.

const box = document.querySelector('[data-squares]')
const buttons = [...document.querySelectorAll('[data-figures] button')]
const TOTAL = 605
const calm = matchMedia('(prefers-reduced-motion: reduce)')
const small = matchMedia('(max-width: 760px)')
const SVG = 'http://www.w3.org/2000/svg'
let squares = []
let part // lights up a piece of a square, for numbers such as 8.5
let lit = 0

function draw() {
  const across = small.matches ? 22 : 55 // 55 x 11 = 605
  const svg = document.createElementNS(SVG, 'svg')
  const square = (i, width = 8) => {
    const rect = document.createElementNS(SVG, 'rect')
    for (const [name, value] of Object.entries({ x: (i % across) * 10 + 1, y: Math.floor(i / across) * 10 + 1, width, height: 8, rx: 1.6 })) rect.setAttribute(name, value)
    return rect
  }
  svg.setAttribute('viewBox', `0 0 ${across * 10} ${Math.ceil(TOTAL / across) * 10}`)
  squares = Array.from({ length: TOTAL }, (_, i) => square(i))
  part = square(0, 0)
  part.classList.add('on')
  svg.append(...squares, part)
  part.place = i => { part.setAttribute('x', (i % across) * 10 + 1); part.setAttribute('y', Math.floor(i / across) * 10 + 1) }
  box.replaceChildren(svg)
}

function light(count) {
  const whole = Math.floor(count)
  squares.forEach((rect, i) => {
    const order = count > lit ? i - lit : lit - i
    rect.style.setProperty('--late', calm.matches ? '0s' : `${Math.max(0, order) / TOTAL * 1.1}s`)
    rect.classList.toggle('on', i < whole)
  })
  part.place(whole)
  part.setAttribute('width', (count - whole) * 8)
  lit = whole
}

function choose(button) {
  buttons.forEach(other => other.setAttribute('aria-pressed', other === button))
  light(Number(button.dataset.count))
}
buttons.forEach(button => button.addEventListener('click', () => choose(button)))

draw()
small.addEventListener('change', () => { draw(); lit = 0; light(Number(buttons.find(button => button.getAttribute('aria-pressed') === 'true').dataset.count)) })
new IntersectionObserver(([entry], observer) => { if (entry.isIntersecting) { observer.disconnect(); choose(buttons[0]) } }, { threshold: .35 }).observe(box)

// 2. The cards move a little with the pointer, the near ones more than the far ones.

const shout = document.querySelector('[data-shout]')
if (matchMedia('(hover: hover)').matches && !calm.matches) {
  document.querySelector('.hero').addEventListener('pointermove', event => {
    shout.style.setProperty('--x', (.5 - event.clientX / innerWidth).toFixed(3))
    shout.style.setProperty('--y', (.5 - event.clientY / innerHeight).toFixed(3))
  })
}
