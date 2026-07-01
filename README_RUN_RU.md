# RecipeHub — лабораторная работа №3

Структура сделана так, чтобы frontend оставался обычным HTML/CSS/JS, а backend был вынесен отдельно в папку `server`.

## Структура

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

  css/style.css
  js/app.js
  js/admin.js

  server/config.php
  server/auth.php
  server/recipes.php
  server/favorites.php
  server/profile.php
  server/admin.php
  server/foodish.php

  admin/index.html
  sql/database.sql
  assets/
```

## Как запустить

1. Скопировать папку проекта в `htdocs` в XAMPP.
2. В phpMyAdmin создать базу данных через импорт файла:
   `sql/database.sql`
3. Проверить настройки подключения в:
   `server/config.php`
4. Открыть сайт:
   `http://localhost/recipehub/index.html`

## Что реализовано

- HTML/CSS/JS страницы сайта.
- Окно регистрации и входа поверх текущей страницы.
- Backend для регистрации, входа, профиля, избранного.
- Поиск рецептов через `server/recipes.php`.
- Админ-панель `admin/index.html`.
- CRUD для таблиц через `server/admin.php`.
- Просмотр представлений базы данных.
- Foodish API через `server/foodish.php`.

## API

Используется Foodish API:
`https://foodish-api.com/api/`

На сайте API подключено через PHP-файл `server/foodish.php`, чтобы frontend обращался к своему backend, а backend получал случайное изображение еды.

API: изображения карточек рецептов дня на главной странице подгружаются через server/foodish.php, без отдельного лишнего блока.
