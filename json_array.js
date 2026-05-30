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

  // Обробляємо маршрут POST /json-array
  if (method === 'POST' && url === '/json-array') {
    let body = '';

    // Збираємо шматочки даних (Stream)
    req.on('data', (chunk) => {
      body += chunk.toString();
    });

    // Після завершення отримання даних
    req.on('end', () => {
      try {
        if (!body.trim()) {
          res.writeHead(422, { 'Content-Type': 'application/json' });
          return res.end(JSON.stringify({ error: 'Missing numbers' }));
        }

        const data = JSON.parse(body);

        // 1. Перевіряємо, чи існує поле numbers та чи є воно масивом
        if (data.numbers === undefined || data.numbers === null || !Array.isArray(data.numbers)) {
          res.writeHead(422, { 'Content-Type': 'application/json' });
          return res.end(JSON.stringify({ error: 'Missing or invalid numbers array' }));
        }

        const arr = data.numbers;

        // КРАЙНІЙ ВИПАДОК 1: Порожній масив -> повертаємо нулі
        if (arr.length === 0) {
          res.writeHead(200, { 'Content-Type': 'application/json' });
          return res.end(JSON.stringify({ count: 0, sum: 0, average: 0 }));
        }

        // КРАЙНІЙ ВИПАДОК 2: Перевіряємо, чи всі елементи масиву є валідними числами
        const hasNonNumeric = arr.some(item => typeof item !== 'number' || isNaN(item));
        if (hasNonNumeric) {
          res.writeHead(422, { 'Content-Type': 'application/json' });
          return res.end(JSON.stringify({ error: 'Array contains non-numeric values' }));
        }

        // БІЗНЕС-ЛОГІКА: Рахуємо кількість, суму та середнє значення
        const count = arr.length;
        const sum = arr.reduce((acc, curr) => acc + curr, 0);
        const average = sum / count;

        // Повертаємо результат
        res.writeHead(200, { 'Content-Type': 'application/json' });
        res.end(JSON.stringify({ count, sum, average }));

      } catch (error) {
        // Захист від невалідного синтаксису JSON
        res.writeHead(422, { 'Content-Type': 'application/json' });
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
  console.log(`Сервер обробки JSON масивів запущено на порту ${port}`);
});