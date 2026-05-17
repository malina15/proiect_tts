// router/index.js — Vue Router configuration.
// Uses hash-based history (#) so the single-page app works without server-side route handling.
// Route "/" redirects to "/login" so unauthenticated users land on the login screen.
// ChatsView and ConversationView are lazy-loaded (dynamic import) to reduce the initial bundle size.
import {
    createRouter,
    createWebHashHistory
} from 'vue-router'
import HomeView from '../views/HomeView.vue'
import LoginView from '../views/LoginView.vue'
import SearchView from '../views/SearchView.vue'
import ProfileView from '../views/ProfileView.vue'
import PageNotFoundView from '../views/PageNotFoundView.vue'
import SettingsView from '../views/SettingsView.vue'
const ChatsView = () => import('../views/ChatsView.vue')
const ConversationView = () => import('../views/ConversationView.vue')

const router = createRouter({
    history: createWebHashHistory(
        import.meta.env.BASE_URL),
    routes: [
        { path: '/', redirect: '/login' },               // root → login screen
        { path: '/login',           component: LoginView },        // login / auto-register
        { path: '/home',            component: HomeView },         // photo feed (followed users + fallback)
        { path: '/search',          component: SearchView },       // user search by name prefix
        { path: '/users/:id',       component: ProfileView },      // profile: posts, followers, following
        { path: '/users/:id/settings', component: SettingsView },  // change nickname / profile photo
        { path: '/chats',           component: ChatsView },        // list of all conversations + create group
        { path: '/chats/:peer',     component: ConversationView }, // single conversation (direct or group)
        { path: '/:catchAll(.*)',   component: PageNotFoundView }, // 404 catch-all
    ]
})

export default router