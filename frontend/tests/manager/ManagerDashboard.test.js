import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { mount, flushPromises } from '@vue/test-utils'
import { createRouter, createMemoryHistory } from 'vue-router'
import ManagerDashboard from '../../src/ManagerDashboard.vue'
import { globalOptions, managerData, response } from './helpers.js'

function renderDashboard() {
    const router = createRouter({
        history: createMemoryHistory(),
        routes: [{ path: '/:pathMatch(.*)*', component: { template: '<div />' } }]
    })

    return mount(ManagerDashboard, {
        global: {
            ...globalOptions,
            plugins: [router]
        }
    })
}

beforeEach(() => {
    localStorage.clear()
    localStorage.setItem('token', 'frontend-test-token')
    vi.stubGlobal('fetch', vi.fn(async url => {
        if (String(url).endsWith('/user')) {
            return response({ first_name: 'Jan', last_name: 'de Sloper', role: 'manager' })
        }

        return response(managerData())
    }))
})

afterEach(() => {
    vi.unstubAllGlobals()
    localStorage.clear()
})

describe('Manager Dashboard', () => {
    it('10.1 toont de aantallen en medewerkers uit een nagebootst antwoord', async () => {
        const wrapper = renderDashboard()
        await flushPromises()

        expect(wrapper.text()).toContain('Openstaande Aanvragen')
        expect(wrapper.text()).toContain('4')
        expect(wrapper.text()).toContain('88%')
        expect(wrapper.text()).toContain('15 van de')
        expect(wrapper.text()).toContain('17 werknemers aanwezig')
        expect(wrapper.text()).toContain('Pim van der Vlist')
        expect(wrapper.text()).toContain('Sanne Klaassen')
    })

    it('10.2 toont 0% als de afdeling geen medewerkers heeft', async () => {
        fetch.mockImplementation(async url => {
            if (String(url).endsWith('/user')) return response({ first_name: 'Jan' })
            return response(managerData({ today: { present: 0, total: 0 } }))
        })

        const wrapper = renderDashboard()
        await flushPromises()

        expect(wrapper.text()).toContain('0%')
        expect(wrapper.text()).toContain('0 van de')
        expect(wrapper.text()).toContain('0 werknemers aanwezig')
    })

    it('10.3 kleurt de bezetting rood onder de minimumgrens', async () => {
        fetch.mockImplementation(async url => {
            if (String(url).endsWith('/user')) return response({ first_name: 'Jan' })
            return response(managerData({ tomorrow: { percentage: 70 }, minimum_coverage: 75 }))
        })

        const wrapper = renderDashboard()
        await flushPromises()

        const percentage = wrapper.findAll('span').find(node => node.text().trim() === '70%')
        expect(percentage).toBeDefined()
        expect(percentage.classes()).toContain('text-red-600')
        expect(wrapper.text()).toContain('Onder de minimumgrens')
    })

    it('10.4 verwijdert een verlopen token en laat een melding zien', async () => {
        fetch.mockImplementation(async url => {
            if (String(url).endsWith('/user')) return response({ first_name: 'Jan' })
            return response({}, 401)
        })

        const wrapper = renderDashboard()
        await flushPromises()

        expect(localStorage.getItem('token')).toBeNull()
        expect(wrapper.text()).toContain('Je sessie is verlopen')
    })

    it('10.5 verstuurt een goedkeuring en ververst daarna de lijst', async () => {
        let dashboardCalls = 0
        fetch.mockImplementation(async (url, options) => {
            if (String(url).endsWith('/user')) return response({ first_name: 'Jan' })
            if (String(url).includes('/manager/absences/11/approve')) {
                expect(options.method).toBe('POST')
                expect(options.headers.Authorization).toBe('Bearer frontend-test-token')
                return response({ message: 'Goedgekeurd' })
            }
            dashboardCalls += 1
            return response(dashboardCalls === 1
                ? managerData()
                : managerData({ pending_requests: 3, priority_requests: [] }))
        })

        const wrapper = renderDashboard()
        await flushPromises()
        const approveButton = wrapper.findAll('button').find(button => button.text().includes('Keur goed'))
        expect(approveButton).toBeDefined()

        await approveButton.trigger('click')
        await flushPromises()

        expect(fetch).toHaveBeenCalledWith(
            expect.stringContaining('/manager/absences/11/approve'),
            expect.objectContaining({ method: 'POST' })
        )
        expect(dashboardCalls).toBe(2)
        expect(wrapper.text()).not.toContain('Pim van der Vlist')
        expect(wrapper.text()).toContain('3')
    })
})
