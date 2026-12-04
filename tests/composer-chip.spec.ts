import assert from 'node:assert/strict'
import { describe, it } from 'node:test'
import {
  buildExpertChip,
  expertClipboardText,
  expertModelSerializeText,
  EXPERT_CHIP_SOURCE,
} from '../src/client/composer-chip.ts'
import { expertKeyOf } from '../src/summon.ts'

describe('composer-chip', () => {
  it('clipboard text is @expert:[Name][id] + NBSP without summon directives', () => {
    assert.equal(expertClipboardText('泼妇', 'po-fu'), `@expert:[泼妇][po-fu]\u00A0`)
    assert.equal(expertClipboardText('@@代码审阅', 'dai-ma-shen-yue'), `@expert:[代码审阅][dai-ma-shen-yue]\u00A0`)
    assert.equal(expertClipboardText('expert:[技术写作][ji-shu-xie-zuo]'), `@expert:[技术写作][ji-shu-xie-zuo]\u00A0`)
    assert.ok(!expertClipboardText('泼妇', 'po-fu').includes('summon_skill_expert'))
  })

  it('id bracket is optional', () => {
    assert.equal(expertClipboardText('泼妇'), `@expert:[泼妇]\u00A0`)
    assert.equal(expertClipboardText('泼妇', '  '), `@expert:[泼妇]\u00A0`)
  })

  it('model serialize matches clipboard @expert:[Name][id] + NBSP', () => {
    const expert = { id: 'custom-po-fu', name: '泼妇' }
    assert.equal(expertModelSerializeText(expert), expertClipboardText(expert.name, expert.id))
    assert.equal(expertModelSerializeText(expert), `@expert:[泼妇][custom-po-fu]\u00A0`)
    assert.ok(!expertModelSerializeText(expert).includes('summon_skill_expert'))
  })

  it('buildExpertChip uses UI clipboard text and stable source', () => {
    const chip = buildExpertChip({ id: 'ji-shu-xie-zuo', name: '技术写作' })
    assert.equal(chip.source, EXPERT_CHIP_SOURCE)
    assert.equal(chip.ref, 'ji-shu-xie-zuo')
    assert.equal(chip.label, '技术写作')
    assert.equal(chip.clipboardText, `@expert:[技术写作][ji-shu-xie-zuo]\u00A0`)
    assert.equal(chip.appearance, 'session')
  })
})

describe('expertKeyOf', () => {
  it('prefers the bracketed id and falls back to the display name', () => {
    assert.equal(expertKeyOf('@expert:[泼妇][po-fu]'), 'po-fu')
    assert.equal(expertKeyOf('expert:[泼妇][po-fu]'), 'po-fu')
    assert.equal(expertKeyOf('[泼妇][po-fu]'), 'po-fu')
    assert.equal(expertKeyOf('@expert:[泼妇]'), '泼妇')
    assert.equal(expertKeyOf('expert:技术写作'), '技术写作')
    assert.equal(expertKeyOf('  po-fu  '), 'po-fu')
    assert.equal(expertKeyOf(''), '')
  })
})
