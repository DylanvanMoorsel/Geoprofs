import { describe, expect, it } from 'vitest'
import { mount } from '@vue/test-utils'
import Beoordelen from '../../src/Beoordelen.vue'
import { globalOptions } from './helpers.js'

function renderBeoordelen() {
    return mount(Beoordelen, { global: globalOptions })
}

function rows(wrapper) {
    return wrapper.findAll('tbody tr')
}

describe('Aanvragen Beoordelen', () => {
    it('10.6 keurt alleen de aangeklikte aanvraag goed', async () => {
        const wrapper = renderBeoordelen()
        const firstRow = rows(wrapper)[0]
        const approve = firstRow.findAll('button').find(button => button.text() === 'Goedkeuren')

        expect(rows(wrapper)).toHaveLength(3)
        await approve.trigger('click')

        expect(rows(wrapper)).toHaveLength(2)
        expect(wrapper.text()).not.toContain('Pim van der Vlist')
        expect(wrapper.text()).toContain('Lieke de Boer')
        expect(wrapper.text()).toContain('Bram Verbruggen')
    })

    it('10.7 keurt alleen de twee geselecteerde aanvragen goed', async () => {
        const wrapper = renderBeoordelen()
        const bulk = wrapper.findAll('button').find(button => button.text().includes('Geselecteerde goedkeuren'))

        expect(bulk.text()).toContain('(2)')
        await bulk.trigger('click')

        expect(rows(wrapper)).toHaveLength(1)
        expect(rows(wrapper)[0].text()).toContain('Bram Verbruggen')
        expect(wrapper.text()).toContain('1 openstaand')
    })

    it('10.8 toont bij het filter Vakantie alleen vakantieaanvragen', async () => {
        const wrapper = renderBeoordelen()
        await wrapper.get('select').setValue('Vakantie')

        expect(rows(wrapper)).toHaveLength(1)
        expect(rows(wrapper)[0].text()).toContain('Pim van der Vlist')
        expect(rows(wrapper)[0].text()).toContain('Vakantie')
        expect(wrapper.text()).not.toContain('Bram Verbruggen')
    })
})
