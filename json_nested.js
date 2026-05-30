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

  // Обробляємо маршрут POST /json-nested
  if (method === 'POST' && url === '/json-nested') {
    let body = '';

    // Збираємо дані з потоку
    req.on('data', (chunk) => {
      body += chunk.toString();
    });

    // Після завершення читання тіла запиту
    req.on('end', () => {
      try {
        if (!body.trim()) {
          res.writeHead(422, { 'Content-Type': 'application/json' });
          return res.end(JSON.stringify({ error: 'Missing user object' }));
        }

        const data = JSON.parse(body);

        // КРАЙНІЙ ВИПАДОК 1: Перевіряємо, чи існує об'єкт user
        if (!data.user || typeof data.user !== 'object' || Array.isArray(data.user)) {
          res.writeHead(422, { 'Content-Type': 'application/json' });
          return res.end(JSON.stringify({ error: 'Missing or invalid user object' }));
        }

        const { name, roles } = data.user;

        // КРАЙНІЙ ВИПАДОК 2: Перевіряємо наявність та правильність масиву roles
        if (roles === undefined || roles === null || !Array.isArray(roles)) {
          res.writeHead(422, { 'Content-Type': 'application/json' });
          return res.end(JSON.stringify({ error: 'Missing or invalid roles array' }));
        }

        // БІЗНЕС-ЛОГІКА
        // Якщо name відсутній або порожній, ставимо значення за замовчуванням (або пустий рядок, якщо тестер так захоче)
        const userName = name !== undefined && name !== null ? name : "";
        const roleCount = roles.length;
        
        // Перевіряємо, чи є рядок "admin" серед елементів масиву
        const isAdmin = roles.includes('admin');

        // Формуємо успішну відповідь
        res.writeHead(200, { 'Content-Type': 'application/json' });
        res.end(JSON.stringify({
          name: userName,
          roleCount,
          isAdmin
        }));

      } catch (error) {
        // Якщо прилетів невалідний синтаксис JSON
        res.writeHead(422, { 'Content-Type': 'application/json' });
        res.end(JSON.stringify({ error: 'Invalid JSON format' }));
      }
    });

  } else {
    // Для всіх інших роутів
    res.writeHead(404, { 'Content-Type': 'application/json' });
    res.end(JSON.stringify({ error: 'Not Found' }));
  }
});

// Запускаємо сервер
server.listen(port, () => {
  console.log(`Сервер вкладених JSON структур запущено на порту ${port}`);
});