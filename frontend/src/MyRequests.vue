<script setup>
import Button from 'primevue/button'
import Card from 'primevue/card'
import Sidebar from './components/EmployeeSidebar.vue'
</script>

<template>
  <div class="flex">
    <Sidebar />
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


              <div class="flex items-center gap-4 py-4 border-b border-[#E8E3DF]">
                <div class="flex-1">
                  <p class="font-medium text-black">Zomervakantie Frankrijk</p>
                  <p class="text-xs text-gray-600">Indieningsdatum: 12 Jan 2026</p>
                </div>
                <p class="flex-1 text-gray-700">Vakantie</p>
                <p class="flex-1 text-gray-600">15 Jul 2026 - 29 Jul 2026</p>
                <div class="flex-1">
                  <span class="px-3 py-1 rounded-md text-xs font-semibold bg-green-100 text-green-700">
                    Goedgekeurd
                  </span>
                </div>
                <div class="flex-1 text-right">
                  <span class="text-sm text-gray-600">Kan niet intrekken</span>
                </div>
              </div>

              <div class="flex items-center gap-4 py-4 border-b border-[#E8E3DF]">
                <div class="flex-1">
                  <p class="font-medium text-black">Tandartsbezoek</p>
                  <p class="text-xs text-gray-600">Indieningsdatum: 20 Feb 2026</p>
                </div>
                <p class="flex-1 text-gray-700">Bijzonder Verlof</p>
                <p class="flex-1 text-gray-600">12 Apr 2026 (09:00 - 11:00)</p>
                <div class="flex-1">
                  <span class="px-3 py-1 rounded-md text-xs font-semibold bg-orange-100 text-orange-600">
                    In behandeling
                  </span>
                </div>
                <div class="flex-1 text-right">
                  <Button label="Intrekken" class="bg-red-100 text-red-600 border-none hover:bg-red-200" />
                </div>
              </div>

              <div class="flex items-center gap-4 py-4 border-b border-[#E8E3DF]">
                <div class="flex-1">
                  <p class="font-medium text-black">Weekendje weg</p>
                  <p class="text-xs text-gray-600">Indieningsdatum: 05 Jan 2026</p>
                </div>
                <p class="flex-1 text-gray-700">Vakantie</p>
                <p class="flex-1 text-gray-600">02 Feb 2026 - 05 Feb 2026</p>
                <div class="flex-1">
                  <span class="px-3 py-1 rounded-md text-xs font-semibold bg-red-100 text-red-600">
                    Afgewezen
                  </span>
                </div>
                <div class="flex-1 text-right">
                  <span class="text-sm text-gray-600">Geweigerd door manager</span>
                </div>
              </div>

            </div>
          </template>
        </Card>
      </div>
    </main>
  </div>
</template>