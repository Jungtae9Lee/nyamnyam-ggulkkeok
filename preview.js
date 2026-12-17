const topics = document.querySelectorAll('.topics button')
const panels = document.querySelectorAll('.gallery')
const zoom = document.querySelector('#zoom')
topics.forEach((button, i) => button.onclick = () => {
  topics.forEach((b,j) => b.setAttribute('aria-pressed',i === j))
  panels.forEach((p,j) => p.hidden = i !== j)
})
document.querySelectorAll('article a').forEach(a => a.onclick = e => {
  if (e.ctrlKey || e.metaKey || e.shiftKey) return
  e.preventDefault()
  const img = zoom.querySelector('img')
  img.src = a.href
  img.alt = a.firstElementChild.alt
  zoom.showModal()
  zoom.scrollTop = 0
})
zoom.onclick = e => { if (e.target.tagName !== 'IMG') zoom.close() }
