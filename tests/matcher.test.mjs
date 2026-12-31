import test from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { matchStack } from '../docs/matcher.js'

const catalog = JSON.parse(readFileSync(new URL('../docs/data/en.json', import.meta.url)))
const examples = [
  [['S03.01', 'S07.01', 'S04.02'],
    'Sales are down, our website is outdated, and the team can’t cope',
    'Продажи падают, сайт устарел, а команда не справляется',
    'Վաճառքը նվազել է, մեր կայքը հնացել է, իսկ թիմը չի հասցնում'],
  [['S03.08', 'S08.06'],
    'We want to enter the Russian market and find investors',
    'Хотим выйти на российский рынок и найти инвесторов',
    'Ուզում ենք մտնել ռուսական շուկա և ներդրողներ գտնել'],
  [['S05.07', 'S02.01', 'S05.03'],
    'I have a startup idea and need an MVP and a brand',
    'Есть идея стартапа, нужны MVP и бренд',
    'Ստարտափի գաղափար ունեմ, պետք են MVP և բրենդ'],
  [['S06.03', 'S06.07', 'S06.06', 'S06.08'],
    'We’re preparing an expo: exhibition stand, video and guest registration',
    'Готовимся к выставке, нужны стенд, видео и регистрация гостей',
    'Պատրաստվում ենք ցուցահանդեսի, պետք են տաղավար, տեսանյութ և հյուրերի գրանցում']
]

test('example stacks agree in all three languages', () => {
  for (const [ids, ...prompts] of examples) {
    for (const text of prompts) assert.deepEqual(matchStack(text, catalog), ids, text)
  }
})

test('all eight technology problems produce focused recommendations', () => {
  const problems = [
    'Everyone has a different idea of what to build.',
    'Our website and app are old and slow.',
    'Our team answers the same questions all day.',
    'People copy data between tools by hand.',
    'Our CRM or ERP doesn’t fit how we work.',
    'We can’t see our own numbers.',
    'Customers find our product confusing.',
    'We worry about downtime and security.'
  ]
  problems.forEach((text, i) => assert.deepEqual(matchStack(text, catalog), ['S04.0' + (i + 1)], text))
})

test('service, group and capability labels route back to their service', () => {
  for (const { services } of catalog) {
    for (const service of services) {
      const labels = [service.id, service.groupId, service.name, service.group, ...(service.capabilities || [])]
      for (const text of labels.filter(Boolean)) {
        assert.ok(matchStack(text, catalog).includes(service.id), text)
      }
    }
  }
})

test('support service-only catalogs and shared labels in translation', () => {
  const minimal = catalog.map(({ services }) => ({ services: services.map(({ id }) => ({ id })) }))
  for (const [ids, ...prompts] of examples) {
    for (const text of prompts) assert.deepEqual(matchStack(text, minimal), ids, text)
  }
  const shared = 'Շահութաբերության վերլուծություն'
  const ids = ['S08.03', 'S08.05']
  const services = ids.map(id => ({ id, capabilities: [shared] }))
  assert.deepEqual(matchStack(shared, [{ services }]), ids)
})

test('ignore unknown queries, incidental word fragments and unavailable services', () => {
  for (const text of ['', '!?', 'hello', 'привет', 'բարև', 'qwerty', 'rainy happy day', 'a train to Paris']) {
    assert.deepEqual(matchStack(text, catalog), [], text)
  }
  assert.deepEqual(matchStack('CMS website and CRM', [catalog[0]]), [])
  assert.deepEqual(matchStack('We need brand identity', catalog), ['S02.02'])
  assert.deepEqual(matchStack('CRM, CRM and a website', catalog), ['S04.05', 'S04.02'])
  const ids = matchStack('website MVP AI CRM brand investment readiness market research', catalog)
  assert.equal(ids.length, 5)
  assert.equal(new Set(ids).size, 5)
})
