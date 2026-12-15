<script setup>
import { ref, computed, watch, onMounted } from 'vue'
import Button from 'primevue/button'
import Sidebar from './components/ManagerSidebar.vue'

const API_URL = import.meta.env.VITE_API_URL ?? 'http://geoprofs.test/api'

const typeLabels = {
    vakantie: 'Vakantie',
    ziekte: 'Ziekte',
    afspraak: 'Afspraak',
    overig: 'Overig'
}

const requests = ref([])
const selectedIds = ref([])
const selectedType = ref('all')
const error = ref('')
const busy = ref(false)

function headers() {
    return {
        'Content-Type': 'application/json',
        Accept: 'application/json',
        Authorization: `Bearer ${localStorage.getItem('token')}`
    }
}

function formatDate(d) {
    return new Date(d).toLocaleDateString('nl-NL', {
        day: 'numeric',
        month: 'short',
        year: 'numeric'
    })
}

function toRequest(a) {
    const days = a.workdays
    return {
        id: a.id,
        employee: a.employee?.name ?? '',
        role: a.employee?.vacation_hours != null
            ? `Saldo: ${a.employee.vacation_hours} uur`
            : '',
        type: a.type,
        typeLabel: typeLabels[a.type] ?? a.type,
        period: a.end_date !== a.start_date
            ? `${formatDate(a.start_date)} - ${formatDate(a.end_date)}`
            : formatDate(a.start_date),
        duration: `${days} ${days === 1 ? 'werkdag' : 'werkdagen'}`,
        reason: a.reason || '-'
    }
}

async function loadRequests() {
    if (!localStorage.getItem('token')) {
        error.value = 'Je bent niet ingelogd, dus de aanvragen kunnen niet worden geladen.'
        return
    }

    try {
        const res = await fetch(`${API_URL}/manager/absences?status=aangevraagd`, {
            headers: headers()
        })
        if (res.status === 403) {
            error.value = 'Alleen managers kunnen aanvragen beoordelen.'
            return
        }
        if (!res.ok) throw new Error(`Status ${res.status}`)

        const json = await res.json()
        requests.value = json.data.map(toRequest)
        error.value = ''
    } catch (e) {
        error.value = 'Het laden van de aanvragen is mislukt.'
    }
}

onMounted(loadRequests)

const pendingRequests = computed(() => requests.value)

const filteredRequests = computed(() => {
    if (selectedType.value === 'all') {
        return requests.value
    }

    return requests.value.filter(request => request.type === selectedType.value)
})

const selectedCount = computed(() =>
    requests.value.filter(request => selectedIds.value.includes(request.id)).length
)

watch(selectedType, () => {
    selectedIds.value = []
})

async function review(id, action) {
    if (busy.value) return
    busy.value = true
    error.value = ''

    try {
        const res = await fetch(`${API_URL}/manager/absences/${id}/${action}`, {
            method: 'POST',
            headers: headers()
        })

        if (!res.ok) {
            const json = await res.json().catch(() => ({}))
            error.value = json.message || `Het beoordelen is mislukt (${res.status}).`
            return
        }

        requests.value = requests.value.filter(request => request.id !== id)
        selectedIds.value = selectedIds.value.filter(selectedId => selectedId !== id)
    } catch (e) {
        error.value = 'De server is niet bereikbaar.'
    } finally {
        busy.value = false
    }
}

function approveRequest(id) {
    return review(id, 'approve')
}

function rejectRequest(id) {
    return review(id, 'reject')
}

async function approveSelected() {
    if (busy.value || selectedCount.value === 0) return
    busy.value = true
    error.value = ''

    try {
        const res = await fetch(`${API_URL}/manager/absences/bulk`, {
            method: 'POST',
            headers: headers(),
            body: JSON.stringify({ action: 'approve', ids: selectedIds.value })
        })

        if (!res.ok) {
            error.value = `Bulk goedkeuren is mislukt (${res.status}).`
            return
        }

        const json = await res.json()
        const done = new Set(json.processed)
        requests.value = requests.value.filter(request => !done.has(request.id))
        selectedIds.value = []

        if (json.failed.length > 0) {
            error.value = `${json.failed.length} aanvraag/aanvragen niet verwerkt: ${json.failed[0].message}`
        }
    } catch (e) {
        error.value = 'De server is niet bereikbaar.'
    } finally {
        busy.value = false
    }
}
</script>

<template>
    <div class="flex h-screen overflow-hidden">
        <Sidebar />
        <main
            class="flex-1 min-w-0 h-screen overflow-hidden
                   bg-[#FAF8F5] p-8 text-[#292524]"
        >

            <div class="border-b border-[#E8E3DF] pb-4">
                <h1 class="text-2xl font-bold text-[#292524]">
                    Aanvragen Beoordelen
                </h1>

                <p class="text-sm text-[#78716C] mt-1">
                    Beoordeel openstaande verlofaanvragen van uw
                    afdelingsmedewerkers individueel of in bulk.
                </p>

                <p v-if="error" class="text-sm text-[#DC2626] mt-3">
                    {{ error }}
                </p>
            </div>

            <div
                class="flex flex-wrap items-center justify-between
                       gap-4 mt-6 mb-6"
            >
                <div class="flex flex-wrap items-center gap-3">

                    <Button
                        :label="`Geselecteerde goedkeuren (${selectedCount})`"
                        size="small"
                        :disabled="selectedCount === 0 || busy"
                        class="!bg-[#F3F0ED] !border-[#F3F0ED]
                               !text-[#17233C] !text-xs !font-semibold
                               !rounded-lg !px-4 !py-2
                               disabled:!opacity-50"
                        @click="approveSelected"
                    />

                    <div class="flex items-center gap-1">
                        <label
                            for="leaveType"
                            class="text-xs text-[#78716C]"
                        >
                            Filteren op type:
                        </label>

                        <select
                            id="leaveType"
                            v-model="selectedType"
                            class="bg-transparent text-xs text-[#78716C]
                                   cursor-pointer outline-none
                                   focus:ring-2 focus:ring-[#1976D2] rounded"
                        >
                            <option value="all">Alle verlof</option>
                            <option value="vakantie">Vakantie</option>
                            <option value="ziekte">Ziekte</option>
                            <option value="afspraak">Afspraak</option>
                            <option value="overig">Overig</option>
                        </select>
                    </div>
                </div>

                <span class="text-xs text-[#78716C]">
                    {{ pendingRequests.length }} openstaande verzoeken
                </span>
            </div>

            <div
                class="bg-white border border-[#E8E3DF]
                       rounded-xl p-5 min-h-0 overflow-hidden"
            >

                <div
                    class="overflow-x-auto overflow-y-auto min-h-0"
                    style="max-height: min(485px, calc(100dvh - 270px));"
                >

                    <table
                        class="w-full min-w-[850px] table-fixed
                               border-separate border-spacing-y-2 text-left"
                    >
                        <colgroup>
                            <col style="width: 4%" />
                            <col style="width: 17%" />
                            <col style="width: 16%" />
                            <col style="width: 11%" />
                            <col style="width: 28%" />
                            <col style="width: 24%" />
                        </colgroup>

                        <thead>
                            <tr class="text-[#78716C]">
                                <th
                                    class="sticky top-0 z-10 bg-white
                                           text-xs font-semibold px-2 py-3
                                           border-b border-[#E8E3DF]"
                                >
                                    Bulk
                                </th>

                                <th
                                    class="sticky top-0 z-10 bg-white
                                           text-xs font-semibold px-2 py-3
                                           border-b border-[#E8E3DF]"
                                >
                                    Medewerker
                                </th>

                                <th
                                    class="sticky top-0 z-10 bg-white
                                           text-xs font-semibold px-2 py-3
                                           border-b border-[#E8E3DF]"
                                >
                                    Type & Periode
                                </th>

                                <th
                                    class="sticky top-0 z-10 bg-white
                                           text-xs font-semibold px-2 py-3
                                           border-b border-[#E8E3DF]"
                                >
                                    Duur
                                </th>

                                <th
                                    class="sticky top-0 z-10 bg-white
                                           text-xs font-semibold px-2 py-3
                                           border-b border-[#E8E3DF]"
                                >
                                    Reden van Aanvraag
                                </th>

                                <th
                                    class="sticky top-0 z-10 bg-white
                                           text-xs font-semibold px-2 py-3
                                           border-b border-[#E8E3DF] text-right"
                                >
                                    Acties
                                </th>
                            </tr>
                        </thead>

                        <tbody>
                            <tr
                                v-for="request in filteredRequests"
                                :key="request.id"
                                class="h-[64px] transition-colors"
                                :class="
                                    selectedIds.includes(request.id)
                                        ? 'bg-[#FAF8F6]'
                                        : 'bg-white hover:bg-[#FAF8F6]'
                                "
                            >
                                <td class="px-2 py-3 rounded-l-lg">
                                    <input
                                        v-model="selectedIds"
                                        type="checkbox"
                                        :value="request.id"
                                        :aria-label="`Selecteer aanvraag van ${request.employee}`"
                                        class="w-4 h-4 accent-[#1976D2] cursor-pointer"
                                    />
                                </td>

                                <td class="px-2 py-3">
                                    <div class="flex flex-col gap-1">
                                        <span
                                            class="text-xs font-semibold text-[#292524]"
                                        >
                                            {{ request.employee }}
                                        </span>

                                        <span class="text-[11px] text-[#78716C]">
                                            {{ request.role }}
                                        </span>
                                    </div>
                                </td>

                                <td class="px-2 py-3">
                                    <div class="flex flex-col gap-1">
                                        <span
                                            class="text-xs font-semibold"
                                            :class="
                                                request.type === 'overig'
                                                    ? 'text-[#57534E]'
                                                    : 'text-[#1976D2]'
                                            "
                                        >
                                            {{ request.typeLabel }}
                                        </span>

                                        <span class="text-[11px] text-[#78716C]">
                                            {{ request.period }}
                                        </span>
                                    </div>
                                </td>

                                <td class="px-2 py-3">
                                    <span class="text-xs text-[#57534E]">
                                        {{ request.duration }}
                                    </span>
                                </td>

                                <td class="px-2 py-3">
                                    <span class="text-xs text-[#78716C]">
                                        {{ request.reason }}
                                    </span>
                                </td>

                                <td class="px-2 py-3 rounded-r-lg">
                                    <div
                                        class="flex items-center
                                               justify-end gap-2"
                                    >
                                        <Button
                                            label="Afwijzen"
                                            size="small"
                                            outlined
                                            severity="danger"
                                            :disabled="busy"
                                            class="!text-[11px] !rounded-md
                                                   !px-2 !py-1 !border-[#DC2626]
                                                   !text-[#DC2626] !bg-transparent"
                                            @click="rejectRequest(request.id)"
                                        />

                                        <Button
                                            label="Goedkeuren"
                                            size="small"
                                            :disabled="busy"
                                            class="!text-[11px] !rounded-md
                                                   !px-2 !py-1 !bg-[#1976D2]
                                                   !border-[#1976D2] !text-white"
                                            @click="approveRequest(request.id)"
                                        />
                                    </div>
                                </td>
                            </tr>
                        </tbody>
                    </table>

                    <div
                        v-if="filteredRequests.length === 0"
                        class="text-center text-sm text-[#78716C] py-12"
                    >
                        Geen openstaande verlofaanvragen gevonden.
                    </div>

                </div>
            </div>
        </main>
    </div>
</template>