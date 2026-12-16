import { describe, expect, it } from 'vitest'
import { mount } from '@vue/test-utils'
import Afdelingsbezetting from '../../src/Afdelingsbezetting.vue'
import { globalOptions } from './helpers.js'

function renderBezetting() {
    return mount(Afdelingsbezetting, { global: globalOptions })
}

describe('Afdelingsbezetting', () => {
    it('10.9 toont de bezetting en markeert een waarde onder 75% rood', () => {
        const wrapper = renderBezetting()

        expect(wrapper.text()).toContain('Afdelingsbezetting')
        expect(wrapper.text()).toContain('75%')
        expect(wrapper.text()).toContain('70% aanwezig')

        const count = wrapper.findAll('span').find(node => node.text().trim() === '12')
        expect(count).toBeDefined()
        expect(count.classes().some(name => ['text-[#C62828]', 'text-red-600'].includes(name))).toBe(true)
    })

    it('10.10 laat bij volgende week andere gegevens zien', async () => {
        const wrapper = renderBezetting()
        const before = wrapper.text()
        const next = wrapper.get('button[aria-label="Volgende week"]')

        expect(next.attributes('disabled')).toBeUndefined()
        await next.trigger('click')

        expect(wrapper.text()).toContain('Week')
        expect(wrapper.text()).not.toBe(before)
    })
})
