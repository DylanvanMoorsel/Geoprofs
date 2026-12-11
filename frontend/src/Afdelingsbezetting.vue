<script setup>
import { ref, computed } from "vue";
import Card from "primevue/card";
import Sidebar from "./components/ManagerSidebar.vue";

const totalEmployees = 17;
const minimumCoverage = 75;

const weeks = [
  {
    number: 28,
    period: "6 Jul - 12 Jul",
    days: [
      { short: "Ma 6", full: "maandag (6 juli)", present: 16 },
      { short: "Di 7", full: "dinsdag (7 juli)", present: 15 },
      { short: "Wo 8", full: "woensdag (8 juli)", present: 12 },
      { short: "Do 9", full: "donderdag (9 juli)" },
      { short: "Vr 10", full: "vrijdag (10 juli)" },
    ],
    employees: [
      {
        id: 1,
        name: "Willem Bakker",
        schedule: ["Aanwezig", "Aanwezig", "Aanwezig", "Aanwezig", "Aanwezig"],
      },
      {
        id: 2,
        name: "Anna de Vries",
        schedule: ["Aanwezig", "Aanwezig", "Ziek", "Ziek", "Aanwezig"],
      },
      {
        id: 3,
        name: "Jasper Jansen",
        schedule: ["Aanwezig", "Aanwezig", "Aanwezig", "Vakantie", "Vakantie"],
      },
    ],
  },
  {
    number: 29,
    period: "13 Jul - 19 Jul",
    days: [
      { short: "Ma 13", full: "maandag (13 juli)", present: 14 },
      { short: "Di 14", full: "dinsdag (14 juli)", present: 15 },
      { short: "Wo 15", full: "woensdag (15 juli)", present: 12 },
      { short: "Do 16", full: "donderdag (16 juli)" },
      { short: "Vr 17", full: "vrijdag (17 juli)" },
    ],
    employees: [
      {
        id: 1,
        name: "Willem Bakker",
        schedule: ["Aanwezig", "Aanwezig", "Vakantie", "Vakantie", "Vakantie"],
      },
      {
        id: 2,
        name: "Anna de Vries",
        schedule: ["Aanwezig", "Aanwezig", "Aanwezig", "Ziek", "Ziek"],
      },
      {
        id: 3,
        name: "Jasper Jansen",
        schedule: ["Aanwezig", "Aanwezig", "Aanwezig", "Aanwezig", "Aanwezig"],
      },
    ],
  },
  {
    number: 30,
    period: "20 Jul - 26 Jul",
    days: [
      { short: "Ma 20", full: "maandag (20 juli)", present: 15 },
      { short: "Di 21", full: "dinsdag (21 juli)", present: 14 },
      { short: "Wo 22", full: "woensdag (22 juli)", present: 16 },
      { short: "Do 23", full: "donderdag (23 juli)" },
      { short: "Vr 24", full: "vrijdag (24 juli)" },
    ],
    employees: [
      {
        id: 1,
        name: "Willem Bakker",
        schedule: ["Vakantie", "Vakantie", "Aanwezig", "Aanwezig", "Aanwezig"],
      },
      {
        id: 2,
        name: "Anna de Vries",
        schedule: ["Aanwezig", "Aanwezig", "Aanwezig", "Aanwezig", "Aanwezig"],
      },
      {
        id: 3,
        name: "Jasper Jansen",
        schedule: ["Aanwezig", "Aanwezig", "Aanwezig", "Aanwezig", "Vakantie"],
      },
    ],
  },
];

const selectedWeekIndex = ref(1);

const currentWeek = computed(() => {
  return weeks[selectedWeekIndex.value];
});

const occupancyStats = computed(() => {
  return currentWeek.value.days.slice(0, 3).map((day) => {
    const percentage = Math.floor((day.present / totalEmployees) * 100);

    return {
      ...day,
      percentage,
      isCritical: percentage < minimumCoverage,
    };
  });
});

function previousWeek() {
  if (selectedWeekIndex.value > 0) {
    selectedWeekIndex.value--;
  }
}

function nextWeek() {
  if (selectedWeekIndex.value < weeks.length - 1) {
    selectedWeekIndex.value++;
  }
}

function statusClass(status) {
  switch (status) {
    case "Aanwezig":
      return "text-[#2E7D32] font-semibold";

    case "Vakantie":
      return "bg-[#FFF2DF] text-[#EA580C] font-medium";

    case "Ziek":
      return "bg-[#FCE8EC] text-[#DC2626] font-medium";

    case "Bijzonder verlof":
      return "bg-[#E8F1FD] text-[#1976D2] font-medium";

    default:
      return "text-[#78716C]";
  }
}
</script>

<template>
  <div class="flex h-screen overflow-hidden">
    <Sidebar />

    <main
      class="flex-1 min-w-0 h-screen min-h-0 overflow-hidden flex flex-col bg-[#FAF8F5] p-8 text-[#292524]"
    >
      <div class="border-b border-[#E8E3DF] pb-4">
        <h1 class="text-2xl font-bold text-[#292524]">Afdelingsbezetting</h1>

        <p class="text-sm text-[#78716C] mt-1">
          Bezetting deze week. Zorg ervoor dat het personeelsbestand boven de
          kritieke limiet (75%) blijft.
        </p>
      </div>

      <h2 class="text-sm font-semibold text-[#292524] mt-6">
        Bezettingsgraad Week {{ currentWeek.number }}
      </h2>

      <div class="grid grid-cols-1 md:grid-cols-3 gap-4 mt-6">
        <Card
          v-for="stat in occupancyStats"
          :key="stat.short"
          class="border border-[#E8E3DF] shadow-none rounded-xl"
        >
          <template #title>
            <span class="text-sm text-[#78716C]">
              {{ stat.full }}
            </span>
          </template>

          <template #content>
            <div class="flex items-baseline gap-2">
              <span
                class="text-4xl font-bold"
                :class="stat.isCritical ? 'text-[#C62828]' : 'text-[#2E7D32]'"
              >
                {{ stat.present }}
              </span>

              <span class="text-sm text-[#57534E]"> aanwezig </span>
            </div>

            <p class="text-xs text-[#78716C] mt-3">
              {{ stat.percentage }}% aanwezig
            </p>
          </template>
        </Card>
      </div>

      <Card
        class="border border-[#E8E3DF] shadow-none rounded-xl mt-6 flex-1 min-h-0 flex flex-col overflow-hidden"
        :pt="{
          body: {
            class: '!p-5 !flex !flex-col !flex-1 !min-h-0',
          },
          content: {
            class: '!flex !flex-col !flex-1 !min-h-0',
          },
        }"
      >
        <template #title>
          <div class="flex items-center justify-between gap-4">
            <h2 class="text-base font-semibold text-[#292524]">
              Week {{ currentWeek.number }} ({{ currentWeek.period }})
            </h2>

            <div class="flex items-center gap-2">
              <button
                type="button"
                aria-label="Vorige week"
                title="Vorige week"
                :disabled="selectedWeekIndex === 0"
                class="w-8 h-8 border border-[#E8E3DF] rounded-lg bg-white flex items-center justify-center hover:bg-[#F3F0ED] disabled:opacity-40 disabled:cursor-not-allowed cursor-pointer transition-colors"
                @click="previousWeek"
              >
                <svg
                  xmlns="http://www.w3.org/2000/svg"
                  width="16"
                  height="16"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  stroke-width="2"
                  stroke-linecap="round"
                  stroke-linejoin="round"
                >
                  <path d="m15 18-6-6 6-6" />
                </svg>
              </button>

              <button
                type="button"
                aria-label="Volgende week"
                title="Volgende week"
                :disabled="selectedWeekIndex === weeks.length - 1"
                class="w-8 h-8 border border-[#E8E3DF] rounded-lg bg-white flex items-center justify-center hover:bg-[#F3F0ED] disabled:opacity-40 disabled:cursor-not-allowed cursor-pointer transition-colors"
                @click="nextWeek"
              >
                <svg
                  xmlns="http://www.w3.org/2000/svg"
                  width="16"
                  height="16"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  stroke-width="2"
                  stroke-linecap="round"
                  stroke-linejoin="round"
                >
                  <path d="m9 18 6-6-6-6" />
                </svg>
              </button>
            </div>
          </div>
        </template>

        <template #content>
          <div class="flex-1 min-h-0 overflow-auto mt-3">
            <table class="w-full min-w-[650px] text-sm">
              <thead class="sticky top-0 z-10 bg-[#F3F0ED]">
                <tr>
                  <th
                    class="text-left text-xs font-semibold text-[#57534E] px-3 py-3 w-[28%]"
                  >
                    Medewerker
                  </th>

                  <th
                    v-for="day in currentWeek.days"
                    :key="day.short"
                    class="text-center text-xs font-semibold text-[#57534E] px-2 py-3"
                  >
                    {{ day.short }}
                  </th>
                </tr>
              </thead>

              <tbody>
                <tr
                  v-for="employee in currentWeek.employees"
                  :key="employee.id"
                  class="border-b border-[#E8E3DF]"
                >
                  <td class="text-xs text-[#57534E] px-3 py-3">
                    {{ employee.name }}
                  </td>

                  <td
                    v-for="(status, index) in employee.schedule"
                    :key="index"
                    class="px-1 py-2 text-center"
                  >
                    <span
                      class="flex items-center justify-center w-full min-h-8 rounded-md text-[11px] px-1"
                      :class="statusClass(status)"
                    >
                      {{ status }}
                    </span>
                  </td>
                </tr>
              </tbody>
            </table>
          </div>
        </template>
      </Card>
    </main>
  </div>
</template>
