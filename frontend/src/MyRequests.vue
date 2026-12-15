<script setup>
import Button from 'primevue/button'
import Card from 'primevue/card'
import { ref, onMounted } from 'vue'
import { useRouter } from 'vue-router'
import { useToast } from 'primevue/usetoast'
import Sidebar from './components/EmployeeSidebar.vue'
import RequestRow from './components/RequestRow.vue'
import ConfirmDialog from 'primevue/confirmdialog'
import { useConfirm } from 'primevue/useconfirm'

const router = useRouter()
const toast = useToast()
const confirm = useConfirm()
const API_URL = import.meta.env.VITE_API_URL ?? 'http://geoprofs.test/api'

const absences = ref([])
const loading = ref(true)
const error = ref('')
const cancellingId = ref(null)

function authHeaders() {
  return {
    Accept: 'application/json',
    Authorization: `Bearer ${localStorage.getItem('token')}`
  }
}

function confirmCancelAbsence(absence){
  confirm.require({
    message: 'Weet u zeker dat u deze aanvraag wilt intrekken?',
    header: 'Aanvraag intrekken',
    acceptProps: {label: 'Ja, intrekken', severity: 'danger'},
    rejectProps: { label: 'Nee, annuleren', severity: 'secondary', outlined: true },
    accept: () => cancelAbsence(absence),
  })
}
async function loadAbsences() {
  loading.value = true
  error.value = ''

  try {
    const response = await fetch(`${API_URL}/absences`, { headers: authHeaders() })

    if (response.status === 401) {
      localStorage.removeItem('token')
      router.push('/login')
      return
    }

    if (!response.ok) {
      error.value = 'Uw aanvragen konden niet worden opgehaald.'
      return
    }

    const data = await response.json()
    absences.value = data.data
  } catch {
    error.value = 'Server niet bereikbaar.'
  } finally {
    loading.value = false
  }
}

async function cancelAbsence(absence) {

  cancellingId.value = absence.id

  try {
    const response = await fetch(`${API_URL}/absences/${absence.id}`, {
      method: 'DELETE',
      headers: authHeaders()
    })

    if (response.ok) {
      absences.value = absences.value.filter((item) => item.id !== absence.id)
      toast.add({ severity: 'success', summary: 'Aanvraag ingetrokken', life: 3000 })
      return
    }

    // 403 of 404: bijvoorbeeld al beoordeeld door de manager
    toast.add({
      severity: 'error',
      summary: 'Intrekken niet mogelijk',
      detail: 'Deze aanvraag is al beoordeeld of bestaat niet meer.',
      life: 5000
    })
    await loadAbsences()
  } catch {
    toast.add({ severity: 'error', summary: 'Server niet bereikbaar', life: 4000 })
  } finally {
    cancellingId.value = null
  }
}

onMounted(loadAbsences)
</script>

<template>
  <div class="flex">
    <Sidebar />
    <ConfirmDialog />
    <main class="flex-1 min-h-screen bg-[#FAF8F5] p-8 text-[#292524]">
      <div class="px-10 py-6">
        <h1 class="text-3xl font-bold text-black">Mijn Aanvragen</h1>
        <h2 class="text-lg text-gray-600">Beheer uw actieve en historische verlofaanvragen.</h2>
        <hr class="border-gray-400 mt-4" />
      </div>

      <div class="flex justify-center px-4 py-6">
        <Card class="border border-[#E8E3DF] shadow-none rounded-xl flex-1">
          <template #title>
            <span class="text-2xl text-black">Aanvraag Historie</span>
          </template>

          <template #content>
            <div class="flex flex-col">
              <p v-if="loading" class="py-4 text-gray-600">Aanvragen laden...</p>

              <div v-else-if="error" class="py-4 flex items-center gap-4">
                <p class="text-red-600">{{ error }}</p>
                <Button label="Opnieuw proberen" @click="loadAbsences" />
              </div>

              <p v-else-if="absences.length === 0" class="py-4 text-gray-600">
                U heeft nog geen verlofaanvragen.
              </p>

              <template v-else>
                <RequestRow
                  v-for="absence in absences"
                  :key="absence.id"
                  :absence="absence"
                  :cancelling="cancellingId === absence.id"
                  @cancel="confirmCancelAbsence(absence)"
                />
              </template>
            </div>
          </template>
        </Card>
      </div>
    </main>
  </div>
</template>