<script setup>
import Button from "primevue/button";
import { useRoute, useRouter } from "vue-router";
import Avatar from "primevue/avatar";
import SidebarAccount from "./SidebarAccount.vue";

import logo from "../assets/logo.svg";
import icon1 from "../assets/Manager-dashboard.svg";
import icon1Active from "../assets/Manager-dashboard-Active.svg";
import icon2 from "../assets/Verlof-aanvragen.svg";
import icon2Active from "../assets/Verlof-aanvragen-Active.svg";
import icon3 from "../assets/Afdelingsbezetting.svg";
import icon3Active from "../assets/Afdelingsbezetting-Active.svg";
import icon4 from "../assets/Profiel-Instellingen.svg";
import icon4Active from "../assets/Profiel-Instellingen-Active.svg";
import logoutIcon from "../assets/Logout.svg";

const route = useRoute();
const router = useRouter();

const navItems = [
  {
    label: "Dashboard",
    icon: icon1,
    activeIcon: icon1Active,
    path: "/medewerkerDashboard",
  },
  {
    label: "Verlof Aanvragen",
    icon: icon2,
    activeIcon: icon2Active,
    path: "/verlofaanvragen",
  },
  {
    label: "Mijn Aanvragen",
    icon: icon3,
    activeIcon: icon3Active,
    path: "/mijnAanvragen",
  },
  {
    label: "Profiel & Instellingen",
    icon: icon4,
    activeIcon: icon4Active,
    path: "/profiel",
  },
];

function logout() {
  router.push("/login");
}
</script>

<template>
  <aside
    class="w-64 min-h-screen bg-white p-6 text-[#292524] text-sm flex flex-col"
  >
    <img :src="logo" alt="Logo" class="h-10 w-36" />

    <nav class="mt-6 flex flex-col gap-3">
      <RouterLink
        v-for="item in navItems"
        :key="item.label"
        :to="item.path"
        class="group flex items-center gap-2 rounded-lg px-3 py-2 hover:bg-[#F3F0ED] cursor-pointer"
        :class="{ 'bg-[#F3F0ED]': route.path === item.path }"
      >
        <img
          v-if="route.path === item.path"
          :src="item.activeIcon"
          class="w-5 h-5 shrink-0"
          alt=""
        />

        <template v-else>
          <img
            :src="item.icon"
            class="w-5 h-5 shrink-0 group-hover:hidden"
            alt=""
          />

          <img
            :src="item.activeIcon"
            class="w-5 h-5 shrink-0 hidden group-hover:block"
            alt=""
          />
        </template>

        <span
          class="group-hover:font-semibold group-hover:text-[#17233C]"
          :class="
            route.path === item.path
              ? 'font-semibold text-[#17233C]'
              : 'font-normal text-[#57534E]'
          "
        >
          {{ item.label }}
        </span>
      </RouterLink>
    </nav>

    <SidebarAccount loginPath="/login" />
  </aside>
</template>
