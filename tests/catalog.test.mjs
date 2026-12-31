import { test } from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync, existsSync } from 'node:fs'
import { copy } from '../docs/text.js'
import { matchStack, serviceFilter } from '../docs/matcher.js'

const read = name => JSON.parse(readFileSync(new URL('../docs/data/'+name+'.json', import.meta.url)))
const details = read('descriptions')
const en = read('en')
const codes = d => d.flatMap(domain => domain.services.map(s => s.id))
const ids = codes(en)
test('64 stable services and eight layer renders', () => {
  assert.equal(en.length, 8)
  assert.equal(new Set(ids).size, 64)
  assert.deepEqual(Object.keys(details), ids)
  en.forEach(({id, services}, i) => {
    assert.equal(id, '0'+(i+1))
    assert.equal(services.length, 8)
    assert.ok(existsSync(new URL('../docs/images/stack-'+(i+1)+'.webp', import.meta.url)))
    services.forEach((s,j) => assert.equal(s.id,'S'+id+'.0'+(j+1)))
  })
})
for (const lang of ['en', 'ru', 'hy']) {
  test(lang+' copy, details, exact routes and matching examples', () => {
    const catalog = read(lang)
    assert.deepEqual(codes(catalog), ids)
    assert.deepEqual(Object.keys(copy[lang]).sort(),Object.keys(copy.en).sort())
    for (const s of catalog.flatMap(d => d.services)) {
      assert.ok(s.name && details[s.id][lang])
      assert.deepEqual(matchStack(s.name,catalog),[s.id])
    }
    copy[lang].samples.forEach((q,i) => assert.deepEqual(matchStack(q,catalog), matchStack(copy.en.samples[i],en)))
  })
}

test('each exact code selects a single service in the browser directory', () => {
  for (const id of ids) {
    const filter = serviceFilter(id.toLowerCase())
    const matches = en.flatMap(d => d.services.filter(s => filter(d, s, details[s.id].en)))
    assert.deepEqual(matches.map(s => s.id),[id])
  }
  assert.equal(serviceFilter(' '),null)
  assert.ok(serviceFilter('business strategy')(en[0], en[0].services[0], ''))
})
