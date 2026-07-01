const api = {
  catalog: './server/catalog.php',
  recipes: './server/recipes.php',
  profile: './server/profile.php',
  auth: './server/auth.php',
  favorites: './server/favorites.php',
  blogFavorites: './server/blog_favorites.php',
  feedback: './server/feedback.php',
  foodish: './server/foodish.php'
};

function qs(selector, parent = document) {
  return parent.querySelector(selector);
}

function qsa(selector, parent = document) {
  return Array.from(parent.querySelectorAll(selector));
}

function clearText(text) {
  return String(text ?? '').replace(/[&<>'"]/g, function (char) {
    return {
      '&': '&amp;',
      '<': '&lt;',
      '>': '&gt;',
      "'": '&#39;',
      '"': '&quot;'
    }[char];
  });
}

function imagePath(path, fallback = './assets/pasta.png') {
  if (!path) return fallback;
  path = String(path);
  if (path.startsWith('http') || path.startsWith('./')) return path;
  return './' + path;
}

async function getJson(url) {
  const response = await fetch(url, { credentials: 'same-origin' });
  return response.json();
}

function makeHeart(item, type = 'recipe') {
  const active = Number(item.is_favorite || 0) === 1;
  const idName = type === 'post' ? 'postId' : 'recipeId';
  const id = item.id || 0;

  return `
    <button class="favorite-btn ${type === 'recipe' ? 'recipe-heart' : ''} ${active ? 'is-active' : ''}"
      type="button"
      data-${idName.replace(/[A-Z]/g, m => '-' + m.toLowerCase())}="${id}"
      aria-label="Добавить в избранное"
      aria-pressed="${active ? 'true' : 'false'}">
      <span class="heart-outline">♡</span><span class="heart-filled">♥</span>
    </button>`;
}

function recipeCard(recipe) {
  return `
    <article class="recipe-card card-border" data-card-link="./recipe.html?id=${recipe.id}" data-recipe-id="${recipe.id}">
      <img src="${imagePath(recipe.image)}" alt="${clearText(recipe.title)}">
      <h3>${clearText(recipe.title)}</h3>
      <p>${recipe.calories} ккал · ${recipe.cook_time} минут · ${clearText(recipe.category_name || 'рецепт')}</p>
      <div class="chips"><span>${recipe.cook_time} мин</span><span>${clearText(recipe.category_name || 'блюдо')}</span></div>
      ${makeHeart(recipe)}
    </article>`;
}

function searchCard(recipe) {
  return `
    <article class="search-card card-border" data-card-link="./recipe.html?id=${recipe.id}" data-recipe-id="${recipe.id}">
      <img src="${imagePath(recipe.image)}" alt="${clearText(recipe.title)}">
      <div class="search-card-body">
        <div>
          <h3>${clearText(recipe.title)}</h3>
          <p>${recipe.calories} ккал · ${recipe.cook_time} минут</p>
        </div>
        ${makeHeart(recipe)}
      </div>
    </article>`;
}

function setHeaderLogin() {
  getJson(api.profile).then(function (data) {
    qsa('.login').forEach(function (link) {
      link.style.display = data.ok ? 'none' : '';
    });
  }).catch(function () {});
}

function addAuthWindow() {
  if (qs('#authOverlay')) return;

  document.body.insertAdjacentHTML('beforeend', `
    <div class="auth-overlay" id="authOverlay" aria-hidden="true">
      <div class="auth-shell">
        <section class="auth-view auth-register is-active" data-auth-view="register">
          <div class="auth-visual-card">
            <img src="./assets/auth/auth-register.jpg" alt="Сохраняйте рецепты">
            <span class="auth-chip">Сохраняйте рецепты</span>
          </div>
          <form class="auth-form-card" data-auth-form="register">
            <h1>Регистрация</h1>
            <p>Создайте профиль и сохраняйте рецепты, коллекции и историю.</p>
            <label class="auth-field">Имя<input type="text" name="name" autocomplete="name"></label>
            <label class="auth-field">E-mail<input type="email" name="email" autocomplete="email"></label>
            <label class="auth-field">Пароль<input type="password" name="password" autocomplete="new-password"></label>
            <label class="auth-field">Повторите пароль<input type="password" name="password_repeat" autocomplete="new-password"></label>
            <button class="auth-submit" type="submit">Создать аккаунт</button>
            <div class="auth-switch">Уже есть аккаунт? <a href="#" data-auth-switch="login">Войти</a></div>
          </form>
        </section>
        <section class="auth-view auth-login" data-auth-view="login">
          <div class="auth-visual-card">
            <img src="./assets/auth/auth-login.jpg" alt="Новые рецепты">
            <span class="auth-chip">Новые рецепты</span>
          </div>
          <form class="auth-form-card" data-auth-form="login">
            <h1>Войти в аккаунт</h1>
            <p>Доступ к истории, избранному и личному кабинету.</p>
            <label class="auth-field">E-mail<input type="email" name="email" autocomplete="email"></label>
            <label class="auth-field">Пароль<input type="password" name="password" autocomplete="current-password"></label>
            <button class="auth-submit" type="submit">Войти</button>
            <div class="auth-switch">Ещё нет аккаунта? <a href="#" data-auth-switch="register">Регистрация</a></div>
          </form>
        </section>
      </div>
    </div>`);
}

function showAuth(type = 'register') {
  const overlay = qs('#authOverlay');
  if (!overlay) return;

  qsa('[data-auth-view]', overlay).forEach(function (view) {
    view.classList.toggle('is-active', view.dataset.authView === type);
  });

  overlay.classList.add('is-open');
  overlay.setAttribute('aria-hidden', 'false');
  document.body.classList.add('auth-locked');
}

function closeAuth() {
  const overlay = qs('#authOverlay');
  if (!overlay) return;
  overlay.classList.remove('is-open');
  overlay.setAttribute('aria-hidden', 'true');
  document.body.classList.remove('auth-locked');
}

function showFormMessage(form, text, ok = false) {
  qsa('.auth-error,.auth-success', form).forEach(function (item) {
    item.remove();
  });

  const message = document.createElement('div');
  message.className = ok ? 'auth-success' : 'auth-error';
  message.textContent = text;
  form.appendChild(message);
}

async function sendAuthForm(form) {
  const action = form.dataset.authForm;
  const email = qs('[name="email"]', form).value.trim();
  const password = qs('[name="password"]', form).value;

  if (!email || !password) {
    showFormMessage(form, 'Заполните email и пароль.');
    return;
  }

  if (!/^\S+@\S+\.\S+$/.test(email)) {
    showFormMessage(form, 'Введите корректный email.');
    return;
  }

  if (action === 'register') {
    const name = qs('[name="name"]', form).value.trim();
    const repeat = qs('[name="password_repeat"]', form).value;

    if (!name) {
      showFormMessage(form, 'Введите имя.');
      return;
    }

    if (password.length < 6) {
      showFormMessage(form, 'Пароль должен быть от 6 символов.');
      return;
    }

    if (password !== repeat) {
      showFormMessage(form, 'Пароли не совпадают.');
      return;
    }
  }

  const formData = new FormData(form);
  formData.append('action', action);

  try {
    const response = await fetch(api.auth, { method: 'POST', body: formData });
    const result = await response.json();

    if (!result.ok) {
      showFormMessage(form, result.message || 'Ошибка формы.');
      return;
    }

    showFormMessage(form, result.message || 'Готово.', true);
    setTimeout(function () {
      closeAuth();
      window.location.href = './profile.html';
    }, 400);
  } catch (error) {
    showFormMessage(form, 'Не удалось связаться с сервером.');
  }
}

function initAuth() {
  addAuthWindow();
  setHeaderLogin();
  window.RecipeHubAuth = { open: showAuth, close: closeAuth };
}

async function toggleFavorite(button) {
  const recipeCard = button.closest('[data-recipe-id]');
  const postCard = button.closest('[data-post-id]');
  const recipeId = button.dataset.recipeId || (recipeCard ? recipeCard.dataset.recipeId : '');
  const postId = button.dataset.postId || (postCard ? postCard.dataset.postId : '');

  if (!recipeId && !postId) {
    button.classList.toggle('is-active');
    return;
  }

  const active = button.classList.contains('is-active');
  const data = new FormData();
  data.append('action', active ? 'delete' : 'add');

  if (postId) data.append('post_id', postId);
  if (recipeId) data.append('recipe_id', recipeId);

  try {
    const response = await fetch(postId ? api.blogFavorites : api.favorites, { method: 'POST', body: data });
    const result = await response.json();

    if (!result.ok) {
      showAuth('login');
      return;
    }

    button.classList.toggle('is-active', !active);
    button.setAttribute('aria-pressed', !active ? 'true' : 'false');
  } catch (error) {
    alert('Сайт нужно открыть через localhost/XAMPP.');
  }
}

function cardClick(card, event) {
  if (event.target.closest('a, button, input, textarea, select, label')) return;
  window.location.href = card.dataset.cardLink;
}

async function loadHome() {
  const categoryBox = qs('[data-home-categories]');
  const recipeBox = qs('[data-home-recipes]');
  if (!categoryBox && !recipeBox) return;

  try {
    const catalog = await getJson(api.catalog + '?action=home');
    const recipes = await getJson(api.recipes);

    if (categoryBox) {
      const pictures = ['./assets/breakfast.png', './assets/salad-small.png', './assets/soup-small.png', './assets/article-products.png'];
      categoryBox.innerHTML = (catalog.categories || []).map(function (item, index) {
        return `
          <article class="popular-card card-border" data-card-link="./search.html?category=${encodeURIComponent(item.slug)}">
            <img src="${pictures[index % pictures.length]}" alt="${clearText(item.name)}">
            <div><h3>${clearText(item.name)}</h3><p>Рецепты из базы данных по выбранному разделу.</p></div>
          </article>`;
      }).join('');
    }

    if (recipeBox) {
      recipeBox.innerHTML = (recipes.recipes || []).slice(0, 9).map(recipeCard).join('');
      changeSomeImagesFromApi();
    }
  } catch (error) {
    if (recipeBox) recipeBox.innerHTML = '<div class="search-empty card-border">Карточки из БД работают через localhost/XAMPP.</div>';
  }
}

async function changeSomeImagesFromApi() {
  const images = qsa('[data-home-recipes] .recipe-card img').slice(0, 3);

  for (const img of images) {
    try {
      const data = await getJson(api.foodish);
      if (data.image) img.src = data.image;
    } catch (error) {}
  }
}

async function loadCollections() {
  const box = qs('[data-collections-list]');
  if (!box) return;

  try {
    const data = await getJson(api.catalog + '?action=collections');
    box.innerHTML = (data.collections || []).map(function (item) {
      return `
        <article class="collections-card card-border" data-card-link="./search.html?collection=${encodeURIComponent(item.title)}">
          <img src="${imagePath(item.image)}" alt="${clearText(item.title)}">
          <div class="collections-card-copy">
            <h2>${clearText(item.title)}</h2>
            <p>${clearText(item.description)}</p>
            <span>${item.recipes_count || 0} рецептов</span>
          </div>
        </article>`;
    }).join('');
    initTextSearch('.collections-search', '.collections-card');
  } catch (error) {
    box.innerHTML = '<div class="search-empty card-border">Коллекции из БД работают через localhost/XAMPP.</div>';
  }
}

async function loadChefs() {
  const box = qs('[data-chefs-list]');
  if (!box) return;

  try {
    const data = await getJson(api.catalog + '?action=chefs');
    box.innerHTML = (data.chefs || []).map(function (chef) {
      return `
        <article class="chef-card card-border" data-card-link="./author.html?id=${chef.id}">
          <img src="${imagePath(chef.photo, './assets/chef.png')}" alt="${clearText(chef.name)}">
          <h2>${clearText(chef.name)}</h2>
          <p class="chef-role">${chef.recipes_count || 0} рецептов</p>
          <p class="chef-desc">${clearText(chef.bio)}</p>
          <strong class="chef-rating">${chef.rating || '4.8'}</strong>
          <a class="chef-view" href="./author.html?id=${chef.id}">Смотреть</a>
        </article>`;
    }).join('');
    initTextSearch('.chefs-search', '.chef-card');
  } catch (error) {
    box.innerHTML = '<div class="search-empty card-border">Шеф-повара из БД работают через localhost/XAMPP.</div>';
  }
}

async function loadBlog() {
  const box = qs('[data-blog-list]');
  if (!box) return;

  try {
    const data = await getJson(api.catalog + '?action=blog');
    box.innerHTML = (data.posts || []).map(function (post) {
      const active = Number(post.is_favorite || 0) === 1;
      return `
        <article class="blog-card" data-card-link="./article.html?id=${post.id}" data-post-id="${post.id}">
          <img src="${imagePath(post.image, './assets/article-products.png')}" alt="${clearText(post.title)}">
          <h2>${clearText(post.title)}</h2>
          <p>${clearText(String(post.content || '').slice(0, 96))}...</p>
          <div class="tag-row"><span>${clearText(post.author_name || 'Автор')}</span></div>
          <button class="favorite-btn ${active ? 'is-active' : ''}" type="button" data-post-id="${post.id}" aria-label="Добавить статью в избранное" aria-pressed="${active ? 'true' : 'false'}"><span class="heart-outline">♡</span><span class="heart-filled">♥</span></button>
        </article>`;
    }).join('');
  } catch (error) {
    box.innerHTML = '<div class="search-empty card-border">Блог из БД работает через localhost/XAMPP.</div>';
  }
}

function initTextSearch(formSelector, cardSelector) {
  const form = qs(formSelector);
  if (!form || form.dataset.ready === '1') return;
  form.dataset.ready = '1';

  form.addEventListener('submit', function (event) {
    event.preventDefault();
    const input = qs('input', form);
    const value = input ? input.value.trim().toLowerCase() : '';

    qsa(cardSelector).forEach(function (card) {
      card.style.display = !value || card.textContent.toLowerCase().includes(value) ? '' : 'none';
    });
  });
}

function filterValue(name) {
  const item = qs(`[data-filter-select][data-filter="${name}"] [data-filter-value]`);
  return item ? item.textContent.trim() : '';
}

function setFilter(name, value) {
  const select = qs(`[data-filter-select][data-filter="${name}"]`);
  if (!select) return;

  const valueBox = qs('[data-filter-value]', select);
  if (valueBox) valueBox.textContent = value;

  qsa('.filter-options button', select).forEach(function (button) {
    button.classList.toggle('is-selected', button.dataset.value === value || button.textContent.trim() === value);
  });
}

function categoryParam(text) {
  if (!text || text.includes('Все')) return '';
  if (text.includes('Завтрак')) return 'breakfast';
  if (text.includes('Обед')) return 'lunch';
  if (text.includes('Ужин')) return 'dinner';
  if (text.includes('Суп')) return 'soups';
  if (text.includes('Салат')) return 'salads';
  return text;
}

function dietParam(text) {
  if (!text || text.includes('Без ограничений')) return '';
  if (text.includes('Без мяса')) return 'vegetarian';
  if (text.includes('Низкокалорий')) return 'low-calorie';
  if (text.includes('Без сахара')) return 'sugar-free';
  if (text.includes('ПП')) return 'home';
  return text;
}

function timeParam(text) {
  if (!text || text.includes('Не важно')) return '';
  if (text.includes('15')) return '15';
  if (text.includes('30')) return '30';
  if (text.includes('1 часа')) return '60';
  return '';
}

function caloriesParam(text) {
  if (!text || text.includes('Любая')) return '';
  if (text.includes('250')) return '250';
  if (text.includes('400')) return '400';
  if (text.includes('600')) return '600';
  return '';
}

function ingredientParam() {
  const input = qs('.search-line input');
  const text = input ? input.value.trim() : '';
  if (text) return text;

  const selected = filterValue('ingredients');
  if (!selected || selected.includes('Любые')) return '';
  if (selected.includes('Курица')) return 'курица';
  if (selected.includes('Паста')) return 'паста';
  if (selected.includes('Овощи')) return 'нут';
  if (selected.includes('Творог')) return 'яйцо';
  return selected.split(',')[0].trim();
}

function setSearchPanelHeight() {
  const panel = qs('.filter-panel');
  const results = qs('[data-search-results]');
  if (!panel || !results) return;

  if (window.innerWidth > 930) {
    panel.style.minHeight = results.offsetHeight + 'px';
  } else {
    panel.style.minHeight = '';
  }
}

async function loadSearch() {
  const box = qs('[data-search-results]');
  if (!box) return;

  const params = new URLSearchParams();
  const category = categoryParam(filterValue('category'));
  const diet = dietParam(filterValue('diet'));
  const time = timeParam(filterValue('time'));
  const calories = caloriesParam(filterValue('calories'));
  const ingredient = ingredientParam();
  const collection = filterValue('collection');

  if (category) params.set('category', category);
  if (diet) params.set('diet', diet);
  if (time) params.set('time', time);
  if (calories) params.set('calories', calories);
  if (ingredient) params.set('ingredient', ingredient);
  if (collection && !collection.includes('Все')) params.set('collection', collection);

  const full = qs('.results-full');
  if (full) {
    full.innerHTML = '';
    full.style.display = 'none';
  }

  box.innerHTML = '<div class="search-empty card-border">Идёт загрузка рецептов из базы...</div>';

  try {
    const data = await getJson(api.recipes + '?' + params.toString());
    const recipes = data.recipes || [];

    if (!data.ok || recipes.length === 0) {
      box.innerHTML = '<div class="search-empty card-border">Ничего не найдено. Измените фильтры.</div>';
      return;
    }

    box.innerHTML = recipes.slice(0, 9).map(searchCard).join('');

    if (full) {
      full.innerHTML = recipes.slice(9).map(searchCard).join('');
      full.style.display = recipes.length > 9 ? 'grid' : 'none';
    }

    setSearchPanelHeight();
  } catch (error) {
    box.innerHTML = '<div class="search-empty card-border">Поиск работает через localhost/XAMPP и импортированную БД.</div>';
  }
}

async function loadProfile() {
  const name = qs('[data-profile-name]');
  if (!name) return;

  try {
    const data = await getJson(api.profile);

    if (!data.ok) {
      name.textContent = 'Гость RecipeHub';
      showAuth('login');
      return;
    }

    name.textContent = data.user.name;
    const email = qs('[data-profile-email]');
    if (email) email.textContent = data.user.email;

    const stats = qsa('.profile-stats strong');
    if (stats[0]) stats[0].textContent = `${data.counts.favorite_recipes || 0} рецептов`;
    if (stats[1]) stats[1].textContent = `${data.counts.favorite_posts || 0} статей`;

    const recipesBox = qs('[data-favorite-recipes]');
    if (recipesBox) {
      const recipes = data.favorite_recipes || [];
      recipesBox.innerHTML = recipes.length ? recipes.map(function (item) {
        return `<a class="profile-strip-card" href="./recipe.html?id=${item.id}" data-recipe-id="${item.id}"><img src="${imagePath(item.image)}" alt="${clearText(item.title)}"></a>`;
      }).join('') : '<div class="profile-empty">Пока нет избранных рецептов.</div>';
    }

    const postsBox = qs('[data-favorite-posts]');
    if (postsBox) {
      const posts = data.favorite_posts || [];
      postsBox.innerHTML = posts.length ? posts.map(function (item) {
        return `
          <a class="profile-strip-card" href="./article.html?id=${item.id}" data-post-id="${item.id}">
            <img src="${imagePath(item.image, './assets/article-products.png')}" alt="${clearText(item.title)}">
            <img class="profile-author-avatar" src="${imagePath(item.author_photo, './assets/chefs/v254_1817.png')}" alt="${clearText(item.author_name || 'Автор')}">
          </a>`;
      }).join('') : '<div class="profile-empty">Пока нет избранных статей.</div>';
    }
  } catch (error) {}
}

function setStars(form, value) {
  const input = qs('[name="rating"]', form);
  if (input) input.value = value;

  qsa('[data-rate]', form).forEach(function (star) {
    star.classList.toggle('is-active', Number(star.dataset.rate) <= value);
  });
}

async function sendFeedback(form) {
  const result = qs('.feedback-result', form);
  const data = new FormData(form);

  if (result) {
    result.className = 'feedback-result';
    result.textContent = '';
  }

  if (!data.get('name') || !data.get('email') || !data.get('subject') || !data.get('message')) {
    if (result) {
      result.classList.add('is-error');
      result.textContent = 'Заполните все поля.';
    }
    return;
  }

  if (!/^\S+@\S+\.\S+$/.test(data.get('email'))) {
    if (result) {
      result.classList.add('is-error');
      result.textContent = 'Введите корректный email.';
    }
    return;
  }

  try {
    const response = await fetch(api.feedback, { method: 'POST', body: data });
    const json = await response.json();

    if (result) {
      result.classList.add(json.ok ? 'is-ok' : 'is-error');
      result.textContent = json.message || 'Готово';
    }

    if (json.ok) {
      form.reset();
      setStars(form, 5);
    }
  } catch (error) {
    if (result) {
      result.classList.add('is-error');
      result.textContent = 'Откройте сайт через localhost и проверьте MySQL.';
    }
  }
}

function initFilters() {
  qsa('[data-filter-select]').forEach(function (select) {
    const button = qs('.filter-select-btn', select);
    if (!button) return;

    button.addEventListener('click', function () {
      const isOpen = select.classList.toggle('is-open');
      button.setAttribute('aria-expanded', isOpen ? 'true' : 'false');

      qsa('[data-filter-select]').forEach(function (item) {
        if (item !== select) item.classList.remove('is-open');
      });
    });
  });
}

function readUrlFilters() {
  const url = new URLSearchParams(window.location.search);
  if (url.has('collection')) setFilter('collection', url.get('collection'));
  if (url.has('category')) setFilter('category', url.get('category'));
  if (url.has('diet')) setFilter('diet', url.get('diet'));
  if (url.has('ingredient')) {
    const input = qs('.search-line input');
    if (input) input.value = url.get('ingredient');
  }
}

document.addEventListener('DOMContentLoaded', function () {
  initAuth();
  initFilters();
  readUrlFilters();

  qsa('[data-feedback-form]').forEach(function (form) {
    setStars(form, 5);
  });

  loadHome();
  loadCollections();
  loadChefs();
  loadBlog();
  loadSearch();
  loadProfile();

  window.addEventListener('resize', setSearchPanelHeight);
});

document.addEventListener('click', function (event) {
  const favorite = event.target.closest('.favorite-btn');
  if (favorite) {
    event.preventDefault();
    event.stopPropagation();
    toggleFavorite(favorite);
    return;
  }

  const card = event.target.closest('[data-card-link]');
  if (card) {
    cardClick(card, event);
    return;
  }

  const login = event.target.closest('.login');
  if (login) {
    event.preventDefault();
    showAuth('register');
    return;
  }

  const profile = event.target.closest('.profile');
  if (profile) {
    event.preventDefault();
    window.location.href = './profile.html';
    return;
  }

  const switchLink = event.target.closest('[data-auth-switch]');
  if (switchLink) {
    event.preventDefault();
    showAuth(switchLink.dataset.authSwitch);
    return;
  }

  const overlay = qs('#authOverlay');
  if (overlay && event.target === overlay) closeAuth();

  const option = event.target.closest('.filter-options button');
  if (option) {
    const select = option.closest('[data-filter-select]');
    const name = select.dataset.filter;
    const value = option.dataset.value || option.textContent.trim();
    setFilter(name, value);
    select.classList.remove('is-open');
    setTimeout(loadSearch, 0);
    return;
  }

  const quick = event.target.closest('.quick-tags button');
  if (quick) {
    const text = quick.textContent.trim();
    if (text.includes('30')) setFilter('time', 'До 30 минут');
    if (text.includes('низкокалорий')) setFilter('calories', 'До 400 ккал');
    if (text.includes('ужин')) setFilter('category', 'Ужины');
    if (text.includes('без мяса')) setFilter('diet', 'Без мяса');
    loadSearch();
    return;
  }

  if (event.target.closest('.filter-submit')) {
    loadSearch();
    return;
  }

  const star = event.target.closest('[data-rate]');
  if (star) {
    const form = star.closest('[data-feedback-form]');
    if (form) setStars(form, Number(star.dataset.rate));
  }
});

document.addEventListener('submit', function (event) {
  const authForm = event.target.closest('[data-auth-form]');
  if (authForm) {
    event.preventDefault();
    sendAuthForm(authForm);
    return;
  }

  const searchForm = event.target.closest('.search-line');
  if (searchForm) {
    event.preventDefault();
    loadSearch();
    return;
  }

  const feedbackForm = event.target.closest('[data-feedback-form]');
  if (feedbackForm) {
    event.preventDefault();
    sendFeedback(feedbackForm);
  }
});

document.addEventListener('keydown', function (event) {
  if (event.key === 'Escape') closeAuth();
});
