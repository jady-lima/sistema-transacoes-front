import { createRouter, createWebHistory } from 'vue-router'

import Login from '../pages/LoginPage.vue'
import ClientHomePage from '../pages/Client/HomePage.vue'
import NewTransactionPage from '../pages/Client/NewTransactionPage.vue'

const routes = [
  {
    path: '/',
    name: 'login',
    component: Login,
  },
  {
    path: '/cliente/home',
    name: 'client.home',
    component: ClientHomePage,
    meta: {
      requiresAuth: true,
      role: 'cliente',
    },
  },
  {
    path:'/cliente/nova-transacao',
    name: 'client.transaction',
    component: NewTransactionPage,
    meta: {
      requiresAuth: true,
      role: 'cliente',
    }
  }
]

const router = createRouter({
  history: createWebHistory(),
  routes,
})

router.beforeEach((to) => {
  const token = localStorage.getItem('token')
  const user = localStorage.getItem('user')

  if (to.meta.requiresAuth && !token) {
    return '/'
  }

  if (to.meta.role && user) {
    const parsedUser = JSON.parse(user)

    if (parsedUser.role !== to.meta.role) {
      return '/'
    }
  }
})

export default router