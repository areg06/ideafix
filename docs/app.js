import { copy } from './text.js'
import { matchStack } from './matcher.js'

const $ = selector => document.querySelector(selector)
const all = selector => [...document.querySelectorAll(selector)]
const el = (tag, text, className) => {
  const node = document.createElement(tag)
  if (text) node.textContent = text
  if (className) node.className = className
  return node
}
const query = $('#query')
const dialog = $('#planner')
const problem = $('#problem')
const result = $('#result')
const language = $('#language')
const pref = new URLSearchParams(location.search).get('lang')
let lang = Object.hasOwn(copy, pref) ? pref : 'en'
let current = 3
let plan = []
let data, descriptions
const t = key => copy[lang][key]
const domains = () => data[lang]
const serviceById = id => domains().flatMap(d => d.services).find(s => s.id === id)
const description = id => descriptions[id][lang]

function showDomain(index) {
  current = (index + domains().length) % domains().length
  const d = domains()[current]
  $('#model').src = './images/stack-' + (current + 1) + '.webp'
  $('#current').href = '#domain-' + d.id
  $('#current small').textContent = d.id + ' / 08'
  $('#current span').textContent = d.name
  $('#model').alt = d.name + ' (' + d.id + '/08)'
}

function serviceBlock(service) {
  const section = el('details', null, 'service')
  section.id = service.id
  const summary = el('summary')
  summary.append(el('small', service.id), el('span', service.name), el('i', null, 'plus'))
  const body = el('div', null, 'detail')
  body.append(el('p', description(service.id)))
  if (service.capabilities) {
    const list = el('ul')
    for (const cap of service.capabilities) list.append(el('li', cap))
    body.append(el('h4', t('caps')), list)
  }
  const button = el('button', t('use'), 'text-link')
  button.addEventListener('click', () => openPlanner(service))
  body.append(button)
  section.append(summary, body)
  return section
}

function directory() {
  const catalog = $('#catalog')
  catalog.replaceChildren()
  for (const domain of domains()) {
    const group = el('details', null, 'domain')
    group.id = 'domain-' + domain.id
    const summary = el('summary')
    summary.append(el('small', domain.id), el('span', domain.name), el('span', domain.tagline, 'topic'), el('i', null, 'plus'))
    group.append(summary, ...domain.services.map(serviceBlock))
    group.addEventListener('toggle', () => {
      if (group.open && !query.value) showDomain(Number(domain.id) - 1)
    })
    catalog.append(group)
  }
}
const normalize = s => s.toLowerCase().replace(/[^\p{L}\p{N}]+/gu, ' ').trim()
let beforeSearch = null
function filter() {
  const terms = normalize(query.value).split(' ').filter(Boolean)
  let total = 0
  if (terms.length && !beforeSearch) beforeSearch = new Set(all('.domain[open]').map(n => n.id))
  for (const d of domains()) {
    const group = document.getElementById('domain-' + d.id)
    let count = 0
    for (const s of d.services) {
      const labels = [d.name, d.tagline, d.serviceDomain, s.name, s.id, description(s.id), ...(s.capabilities || [])]
      const content = normalize(labels.join(' '))
      const hit = terms.every(word => content.includes(word))
      document.getElementById(s.id).hidden = !hit
      if (hit) count++
    }
    group.hidden = count === 0
    group.open = terms.length ? count > 0 : !!beforeSearch?.has(group.id)
    total += count
  }
  if (!terms.length) beforeSearch = null
  $('#matches').textContent = terms.length ? total + ' / 64' : ''
  $('#no-match').hidden = !!total
}
function clearFilter() {
  if (!query.value && !beforeSearch) return
  query.value = ''
  filter()
}
function reveal(id, focus = true) {
  if (!id) return
  const item = document.getElementById(id)
  if (!item?.matches('.service, .domain')) return
  clearFilter()
  const group = item.closest('.domain')
  group.open = true
  item.open = true
  showDomain(Number(group.id.slice(-2)) - 1)
  if (focus) item.querySelector('summary').focus({ preventScroll: true })
  item.scrollIntoView({ block:'start' })
}
function follow(id) {
  if (location.hash !== '#' + id) history.pushState(null, '', '#' + id)
  reveal(id)
}

function setMenu(active) {
  $('#links').classList.toggle('open', active)
  $('#toggle').setAttribute('aria-expanded', String(active))
  $('#toggle use').setAttribute('href', active ? '#close' : '#menu')
  if (active) $('#links a').focus({preventScroll:true})
}
function localize() {
  document.documentElement.lang = lang
  document.title = t('title')
  language.value = lang
  $('#lang-text').textContent = lang.toUpperCase()
  for (const node of all('[data-t]')) node.textContent = t(node.dataset.t)
  for (const [selector,key] of [['#prev','prev'],['#next','next'],['#toggle','menu'],['#language','language'],['[data-close]','close'],['#query','search']])
    $(selector).setAttribute('aria-label',t(key))
  query.placeholder = t('search')
  problem.placeholder = t('placeholder')
  const hero = t('hero')
  $('#title').replaceChildren(el('span', hero[0]), ' ', el('span', hero[1]), ' ', el('em',hero[2]))
  $('#steps').replaceChildren(...t('steps').map(([title,desc],i) => {
    const li = el('li')
    li.append(el('small','0'+(i+1)),el('h3',title),el('p',desc))
    return li
  }))
  $('#story').replaceChildren(...t('story').map(p => el('p', p)))
  $('#samples').replaceChildren(...t('samples').map(prompt => {
    const button = el('button', prompt)
    button.addEventListener('click', () => {
      problem.value = prompt
      problem.focus()
      clearPlan()
    })
    return button
  }))
  showDomain(current)
  const opened = all('#catalog details[open]').map(node => node.id)
  directory()
  opened.forEach(id => { document.getElementById(id).open = true })
  if (query.value) filter()
  if (!result.hidden) renderPlan()
}
function clearPlan() {
  result.hidden = true
  $('#sample-wrap').hidden = false
  plan = []
}
function openPlanner(service) {
  setMenu(false)
  dialog.showModal()
  dialog.scrollTop = 0
  if (service) {
    problem.value = service.name
    plan = [service.id]
    renderPlan()
  } else problem.focus()
}
function renderPlan() {
  const valid = plan.length > 0
  result.hidden = false
  $('#sample-wrap').hidden = valid
  $('#save').hidden = !valid
  $('#result h3').textContent = valid ? t('plan') : t(problem.value.trim() ? 'unknown' : 'empty')
  $('#result ol').replaceChildren(...plan.map(id => {
    const row = el('li')
    const link = el('a', serviceById(id).name)
    link.href = '#' + id
    link.addEventListener('click', e => {
      e.preventDefault()
      dialog.close()
      follow(id)
    })
    row.append(link, el('p',description(id)))
    return row
  }))
  result.focus({preventScroll:true})
  result.scrollIntoView({block:'start'})
}
function savePlan() {
  const lines = ['Ideafix / @ida', t('project'), problem.value, t('plan')]
  plan.forEach((id, i) => lines.push((i+1)+'. '+serviceById(id).name+' ('+id+')\n'+description(id)))
  const url = URL.createObjectURL(new Blob([lines.join('\n\n')], {type:'text/plain;charset=utf-8'}))
  const link = el('a')
  link.href = url
  link.download = 'Ideafix-'+lang+'.txt'
  link.click()
  setTimeout(() => URL.revokeObjectURL(url),1000)
}
function init() {
  localize()
  reveal(location.hash.slice(1),false)
  window.addEventListener('hashchange', () => reveal(location.hash.slice(1)))
  $('#toggle').onclick = () => setMenu(!$('#links').classList.contains('open'))
  document.addEventListener('click', e => { if (!e.target.closest('#toggle')) setMenu(false) })
  document.addEventListener('keydown', e => {
    if (e.key === 'Escape' && $('#links').classList.contains('open')) {
      setMenu(false)
      $('#toggle').focus()
    }
  })
  language.onchange = () => {
    clearFilter()
    lang = language.value
    const url = new URL(location.href)
    if (lang === 'en') url.searchParams.delete('lang')
    else url.searchParams.set('lang',lang)
    history.replaceState(null,'',url)
    localize()
  }
  $('#links').addEventListener('focusout', e => {
    if (e.relatedTarget && !e.relatedTarget.closest('#links, #toggle')) setMenu(false)
  })
  $('#prev').onclick = () => showDomain(current - 1)
  $('#next').onclick = () => showDomain(current + 1)
  $('#current').onclick = e => {
    e.preventDefault()
    follow('domain-' + domains()[current].id)
  }
  query.oninput = filter
  $('#reset').onclick = () => { clearFilter(); query.focus() }
  for (const btn of all('[data-ida]')) btn.onclick = () => openPlanner()
  $('[data-close]').onclick = () => dialog.close()
  dialog.onclick = e => { if(e.target === dialog) dialog.close() }
  $('#brief').onsubmit = e => {
    e.preventDefault()
    plan = matchStack(problem.value, domains())
    renderPlan()
  }
  problem.oninput = clearPlan
  $('#brief').onreset = () => { clearPlan(); dialog.scrollTop = 0; problem.focus() }
  $('#save').onclick = savePlan
}
async function read(file) {
  const response = await fetch('./data/'+file+'.json')
  if (!response.ok) throw Error(file+' unavailable')
  return response.json()
}
Promise.all(['en','hy','ru','descriptions'].map(read)).then(([en,hy,ru,desc]) => {
  data = {en,hy,ru}
  descriptions = desc
  init()
}).catch(err => {
  $('#load-error').hidden = false
  console.error(err)
})
