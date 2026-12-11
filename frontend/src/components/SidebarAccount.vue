<script setup>
import { ref, computed, onMounted } from "vue";
import { useRouter } from "vue-router";
import Avatar from "primevue/avatar";
import Button from "primevue/button";
import logoutIcon from "../assets/Logout.svg";

const props = defineProps({
  loginPath: {
    type: String,
    required: true,
  },
});

const router = useRouter();
const API_URL = import.meta.env.VITE_API_URL ?? "http://geoprofs.test/api";

const user = ref(null);
const loading = ref(true);
const logoutLoading = ref(false);
const error = ref("");

const fullName = computed(() => {
  if (!user.value) return "";

  const firstName = user.value.first_name ?? "";
  const lastName = user.value.last_name ?? "";

  return (
    `${firstName} ${lastName}`.trim() ||
    user.value.name ||
    "Onbekende gebruiker"
  );
});

const initials = computed(() => {
  if (!user.value) return "?";

  const parts = fullName.value.split(" ").filter(Boolean);

  if (parts.length === 0) return "?";

  if (parts.length === 1) {
    return parts[0].slice(0, 2).toUpperCase();
  }

  return (parts[0][0] + parts[parts.length - 1][0]).toUpperCase();
});

const roleLabel = computed(() => {
  if (!user.value) return "";

  if (user.value.job_title) {
    return user.value.job_title;
  }

  if (user.value.role === "manager") {
    return "Afdelingshoofd";
  }

  return "Medewerker";
});

async function loadUser() {
  loading.value = true;
  error.value = "";

  const token = localStorage.getItem("token");

  if (!token) {
    router.replace(props.loginPath);
    return;
  }

  try {
    const response = await fetch(`${API_URL}/user`, {
      headers: {
        Accept: "application/json",
        Authorization: `Bearer ${token}`,
      },
    });

    if (response.status === 401) {
      localStorage.removeItem("token");
      router.replace(props.loginPath);
      return;
    }

    if (!response.ok) {
      throw new Error("Gebruiker ophalen mislukt");
    }

    user.value = await response.json();
  } catch (e) {
    error.value = "Gebruikersgegevens konden niet worden geladen.";
  } finally {
    loading.value = false;
  }
}

async function logout() {
  if (logoutLoading.value) return;

  logoutLoading.value = true;
  error.value = "";

  const token = localStorage.getItem("token");

  try {
    if (token) {
      const response = await fetch(`${API_URL}/logout`, {
        method: "POST",
        headers: {
          Accept: "application/json",
          Authorization: `Bearer ${token}`,
        },
      });

      if (!response.ok && response.status !== 401) {
        throw new Error("Uitloggen mislukt");
      }
    }

    localStorage.removeItem("token");
    router.replace(props.loginPath);
  } catch (e) {
    error.value = "Uitloggen is niet gelukt. Probeer opnieuw.";
  } finally {
    logoutLoading.value = false;
  }
}

onMounted(loadUser);
</script>

<template>
  <div class="mt-auto border-t border-gray-200 pt-4">
    <div class="flex items-center gap-3">
      <Avatar
        :label="loading ? '...' : initials"
        shape="circle"
        class="!bg-[#F3EEEB] !text-[#292524] shrink-0"
      />

      <div class="flex flex-1 min-w-0 flex-col">
        <span class="font-semibold text-[#292524] text-xs truncate">
          {{ loading ? "Laden..." : user ? fullName : "Niet beschikbaar" }}
        </span>

        <span class="text-xs text-[#78716C] truncate">
          {{ roleLabel }}
        </span>
      </div>

      <Button
        severity="danger"
        text
        rounded
        aria-label="Uitloggen"
        class="ml-auto shrink-0"
        :loading="logoutLoading"
        :disabled="logoutLoading"
        @click="logout"
      >
        <img :src="logoutIcon" alt="" class="w-5 h-5" />
      </Button>
    </div>

    <p v-if="error" class="text-xs text-red-600 mt-2" role="alert">
      {{ error }}
    </p>
  </div>
</template>
