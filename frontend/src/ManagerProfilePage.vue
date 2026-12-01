<script setup>
import Button from 'primevue/button'
import InputText from 'primevue/inputtext'
import Card from 'primevue/card'
import { ref } from 'vue'
import Sidebar from './components/ManagerSidebar.vue'
import { useToast } from 'primevue/usetoast';

const toast = useToast();

function resetInput() {
  username.value = ''
}

function requestEmail() {
  toast.add({ severity: 'info', summary: 'E-mail verzonden', detail: 'Er is een e-mail verstuurd met instructies voor het opnieuw instellen van uw wachtwoord.', life: 3000})
    resetInput();
   }

const username = ref('')
</script>

<template>
  <div class="flex">
    <Sidebar />
    <main class="flex-1 min-h-screen bg-[#FAF8F5] p-8 text-[#292524]">
      <div class="px-10 py-6">
        <h1 class="text-3xl font-bold text-black">Profiel & Instellingen</h1>
        <h2 class="text-lg text-gray-600">Beheer uw persoonlijke gegevens, notificatievoorkeuren en beveiligingsopties.</h2>
        <hr class="border-gray-400" />
      </div>
      <div class="flex justify-center px-4 py-6">
        <Card class="border border-[#E8E3DF] shadow-none rounded-xl flex-1">
          <template #title>
            <span class="mb-4 text-2xl text-black">Wachtwoord opnieuw instellen</span>
          </template>

          <template #subtitle>
            <span class="text-gray-600">Vul het e-mailadres in dat aan uw GeoProfs-account is gekoppeld. We sturen u een beveiligde link waarmee u een nieuw wachtwoord kunt kiezen.</span>
          </template>

          <template #content>
            <div class="flex flex-col gap-6">
              <div class="flex flex-col gap-2">
                <label for="email" class="text-black">E-mailadres</label>
                <InputText id="email" type="text" v-model="username" placeholder="E-mailadres"
                  class="bg-white border border-gray-400" fluid />
              </div>
              <Button label="Resetlink versturen" class="bg-[#1A6CC4] text-white hover:bg-[#0056b3]" fluid 
              @click="requestEmail"
              />
            </div>
          </template>
        </Card>
      </div>
    </main>
  </div>
</template>