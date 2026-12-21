import { useAuthStore } from '@/stores/authStore'
import { createRouter, createWebHistory } from 'vue-router'
// Routes
import AboutView from '../views/AboutView.vue'
import AcessibilityView from '../views/AcessibilityView.vue'
import AngebotBaupflanzortView from '../views/AngebotBaupflanzortView.vue'
import DonateMoneyView from '../views/DonateMoneyView.vue'
import DonateTreeView from '../views/DonateTreeView.vue'
import HomeView from '../views/HomeView.vue'
import LoginView from '../views/LoginView.vue'
import PartnerDetailView from '../views/PartnerDetailView.vue'
import PlantATreeView from '../views/PlantATreeView.vue'
import PrivacyPolicyView from '../views/PrivacyPolicyView.vue'
import SignUpView from '../views/SignUpView.vue'
import TreeCareView from '../views/TreeCareView.vue'
import TreeDetails from '../views/TreeDetails.vue'
import TreeOverviewView from '../views/TreeOverviewView.vue'

const router = createRouter({
  history: createWebHistory(import.meta.env.BASE_URL),
  routes: [
    // Home
    {
      path: '/',
      name: 'home',
      component: HomeView,
    },
    // Trees
    {
      path: '/trees',
      name: 'trees',
      component: TreeOverviewView,
    },
    // Tree details
    {
      path: '/tree/:id',
      name: 'tree-details',
      component: TreeDetails,
      props: true,
    },
    // About
    {
      path: '/about',
      name: 'about-us',
      component: AboutView,
    },
    {
      path: '/dashboard',
      name: 'dashboard',
      component: () => import('../views/DashboardView.vue'),
      meta: {
        requiresAuth: true,
      },
    },
    {
      path: '/profile',
      name: 'profile',
      component: () => import('../views/ProfileView.vue'),
      meta: {
        requiresAuth: true,
      },
    },
    // Data-protection
    {
      path: '/privacy',
      name: 'privacy',
      component: PrivacyPolicyView,
    },
    // Status about acessibility
    {
      path: '/accesibility',
      name: 'acessibility',
      component: AcessibilityView,
    },
    // Tree care
    {
      path: '/treecare',
      name: 'treecare',
      component: TreeCareView,
    },
    // Map
    {
      path: '/map',
      name: 'map',
      component: () => import('../views/MapView.vue'),
    },
    {
      path: '/pflanzorte',
      name: 'planting-places',
      component: () => import('../views/listopenplantplacesView.vue'),
    },
    // Create a tree
    {
      path: '/createtree',
      name: 'create-a-tree',
      component: PlantATreeView,
    },
    // Partner details
    {
      path: '/partner/:id',
      name: 'partner-details',
      component: PartnerDetailView,
      props: true,
    },
    {
      path: '/AngebotBaupflanzort/:id?',
      name: 'AngebotBaupflanzort',
      component: AngebotBaupflanzortView,
      props: true,
      alias: ['/angebot-baupflanzort'],
    },
    // Login
    {
      path: '/login',
      name: 'login',
      component: LoginView,
      meta: {
        hideLayout: true,
      },
    },
    // Sign up
    {
      path: '/signup',
      name: 'signup',
      component: SignUpView,
      meta: {
        hideLayout: true,
      },
    },
    // Donate tree
    {
      path: '/spendenvonbaume',
      name: 'donate-tree',
      component: DonateTreeView,
    },
    // Donate money
    {
      path: '/DonateMoney',
      name: 'donate-money',
      component: DonateMoneyView,
    },
  ],
})

// Navigation Guard für geschützte Routen
router.beforeEach(async (to) => {
  const authStore = useAuthStore()
  const requiresAuth = to.matched.some((record) => record.meta.requiresAuth)

  // Bereits angemeldete Nutzer auf das Dashboard führen, wenn sie Login/Signup ansteuern
  if ((to.name === 'login' || to.name === 'signup') && authStore.isAuthenticated) {
    return { name: 'dashboard' }
  }

  // Wenn die Route keine Authentifizierung erfordert, weiter zur Route
  if (!requiresAuth) {
    return true
  }

  // Bereits authentifiziert -> weiter
  if (authStore.isAuthenticated) {
    return true
  }

  // Token prüfen und ggf. erneuern
  const tokenValid = await authStore.checkAndRefreshToken()

  if (!tokenValid) {
    return {
      path: '/login',
      query: { redirect: to.fullPath },
    }
  }

  return true
})

// Export router
export default router
