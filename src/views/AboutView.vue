<script setup>
import { RouterLink } from 'vue-router'
</script>

<template>
  <div class="container page">
    <h1 class="page__title">О магазине</h1>

    <div class="prose">
      <p>
        <strong>МалышOK</strong> — учебный интернет-магазин детского питания для курсового проекта.
        На этом этапе работает только фронтенд на Vue: каталог, карточки товаров и корзина в браузере.
      </p>
      <p>
        Дальше вы сможете добавить сервер (например, Node.js или другой стек по заданию), подключить
        <strong>PostgreSQL</strong> и отдавать товары, заказы и пользователей через API вместо файла
        <code>src/data/products.js</code>.
      </p>

      <h2>Что уже есть во фронтенде</h2>
      <ul>
        <li>Главная страница с категориями и блоком «Популярное»</li>
        <li>Каталог с фильтром по категории и поиском по названию</li>
        <li>Страница товара и корзина (состояние через Pinia)</li>
      </ul>

      <p class="cta">
        <RouterLink to="/catalog" class="btn btn--primary">Открыть каталог</RouterLink>
      </p>
    </div>
  </div>
</template>

<style scoped>
.page {
  padding: 2rem 0 3rem;
  max-width: 42rem;
}

.page__title {
  margin: 0 0 1.25rem;
  font-size: 1.75rem;
}

.prose {
  line-height: 1.65;
  color: var(--color-text);
}

.prose p {
  margin: 0 0 1rem;
}

.prose h2 {
  margin: 1.75rem 0 0.75rem;
  font-size: 1.15rem;
}

.prose ul {
  margin: 0 0 1rem;
  padding-left: 1.25rem;
}

.prose li {
  margin-bottom: 0.35rem;
}

.prose code {
  font-size: 0.9em;
  padding: 0.15rem 0.4rem;
  border-radius: 6px;
  background: var(--color-bg-soft);
}

.cta {
  margin-top: 1.5rem;
}
</style>
