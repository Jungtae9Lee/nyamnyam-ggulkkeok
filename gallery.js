const TIERS = [
  ['L', '전설', 3], ['E', '영웅', 5], ['R', '희귀', 22], ['C', '일반', 70],
]
const no = n => '#' + String(n).padStart(3, '0')
const src = n => `assets/cards/${String(n).padStart(3, '0')}.webp`
// "못 모은 카드" 예시: 고정된 28장만 모은 것으로 보여 준다
const owned = new Set([1, 3, 7, 9, 12, 15, 18, 21, 22, 24, 25, 27, 30, 33, 38, 47, 50, 55, 61, 67, 70, 72, 76, 81, 85, 90, 94, 99])
const root = document.querySelector('#tiers')
const big = document.querySelector('#big')
let list = []
let at = 0

for (const [g, label, pct] of TIERS) {
  const cards = CARDS.filter(c => c[2] === g)
  const sec = document.createElement('section')
  sec.className = 'tier'
  sec.dataset.g = g
  sec.innerHTML = `<h2><span class="badge ${g}">${label}</span> ${cards.length}장 <small>나올 확률 ${pct}%</small></h2><ul class="grid"></ul>`
  const ul = sec.querySelector('ul')
  for (const [n, name] of cards) {
    const li = document.createElement('li')
    li.className = `card ${g}`
    li.dataset.n = n
    li.innerHTML = `<button aria-label="${label} ${no(n)} ${name} 크게 보기"><img src="${src(n)}" width="320" height="320" loading="lazy" alt=""><span class="no">${no(n)}</span><b>${name}</b><i aria-hidden="true">? ? ?</i></button>`
    ul.append(li)
  }
  root.append(sec)
}

const peek = document.querySelector('#peek')
const isMissing = n => peek.checked && !owned.has(n)
peek.onchange = () => {
  document.querySelectorAll('.grid .card').forEach(li => li.classList.toggle('missing', isMissing(+li.dataset.n)))
  document.body.classList.toggle('peeking', peek.checked)
}

const filters = document.querySelectorAll('.filters button')
filters.forEach(b => b.onclick = () => {
  filters.forEach(x => x.setAttribute('aria-pressed', x === b))
  document.querySelectorAll('.tier').forEach(s => s.hidden = !!b.dataset.g && s.dataset.g !== b.dataset.g)
})

function show(i) {
  at = (i + list.length) % list.length
  const [n, name, g] = list[at]
  const label = TIERS.find(t => t[0] === g)[1]
  const card = big.querySelector('.big-card')
  card.className = `big-card card ${g}` + (isMissing(n) ? ' missing' : '')
  big.querySelector('.big-no').textContent = no(n)
  const badge = big.querySelector('.badge')
  badge.className = `badge ${g}`
  badge.textContent = label
  const img = big.querySelector('img')
  img.src = src(n)
  img.alt = isMissing(n) ? `${label} 카드 ${no(n)}, 아직 못 모았어요` : `${label} 카드 ${no(n)} ${name}`
  big.querySelector('.big-name').textContent = name
  big.querySelector('.big-count').textContent = `${at + 1} / ${list.length}`
}

root.addEventListener('click', e => {
  const li = e.target.closest('.card')
  if (!li) return
  list = [...document.querySelectorAll('.tier:not([hidden]) .card')].map(x => CARDS[x.dataset.n - 1])
  show(list.findIndex(c => c[0] === +li.dataset.n))
  big.showModal()
})
big.querySelector('.prev').onclick = () => show(at - 1)
big.querySelector('.next').onclick = () => show(at + 1)
big.querySelector('.close').onclick = () => big.close()
big.onclick = e => { if (e.target === big) big.close() }
big.addEventListener('keydown', e => {
  if (e.key === 'ArrowLeft') show(at - 1)
  if (e.key === 'ArrowRight') show(at + 1)
})
let x0 = null
big.addEventListener('touchstart', e => { x0 = e.touches[0].clientX }, { passive: true })
big.addEventListener('touchend', e => {
  if (x0 === null) return
  const dx = e.changedTouches[0].clientX - x0
  x0 = null
  if (Math.abs(dx) > 40) show(at + (dx < 0 ? 1 : -1))
})
