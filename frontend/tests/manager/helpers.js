export const CardStub = {
    name: 'Card',
    template: '<section><slot name="title"/><slot name="content"/></section>'
}

export const ButtonStub = {
    name: 'Button',
    props: ['label', 'disabled'],
    emits: ['click'],
    template: '<button type="button" :disabled="disabled" @click="$emit(\'click\')">{{ label }}</button>'
}

export const globalOptions = {
    stubs: {
        Sidebar: true,
        ManagerSidebar: true,
        Card: CardStub,
        Button: ButtonStub,
        RouterLink: { template: '<a><slot/></a>' }
    }
}

export function response(data, status = 200) {
    return {
        status,
        ok: status >= 200 && status < 300,
        json: async () => data
    }
}

export function managerData(overrides = {}) {
    return {
        pending_requests: 4,
        today: { present: 15, total: 17 },
        tomorrow: { percentage: 80 },
        minimum_coverage: 75,
        priority_requests: [
            {
                id: 11,
                employee: { name: 'Pim van der Vlist' },
                type: 'vakantie',
                workdays: 5
            },
            {
                id: 12,
                employee: { name: 'Lieke de Boer' },
                type: 'overig',
                workdays: 1
            }
        ],
        absent_today: [
            {
                id: 21,
                name: 'Sanne Klaassen',
                type: 'ziekte',
                start_date: '2026-12-16',
                end_date: '2026-12-16'
            }
        ],
        ...overrides
    }
}
