# COLDBEV — конструктор айсбергів та тір-листів

Навчальний вебпроєкт (лабораторні роботи 1–8). Статичний сайт без бекенду: HTML + Tailwind CSS + трохи JavaScript.

## Сторінки
- `index.html` — лендинг (ЛР №7).
- `iceberg.html` — редактор айсбергів (ЛР №8): рівні, пункти з посиланнями й описом, кольорові маркери та символи-бейджі, сайдбар із фото й текстом для кожного рівня, експорт у PNG і JSON, автозбереження в браузері (localStorage).

## Структура
```
index.html          лендинг
iceberg.html        редактор айсбергів
js/iceberg.js       логіка редактора
css/tailwind.css    зібраний Tailwind (комітиться, щоб сайт працював без збірки)
css/custom-styles.css  кілька правил, яких не вміють утиліти
assets/             логотип, іконки, банер
input.css, tailwind.config.js   вхід і конфіг збірки Tailwind
```

## Збірка стилів
Після зміни класів у `index.html`, `iceberg.html` або `js/iceberg.js`:

```
npx tailwindcss@3 -c tailwind.config.js -i input.css -o css/tailwind.css --minify
```

## Запуск
Відкрити `index.html` у браузері. Окремий сервер не потрібен.


## Живі посилання
- GitHub Pages: https://kenz-kay.github.io/Coldbev/
- Netlify: https://github-coldbev.netlify.app/

- kenz-kay
