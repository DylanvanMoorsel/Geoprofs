<script setup>
import Button from 'primevue/button'
import { computed } from 'vue'

const props = defineProps({
  absence: { type: Object, required: true },
  cancelling: { type: Boolean, default: false }
})

defineEmits(['cancel'])

const typeLabels = {
  vakantie: 'Vakantie',
  ziekte: 'Ziekte',
  afspraak: 'Afspraak',
  overig: 'Overig'
}

const statusInfo = {
  aangevraagd: { label: 'In behandeling', klasse: 'bg-orange-100 text-orange-600' },
  goedgekeurd: { label: 'Goedgekeurd', klasse: 'bg-green-100 text-green-700' },
  afgewezen: { label: 'Afgewezen', klasse: 'bg-red-100 text-red-600' }
}

// "2026-07-15" -> "15 jul 2026"
function formatDay(value) {
  const [year, month, day] = value.slice(0, 10).split('-').map(Number)
  return new Date(year, month - 1, day).toLocaleDateString('nl-NL', {
    day: '2-digit',
    month: 'short',
    year: 'numeric'
  })
}

// "2026-12-02T11:00:00+00:00" -> "02 dec 2026"
function formatMoment(value) {
  if (!value) return ''
  return new Date(value).toLocaleDateString('nl-NL', {
    day: '2-digit',
    month: 'short',
    year: 'numeric'
  })
}

// Titel is de reden, als die er niet is het type verlof
const title = computed(() => props.absence.reason || typeLabels[props.absence.type] || props.absence.type)

const typeLabel = computed(() => typeLabels[props.absence.type] || props.absence.type)

const period = computed(() => {
  const { start_date, end_date } = props.absence
  if (start_date === end_date) return formatDay(start_date)
  return `${formatDay(start_date)} - ${formatDay(end_date)}`
})

const status = computed(() => statusInfo[props.absence.status] || { label: props.absence.status, klasse: '' })
</script>

<template>
  <div class="flex items-center gap-4 py-4 border-b border-[#E8E3DF]">
    <div class="flex-1">
      <p class="font-medium text-black">{{ title }}</p>
      <p class="text-xs text-gray-600">Indieningsdatum: {{ formatMoment(absence.created_at) }}</p>
    </div>
    <p class="flex-1 text-gray-700">{{ typeLabel }}</p>
    <div class="flex-1">
      <p class="text-gray-600">{{ period }}</p>
      <p class="text-xs text-gray-600">{{ absence.workdays }} werkdag(en)</p>
    </div>
    <div class="flex-1">
      <span class="px-3 py-1 rounded-md text-xs font-semibold" :class="status.klasse">
        {{ status.label }}
      </span>
    </div>
    <div class="flex-1 text-right">
      <Button
        v-if="absence.status === 'aangevraagd'"
        label="Intrekken"
        class="bg-red-100 text-red-600 border-none hover:bg-red-200"
        :loading="cancelling"
        @click="$emit('cancel')"
      />
      <span v-else-if="absence.status === 'afgewezen'" class="text-sm text-gray-600">
        Geweigerd door manager
      </span>
      <span v-else class="text-sm text-gray-600">Kan niet intrekken</span>
    </div>
  </div>
</template>
