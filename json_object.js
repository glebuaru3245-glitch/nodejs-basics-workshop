const http = require('http');

// Отримуємо порт із аргументів командного рядка
const port = process.argv[2];

if (!port) {
  console.error('Будь ласка, вкажіть порт як аргумент!');
  process.exit(1);
}

// Створюємо HTTP-сервер
const server = http.createServer((req, res) => {
  const { method, url } = req;

  // Обробляємо маршрут POST /json-object
  if (method === 'POST' && url === '/json-object') {
    let body = '';

    // Збираємо шматочки даних (Stream) у рядок
    req.on('data', (chunk) => {
      body += chunk.toString();
    });

    // Після завершення отримання даних
    req.on('end', () => {
      try {
        // Якщо тіло запиту взагалі порожнє, це автоматично вважається помилкою валідації полів
        if (!body.trim()) {
          res.writeHead(422, { 'Content-Type': 'application/json' });
          return res.end(JSON.stringify({ error: 'Missing properties' }));
        }

        const data = JSON.parse(body);

        // Деструктуризуємо потрібні властивості
        const { name, age } = data;

        // ВАЛІДАЦІЯ КРАЙНІХ ВИПАДКІВ (EDGE CASES)
        // 1. Перевіряємо відсутність name (null, undefined або пустий рядок)
        if (name === undefined || name === null || name === '') {
          res.writeHead(422, { 'Content-Type': 'application/json' });
          return res.end(JSON.stringify({ error: 'Missing name' }));
        }

        // 2. Перевіряємо відсутність age
        if (age === undefined || age === null) {
          res.writeHead(422, { 'Content-Type': 'application/json' });
          return res.end(JSON.stringify({ error: 'Missing age' }));
        }

        // 3. Перевіряємо, чи є age саме числом
        if (typeof age !== 'number' || isNaN(age)) {
          res.writeHead(422, { 'Content-Type': 'application/json' });
          return res.end(JSON.stringify({ error: 'Age is not a number' }));
        }

        // БІЗНЕС-ЛОГІКА
        const greeting = `Hello ${name}`;
        const isAdult = age >= 18;

        // Формуємо успішну відповідь з кодом 200
        res.writeHead(200, { 'Content-Type': 'application/json' });
        res.end(JSON.stringify({ greeting, isAdult }));

      } catch (error) {
        // Якщо сам JSON зламаний (наприклад, синтаксична помилка), повертаємо 400 або 422.
        // Зазвичай за замовчуванням для невалідного синтаксису JSON дають 400, 
        // але якщо утиліта пошле пусті дані, ми вже підстрахувалися вище.
        res.writeHead(400, { 'Content-Type': 'application/json' });
        res.end(JSON.stringify({ error: 'Invalid JSON format' }));
      }
    });

  } else {
    // Всі інші маршрути
    res.writeHead(404, { 'Content-Type': 'application/json' });
    res.end(JSON.stringify({ error: 'Not Found' }));
  }
});

// Запускаємо сервер
server.listen(port, () => {
  console.log(`Сервер обробки JSON об'єктів запущено на порту ${port}`);
});