// main.js — Vue 3 application entry point.
// Creates the app, registers global components, attaches the axios HTTP client
// as this.$axios on every component, and mounts the app to #app in index.html.
import {
    createApp,
    reactive
} from 'vue'
import App from './App.vue'
import router from './router'
import axios from './services/axios.js';
import ErrorMsg from './components/ErrorMsg.vue'
import LoadingSpinner from './components/LoadingSpinner.vue'
import Navbar from './components/Navbar.vue'
import Photo from './components/Photo.vue'
import UserMiniCard from './components/UserMiniCard.vue'
import PageNotFound from './components/PageNotFound.vue'
import LikeModal from './components/LikeModal.vue'
import CommentModal from './components/CommentModal.vue'
import PhotoComment from './components/PhotoComment.vue'

// Bootstrap CSS & JS (includes Popper.js via the bundle)
import 'bootstrap/dist/css/bootstrap.min.css'
import 'bootstrap/dist/js/bootstrap.bundle.min.js'

// Project-specific stylesheets (dashboard layout + global overrides)
import './assets/dashboard.css'
import './assets/main.css'

const app = createApp(App)
// Attach the pre-configured axios instance globally so every component can call this.$axios.*
app.config.globalProperties.$axios = axios;

app.component("ErrorMsg", ErrorMsg);
app.component("LoadingSpinner", LoadingSpinner);
app.component("Navbar", Navbar);
app.component("Photo", Photo);
app.component("UserMiniCard", UserMiniCard);
app.component("PageNotFound", PageNotFound);
app.component("LikeModal", LikeModal);
app.component("CommentModal", CommentModal);
app.component("PhotoComment", PhotoComment);
app.use(router)
app.mount('#app')