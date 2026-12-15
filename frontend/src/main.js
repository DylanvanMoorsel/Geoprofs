import { createApp } from 'vue'
import { createPinia } from 'pinia'
import PrimeVue from 'primevue/config'
import Aura from '@primeuix/themes/aura'
import ToastService from 'primevue/toastservice'
import '@fontsource/inter/600.css'
import ConfirmationService from 'primevue/confirmationservice'


import App from './App.vue'
import router from './router'
import './assets/main.css'


const app = createApp(App)

app.use(PrimeVue, {
  theme: {
    preset: Aura,
    options: {
      darkModeSelector: false,
      cssLayer: {
        name: 'primevue',
        order: 'theme, base, primevue',
      },
    },
  },
})
app.use(createPinia())
app.use(router)
app.use(ToastService)
app.use(ConfirmationService)

app.mount('#app')
