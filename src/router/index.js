import { createRouter, createWebHistory } from 'vue-router'
import HomeView from '../views/HomeView.vue'
import CatalogView from '../views/CatalogView.vue'
import ProductView from '../views/ProductView.vue'
import CartView from '../views/CartView.vue'
import AboutView from '../views/AboutView.vue'
import CheckoutView from '../views/CheckoutView.vue'
import ContactsView from '../views/ContactsView.vue'

const router = createRouter({
  history: createWebHistory(import.meta.env.BASE_URL),
  routes: [
    { path: '/', name: 'home', component: HomeView, meta: { title: 'Главная' } },
    { path: '/catalog', name: 'catalog', component: CatalogView, meta: { title: 'Каталог' } },
    {
      path: '/product/:id',
      name: 'product',
      component: ProductView,
      meta: { title: 'Товар' },
    },
    { path: '/cart', name: 'cart', component: CartView, meta: { title: 'Корзина' } },
    { path: '/checkout', name: 'checkout', component: CheckoutView, meta: { title: 'Оформление заказа' } },
    { path: '/about', name: 'about', component: AboutView, meta: { title: 'О магазине' } },
    { path: '/contacts', name: 'contacts', component: ContactsView, meta: { title: 'Контакты' } },
  ],
  scrollBehavior() {
    return { top: 0 }
  },
})

router.afterEach((to) => {
  const base = 'МалышOK — детское питание'
  document.title = to.meta.title ? `${to.meta.title} | ${base}` : base
})

export default router
