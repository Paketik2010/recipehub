# RecipeHub

Веб-приложение для поиска рецептов, просмотра подборок, личного кабинета и работы с административной панелью.

## Структура проекта

```text
recipehub/
  index.html
  search.html
  collections.html
  chefs.html
  blog.html
  article.html
  recipe.html
  author.html
  profile.html

  admin/index.html

  css/style.css
  js/app.js
  js/admin.js

  server/config.php
  server/auth.php
  server/catalog.php
  server/recipes.php
  server/favorites.php
  server/blog_favorites.php
  server/profile.php
  server/admin.php
  server/foodish.php
  server/feedback.php

  sql/database.sql
  assets/
```

## Как запустить проект

1. Скопировать папку `recipehub` в `htdocs` XAMPP.
2. Запустить в XAMPP модули `Apache` и `MySQL`.
3. Создать базу данных `recipehub` через `phpMyAdmin`.
4. Импортировать файл `sql/database.sql`.
5. Проверить параметры подключения в `server/config.php`.
6. Открыть в браузере:
   `http://localhost/recipehub/index.html`

## Что реализовано

- главная страница с карточками рецептов и разделов;
- поиск рецептов с фильтрами;
- регистрация и авторизация пользователя;
- личный кабинет с избранными рецептами и статьями;
- административная панель для таблиц базы данных;
- операции добавления, изменения и удаления записей;
- вывод SQL-представлений;
- подключение внешнего API Foodish через `server/foodish.php`.
