<script setup>
</script>

<template>
  <div class="container page">
    <h1 class="page__title">Контакты</h1>

    <div class="card">
      <p class="lead">
        Это учебный проект. Здесь можно разместить контакты магазина и информацию для связи.
      </p>

      <dl class="list">
        <div class="row">
          <dt>Телефон</dt>
          <dd><a href="tel:+79990000000">+7 (999) 000-00-00</a></dd>
        </div>
        <div class="row">
          <dt>Email</dt>
          <dd><a href="mailto:info@malyshok.local">info@malyshok.local</a></dd>
        </div>
        <div class="row">
          <dt>Адрес</dt>
          <dd>г. Ваш город, ул. Примерная, 1</dd>
        </div>
        <div class="row">
          <dt>График</dt>
          <dd>Пн–Пт 9:00–18:00</dd>
        </div>
      </dl>

      <div class="note">
        Позже, когда подключим сервер и PostgreSQL, можно будет добавить форму обратной связи и сохранение заявок.
      </div>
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

.card {
  padding: 1.25rem;
  border-radius: 16px;
  background: var(--color-surface);
  border: 1px solid var(--color-border);
  box-shadow: var(--shadow-sm);
}

.lead {
  margin: 0 0 1rem;
  color: var(--color-text-muted);
  line-height: 1.6;
}

.list {
  margin: 0 0 1rem;
}

.row {
  display: grid;
  grid-template-columns: 140px 1fr;
  gap: 0.75rem;
  padding: 0.6rem 0;
  border-top: 1px solid var(--color-border);
}

.row:first-child {
  border-top: none;
}

dt {
  font-weight: 600;
}

dd {
  margin: 0;
  color: var(--color-text-muted);
}

a {
  color: var(--color-primary-dark);
  text-decoration: none;
  font-weight: 600;
}

a:hover {
  text-decoration: underline;
}

.note {
  padding: 0.9rem 1rem;
  border-radius: 14px;
  background: var(--color-bg-soft);
  color: var(--color-text-muted);
  line-height: 1.6;
}

@media (max-width: 520px) {
  .row {
    grid-template-columns: 1fr;
    gap: 0.25rem;
  }
}
</style>
