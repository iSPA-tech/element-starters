import { applyTheme, readTheme } from '@ispa-tech/element-core'
import { createApp } from 'vue'
import App from './App.vue'
import './style.css'

// The stored theme, before the first paint.
applyTheme(readTheme())
createApp(App).mount('#app')
