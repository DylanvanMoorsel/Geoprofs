<script setup>
import { ref, computed, onMounted } from "vue";
import Card from "primevue/card";
import Sidebar from "./components/ManagerSidebar.vue";

const API_URL = import.meta.env.VITE_API_URL ?? "http://geoprofs.test/api";

const loading = ref(false);
const error = ref("");
const data = ref(null);

function mondayOf(date) {
  const d = new Date(date.getFullYear(), date.getMonth(), date.getDate());
  d.setDate(d.getDate() - ((d.getDay() + 6) % 7));
  return d;
}
const monday = ref(mondayOf(new Date()));


function isoWeek(date) {
  const t = new Date(Date.UTC(date.getFullYear(), date.getMonth(), date.getDate()));
  t.setUTCDate(t.getUTCDate() + 4 - (t.getUTCDay() || 7));
  const year = t.getUTCFullYear();
  const week = Math.ceil(((t - new Date(Date.UTC(year, 0, 1))) / 86400000 + 1) / 7);
  return `${year}-W${String(week).padStart(2, "0")}`;
}


function parseDate(str) {
  const [y, m, d] = str.split("-").map(Number);
  return new Date(y, m - 1, d);
}

function toDateString(date) {
  const m = String(date.getMonth() + 1).padStart(2, "0");
  const d = String(date.getDate()).padStart(2, "0");
  return `${date.getFullYear()}-${m}-${d}`;
}

const shortFmt = new Intl.DateTimeFormat("nl-NL", { weekday: "short" });
const weekdayFmt = new Intl.DateTimeFormat("nl-NL", { weekday: "long" });
const monthFmt = new Intl.DateTimeFormat("nl-NL", { month: "long" });
const periodFmt = new Intl.DateTimeFormat("nl-NL", { day: "numeric", month: "short" });

const STATUS_LABELS = {
  aanwezig: "Aanwezig",
  vakantie: "Vakantie",
  ziekte: "Ziek",
  afspraak: "Afspraak",
  overig: "Overig",
};

async function loadWeek() {
  const token = localStorage.getItem("token");
  if (!token) {
    error.value = "Je bent niet ingelogd.";
    return;
  }

  loading.value = true;
  error.value = "";

  try {
    const res = await fetch(
      `${API_URL}/manager/occupancy?week=${isoWeek(monday.value)}`,
      {
        headers: {
          Accept: "application/json",
          Authorization: `Bearer ${token}`,
        },
      },
    );

    if (!res.ok) {
      const body = await res.json().catch(() => ({}));
      throw new Error(body.message ?? `Fout ${res.status}`);
    }

    data.value = await res.json();
  } catch (e) {
    error.value = e.message || "Bezetting kon niet worden geladen.";
  } finally {
    loading.value = false;
  }
}

function previousWeek() {
  const d = new Date(monday.value);
  d.setDate(d.getDate() - 7);
  monday.value = d;
  loadWeek();
}

function nextWeek() {
  const d = new Date(monday.value);
  d.setDate(d.getDate() + 7);
  monday.value = d;
  loadWeek();
}

onMounted(loadWeek);


const currentWeek = computed(() => {
  const w = data.value;
  const first = parseDate(w?.days?.[0]?.date ?? toDateString(monday.value));
  const last = w?.days?.length
    ? parseDate(w.days[w.days.length - 1].date)
    : first;

  const days = (w?.days ?? []).map((day) => {
    const d = parseDate(day.date);
    const short = shortFmt.format(d).replace(".", "");
    return {
      date: day.date,
      short: `${short.charAt(0).toUpperCase()}${short.slice(1)} ${d.getDate()}`,
      full: `${weekdayFmt.format(d)} (${d.getDate()} ${monthFmt.format(d)})`,
      present: day.present,
      total: day.total,
      percentage: day.percentage,
      isCritical: day.below_threshold,
    };
  });

  const employees = (w?.employees ?? []).map((employee) => ({
    id: employee.id,
    name: employee.name,
    schedule: days.map(
      (day) => STATUS_LABELS[employee.days[day.date]] ?? "Aanwezig",
    ),
  }));

  return {
    number: w ? Number(w.week.split("-W")[1]) : "",
    period: `${periodFmt.format(first)} - ${periodFmt.format(last)}`,
    days,
    employees,
  };
});

const occupancyStats = computed(() => currentWeek.value.days.slice(0, 3));

function statusClass(status) {
  switch (status) {
    case "Aanwezig":
      return "text-[#2E7D32] font-semibold";

    case "Vakantie":
      return "bg-[#FFF2DF] text-[#EA580C] font-medium";

    case "Ziek":
      return "bg-[#FCE8EC] text-[#DC2626] font-medium";

    case "Afspraak":
    case "Overig":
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

      <p v-if="error" class="text-sm text-[#C62828] mt-3">{{ error }}</p>

      <div class="grid grid-cols-1 md:grid-cols-3 gap-4 mt-6">
        <Card
          v-for="stat in occupancyStats"
          :key="stat.date"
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
              {{ stat.percentage ?? 0 }}% aanwezig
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
                :disabled="loading"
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
                :disabled="loading"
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
                    :key="day.date"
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