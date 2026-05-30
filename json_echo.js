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

  // Перевіряємо метод POST та шлях /json-echo
  if (method === 'POST' && url === '/json-echo') {
    let body = '';

    // Об'єкт 'req' — це Readable Stream. Збираємо дані по шматочках (chunks):
    req.on('data', (chunk) => {
      body += chunk.toString();
    });

    // Коли всі дані успішно отримано (потік завершився):
    req.on('end', () => {
      // КРАЙНІЙ ВИПАДОК: Якщо тіло запиту взагалі порожнє
      if (!body.trim()) {
        res.writeHead(400, { 'Content-Type': 'application/json' });
        return res.end(JSON.stringify({ error: 'Missing body' }));
      }

      try {
        // Намагаємося розпарсити отриманий рядок у JSON-об'єкт
        const parsedJson = JSON.parse(body);

        // Якщо JSON валідний, повертаємо його назад (Ехо) із статусом 200
        res.writeHead(200, { 'Content-Type': 'application/json' });
        res.end(JSON.stringify(parsedJson));

      } catch (error) {
        // КРАЙНІЙ ВИПАДОК: Якщо прийшов невалідний JSON-формат (наприклад, зламані дужки)
        res.writeHead(400, { 'Content-Type': 'application/json' });
        res.end(JSON.stringify({ error: 'Invalid JSON' }));
      }
    });

  } else {
    // Обробка інших маршрутів
    res.writeHead(404, { 'Content-Type': 'application/json' });
    res.end(JSON.stringify({ error: 'Not Found' }));
  }
});

// Запускаємо сервер
server.listen(port, () => {
  console.log(`JSON Echo сервер запущено на порту ${port}`);
});