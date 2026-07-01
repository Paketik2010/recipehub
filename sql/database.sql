CREATE DATABASE IF NOT EXISTS recipehub CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
USE recipehub;

DROP VIEW IF EXISTS view_diet_recipes;
DROP VIEW IF EXISTS view_chicken_recipes;
DROP VIEW IF EXISTS view_fast_recipes;
DROP VIEW IF EXISTS view_low_calorie_recipes;
DROP VIEW IF EXISTS view_recipes_by_category;

DROP TABLE IF EXISTS feedback_messages;
DROP TABLE IF EXISTS blog_favorites;
DROP TABLE IF EXISTS favorites;
DROP TABLE IF EXISTS blog_posts;
DROP TABLE IF EXISTS collection_recipes;
DROP TABLE IF EXISTS collections;
DROP TABLE IF EXISTS recipe_diets;
DROP TABLE IF EXISTS recipe_ingredients;
DROP TABLE IF EXISTS ingredients;
DROP TABLE IF EXISTS recipes;
DROP TABLE IF EXISTS chefs;
DROP TABLE IF EXISTS diets;
DROP TABLE IF EXISTS categories;
DROP TABLE IF EXISTS users;

CREATE TABLE users (
    id INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
    name VARCHAR(100) NOT NULL,
    email VARCHAR(160) NOT NULL UNIQUE,
    password_hash VARCHAR(255) NOT NULL,
    role ENUM('user','admin') NOT NULL DEFAULT 'user',
    created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE categories (
    id INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
    name VARCHAR(80) NOT NULL,
    slug VARCHAR(80) NOT NULL UNIQUE
);

CREATE TABLE diets (
    id INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
    name VARCHAR(80) NOT NULL,
    slug VARCHAR(80) NOT NULL UNIQUE
);

CREATE TABLE chefs (
    id INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
    name VARCHAR(120) NOT NULL,
    bio TEXT NOT NULL,
    photo VARCHAR(255) NOT NULL
);

CREATE TABLE recipes (
    id INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
    user_id INT UNSIGNED NULL,
    title VARCHAR(180) NOT NULL,
    description TEXT NOT NULL,
    instructions TEXT NOT NULL,
    category_id INT UNSIGNED NOT NULL,
    chef_id INT UNSIGNED NOT NULL,
    cook_time SMALLINT UNSIGNED NOT NULL,
    calories SMALLINT UNSIGNED NOT NULL,
    servings TINYINT UNSIGNED NOT NULL DEFAULT 2,
    rating DECIMAL(2,1) NOT NULL DEFAULT 4.8,
    votes INT UNSIGNED NOT NULL DEFAULT 0,
    image VARCHAR(255) NOT NULL,
    created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT fk_recipes_user FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE SET NULL,
    CONSTRAINT fk_recipes_category FOREIGN KEY (category_id) REFERENCES categories(id) ON DELETE RESTRICT,
    CONSTRAINT fk_recipes_chef FOREIGN KEY (chef_id) REFERENCES chefs(id) ON DELETE RESTRICT
);

CREATE TABLE ingredients (
    id INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
    name VARCHAR(100) NOT NULL UNIQUE
);

CREATE TABLE recipe_ingredients (
    id INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
    recipe_id INT UNSIGNED NOT NULL,
    ingredient_id INT UNSIGNED NOT NULL,
    amount VARCHAR(100) NOT NULL,
    CONSTRAINT fk_recipe_ingredients_recipe FOREIGN KEY (recipe_id) REFERENCES recipes(id) ON DELETE CASCADE,
    CONSTRAINT fk_recipe_ingredients_ingredient FOREIGN KEY (ingredient_id) REFERENCES ingredients(id) ON DELETE CASCADE
);

CREATE TABLE recipe_diets (
    id INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
    recipe_id INT UNSIGNED NOT NULL,
    diet_id INT UNSIGNED NOT NULL,
    CONSTRAINT fk_recipe_diets_recipe FOREIGN KEY (recipe_id) REFERENCES recipes(id) ON DELETE CASCADE,
    CONSTRAINT fk_recipe_diets_diet FOREIGN KEY (diet_id) REFERENCES diets(id) ON DELETE CASCADE
);

CREATE TABLE collections (
    id INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
    title VARCHAR(160) NOT NULL,
    description TEXT NOT NULL,
    image VARCHAR(255) NOT NULL
);

CREATE TABLE collection_recipes (
    id INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
    collection_id INT UNSIGNED NOT NULL,
    recipe_id INT UNSIGNED NOT NULL,
    CONSTRAINT fk_collection_recipes_collection FOREIGN KEY (collection_id) REFERENCES collections(id) ON DELETE CASCADE,
    CONSTRAINT fk_collection_recipes_recipe FOREIGN KEY (recipe_id) REFERENCES recipes(id) ON DELETE CASCADE
);

CREATE TABLE blog_posts (
    id INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
    title VARCHAR(180) NOT NULL,
    content TEXT NOT NULL,
    author_id INT UNSIGNED NOT NULL,
    image VARCHAR(255) NOT NULL,
    created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT fk_blog_posts_author FOREIGN KEY (author_id) REFERENCES chefs(id) ON DELETE RESTRICT
);

CREATE TABLE favorites (
    id INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
    user_id INT UNSIGNED NOT NULL,
    recipe_id INT UNSIGNED NOT NULL,
    created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    UNIQUE KEY unique_favorite (user_id, recipe_id),
    CONSTRAINT fk_favorites_user FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
    CONSTRAINT fk_favorites_recipe FOREIGN KEY (recipe_id) REFERENCES recipes(id) ON DELETE CASCADE
);

CREATE TABLE blog_favorites (
    id INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
    user_id INT UNSIGNED NOT NULL,
    post_id INT UNSIGNED NOT NULL,
    created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    UNIQUE KEY unique_blog_favorite (user_id, post_id),
    CONSTRAINT fk_blog_favorites_user FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
    CONSTRAINT fk_blog_favorites_post FOREIGN KEY (post_id) REFERENCES blog_posts(id) ON DELETE CASCADE
);

CREATE TABLE feedback_messages (
  id INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  user_id INT UNSIGNED NULL,
  page_type VARCHAR(30) NOT NULL,
  page_id INT UNSIGNED NOT NULL DEFAULT 0,
  name VARCHAR(100) NOT NULL,
  email VARCHAR(120) NOT NULL,
  subject VARCHAR(160) NOT NULL,
  message TEXT NOT NULL,
  rating TINYINT UNSIGNED NOT NULL DEFAULT 5,
  created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT fk_feedback_messages_user FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE SET NULL
);


INSERT INTO users (name, email, password_hash, role) VALUES
('Алексей', 'alex@example.com', SHA2('123456', 256), 'user'),
('Администратор', 'admin@example.com', SHA2('admin123', 256), 'admin');

INSERT INTO categories (name, slug) VALUES
('Завтрак','breakfast'),
('Обед','lunch'),
('Ужин','dinner'),
('Супы','soups'),
('Салаты','salads');

INSERT INTO diets (name, slug) VALUES
('Низкокалорийная','low-calorie'),
('Белковая','protein'),
('Вегетарианская','vegetarian'),
('Без сахара','sugar-free'),
('Домашняя','home');

INSERT INTO chefs (name, bio, photo) VALUES
('Анна Морозова','Автор простых и чётких рецептов. Пишет коротко, показывает по шагам и отвечает без лишнего шума.','assets/content_ascii/article_img_01.png'),
('Иван Соколов','Шеф-повар, который собирает быстрые ужины и домашние блюда без сложных ингредиентов.','assets/chef.png'),
('Мария Лебедева','Автор подборок для завтраков, салатов и лёгких блюд.','assets/content_ascii/author_img_01.png'),
('Олег Павлов','Готовит супы, крупы и спокойные домашние обеды.','assets/content_ascii/chefs_img_01.png'),
('Екатерина Орлова','Собирает лёгкие салаты и низкокалорийные блюда.','assets/content_ascii/chefs_img_02.png'),
('Никита Волков','Автор быстрых рецептов для студентов и занятых людей.','assets/content_ascii/chefs_img_03.png');

INSERT INTO recipes (user_id, title, description, instructions, category_id, chef_id, cook_time, calories, servings, rating, votes, image) VALUES
(1,'Паста с томатами и базиликом','Быстрый ужин из пасты, томатов и зелени.','Отварите пасту. Обжарьте чеснок и томаты. Смешайте с пастой, добавьте базилик и сыр.',3,1,25,430,2,4.8,126,'assets/pasta.png'),
(NULL,'Салат с курицей и овощами','Лёгкий салат с курицей, овощами и простой заправкой.','Обжарьте курицу. Нарежьте овощи. Смешайте всё с соусом и подайте.',2,2,30,360,2,4.7,98,'assets/salad.png'),
(NULL,'Тыквенный крем-суп','Нежный суп на ужин или обед.','Запеките тыкву. Пробейте блендером с бульоном. Добавьте специи и зелень.',4,1,35,280,3,4.9,204,'assets/soup.png'),
(NULL,'Завтрак с яйцом и зеленью','Простой завтрак на каждый день.','Поджарьте яйцо. Добавьте зелень, хлеб и овощи.',1,3,12,300,1,4.6,54,'assets/breakfast.png'),
(NULL,'Овощной боул','Низкокалорийный боул с овощами и нутом.','Нарежьте овощи, добавьте нут, зелень и лёгкую заправку.',5,3,20,330,2,4.8,74,'assets/content_ascii/article_img_02.png'),
(NULL,'Рис с курицей','Сытное блюдо для обеда.','Отварите рис. Обжарьте курицу и овощи. Смешайте и прогрейте.',2,2,40,520,3,4.5,61,'assets/content_ascii/recipe_img_04.png'),
(NULL,'Сырники','Быстрый завтрак из творога и яйца.','Смешайте творог, яйцо и немного муки. Обжарьте до румяности.',1,6,25,280,2,4.7,88,'assets/content_ascii/recipe_img_02.png'),
(NULL,'Куриный суп с зеленью','Домашний суп с курицей и овощами.','Сварите бульон, добавьте овощи и зелень, подайте горячим.',4,4,45,390,4,4.6,73,'assets/content_ascii/recipe_img_03.png'),
(NULL,'Греческий салат','Свежий салат с овощами и лёгкой заправкой.','Нарежьте овощи, добавьте сыр и масло, перемешайте.',5,5,15,240,2,4.8,92,'assets/salad-small.png'),
(NULL,'Омлет с овощами','Быстрый белковый завтрак.','Взбейте яйца, добавьте овощи и приготовьте на сковороде.',1,6,14,260,1,4.5,47,'assets/article-products.png');

INSERT INTO ingredients (name) VALUES
('паста'),('томат'),('базилик'),('курица'),('огурец'),('тыква'),('рис'),('нут'),('зелень'),('яйцо');

INSERT INTO recipe_ingredients (recipe_id, ingredient_id, amount) VALUES
(1,1,'240 г'),(1,2,'3 шт'),(1,3,'по вкусу'),
(2,4,'200 г'),(2,5,'2 шт'),(2,9,'по вкусу'),
(3,6,'500 г'),(3,9,'по вкусу'),
(4,10,'2 шт'),(4,9,'по вкусу'),
(5,8,'150 г'),(5,2,'2 шт'),(5,9,'по вкусу'),
(6,4,'250 г'),(6,7,'180 г'),
(7,10,'1 шт'),(8,4,'220 г'),(8,9,'по вкусу'),
(9,5,'2 шт'),(10,10,'2 шт');

INSERT INTO recipe_diets (recipe_id, diet_id) VALUES
(2,1),(2,2),(3,1),(4,5),(5,1),(5,3),(6,2),(7,2),(8,5),(9,1),(9,3),(10,2),(10,5);

INSERT INTO collections (title, description, image) VALUES
('Быстрый ужин','Блюда, которые можно приготовить после учёбы или работы.','assets/hero.jpg'),
('Низкая калорийность','Рецепты до 400 ккал для лёгкого питания.','assets/salad-small.png'),
('Завтраки на неделю','Идеи для спокойного утра.','assets/breakfast.png'),
('Блюда с курицей','Подборка сытных рецептов с курицей.','assets/chef.png'),
('Супы на каждый день','Домашние супы для обеда и ужина.','assets/soup.png'),
('Салаты и боулы','Лёгкие салаты, боулы и овощные блюда.','assets/content_ascii/article_img_02.png');

INSERT INTO collection_recipes (collection_id, recipe_id) VALUES
(1,1),(1,3),(1,7),(2,2),(2,5),(2,9),(2,10),
(3,4),(3,7),(3,10),(4,2),(4,6),(4,8),(5,3),(5,8),(6,5),(6,9);

INSERT INTO blog_posts (title, content, author_id, image) VALUES
('Как собрать ужин из того, что есть дома','Иногда ужин нужен не по рецепту, а по ситуации. Сначала выберите основу: пасту, рис, картофель или крупу. Потом добавьте один яркий акцент: соус, зелень, сыр или обжаренные овощи.',1,'assets/content_ascii/article_img_02.png'),
('Как хранить продукты без суеты','Разделите продукты по срокам хранения и держите базовые ингредиенты под рукой. Это помогает быстрее собирать блюда.',2,'assets/article-products.png'),
('Лёгкие блюда на неделю','Планируйте не сложные рецепты, а понятные заготовки: крупы, овощи, белок и соусы.',3,'assets/salad.png'),
('Как выбрать быстрый ужин','Смотрите на время, основу блюда и количество шагов. Так проще выбрать рецепт после рабочего дня.',6,'assets/hero.jpg'),
('Почему супы удобны для недели','Суп можно приготовить заранее, разделить на порции и быстро разогреть.',4,'assets/soup.png'),
('Как собрать низкокалорийный салат','Берите овощи, белок и лёгкую заправку. Калорийность проще контролировать без сложных расчётов.',5,'assets/salad-small.png');

INSERT INTO favorites (user_id, recipe_id) VALUES
(1,1),(1,3),(1,5);

INSERT INTO blog_favorites (user_id, post_id) VALUES
(1,1),(1,3);


INSERT INTO feedback_messages (user_id, page_type, page_id, name, email, subject, message, rating) VALUES
(1,'recipe',1,'Алексей','alex@example.com','Вопрос по рецепту','Можно заменить базилик другой зеленью?',5),
(1,'article',1,'Алексей','alex@example.com','Спасибо за статью','Материал помог собрать быстрый ужин.',5);

CREATE VIEW view_recipes_by_category AS
SELECT r.id, r.title, c.name AS category_name, r.calories, r.cook_time
FROM recipes r
JOIN categories c ON c.id = r.category_id;

CREATE VIEW view_low_calorie_recipes AS
SELECT id, title, calories, cook_time
FROM recipes
WHERE calories <= 400;

CREATE VIEW view_fast_recipes AS
SELECT id, title, cook_time, calories
FROM recipes
WHERE cook_time <= 30;

CREATE VIEW view_chicken_recipes AS
SELECT DISTINCT r.id, r.title, i.name AS ingredient_name, r.cook_time
FROM recipes r
JOIN recipe_ingredients ri ON ri.recipe_id = r.id
JOIN ingredients i ON i.id = ri.ingredient_id
WHERE i.name LIKE '%курица%';

CREATE VIEW view_diet_recipes AS
SELECT r.id, r.title, d.name AS diet_name, r.calories, r.cook_time
FROM recipes r
JOIN recipe_diets rd ON rd.recipe_id = r.id
JOIN diets d ON d.id = rd.diet_id;
