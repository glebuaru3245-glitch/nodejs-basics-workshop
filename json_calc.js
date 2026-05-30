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

  // Обробляємо маршрут POST /json-calc
  if (method === 'POST' && url === '/json-calc') {
    let body = '';

    // Збираємо шматочки даних (Stream)
    req.on('data', (chunk) => {
      body += chunk.toString();
    });

    // Після повного отримання тіла запиту
    req.on('end', () => {
      try {
        if (!body.trim()) {
          res.writeHead(422, { 'Content-Type': 'application/json' });
          return res.end(JSON.stringify({ error: 'Missing fields' }));
        }

        const data = JSON.parse(body);
        const { a, b, operation } = data;

        // КРАЙНІЙ ВИПАДОК 1: Перевірка на відсутність обов'язкових полів (Missing fields -> 422)
        if (a === undefined || b === undefined || operation === undefined || a === null || b === null) {
          res.writeHead(422, { 'Content-Type': 'application/json' });
          return res.end(JSON.stringify({ error: 'Missing fields' }));
        }

        // Перевіряємо, чи є 'a' та 'b' числами
        if (typeof a !== 'number' || typeof b !== 'number' || isNaN(a) || isNaN(b)) {
          res.writeHead(422, { 'Content-Type': 'application/json' });
          return res.end(JSON.stringify({ error: 'Fields a and b must be valid numbers' }));
        }

        // КРАЙНІЙ ВИПАДОК 2: Валідація назви операції (Invalid operation -> 400)
        const validOperations = ['add', 'subtract', 'multiply', 'divide'];
        if (!validOperations.includes(operation)) {
          res.writeHead(400, { 'Content-Type': 'application/json' });
          return res.end(JSON.stringify({ error: 'Invalid operation' }));
        }

        // КРАЙНІЙ ВИПАДОК 3: Ділення на нуль (Division by zero -> 400)
        if (operation === 'divide' && b === 0) {
          res.writeHead(400, { 'Content-Type': 'application/json' });
          return res.end(JSON.stringify({ error: 'Division by zero' }));
        }

        // БІЗНЕС-ЛОГІКА: Виконання математичної операції
        let result;
        switch (operation) {
          case 'add':
            result = a + b;
            break;
          case 'subtract':
            result = a - b;
            break;
          case 'multiply':
            result = a * b;
            break;
          case 'divide':
            result = a / b;
            break;
        }

        // Успішна відповідь зі статусом 200
        res.writeHead(200, { 'Content-Type': 'application/json' });
        res.end(JSON.stringify({ result }));

      } catch (error) {
        // Захист від невалідного синтаксису JSON
        res.writeHead(400, { 'Content-Type': 'application/json' });
        res.end(JSON.stringify({ error: 'Invalid JSON' }));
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
  console.log(`Калькулятор запущено на порту ${port}`);
});json_nested.js