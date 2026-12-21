
const express = require("express");
const fs = require("fs");
const path = require("path");

const app = express();

const logFile = path.join(__dirname, "logi.txt");

// Middleware 1: uporządkowany logger
app.use((req, res, next) => {
  const start = Date.now();

  res.on("finish", () => {
    const date = new Date().toLocaleString("sv-SE");
    const ip = req.ip;
    const method = req.method;
    const file = req.path;
    const status = res.statusCode;
    const duration = Date.now() - start;

    const log = `
      ============================================================
      DATA: ${date}
      IP: ${ip}
      METODA: ${method}
      PLIK: ${file}
      STATUS: ${status}
      CZAS ODPOWIEDZI: ${duration} ms
      ============================================================
    `;

    fs.appendFile(logFile, log, (err) => {
      if (err) {
        console.error("Błąd zapisu logu:", err);
      }
    });
  });

  console.log(req.method, req.url);
  next();
});

// Middleware 2: ukrywa tajny.html
app.use((req, res, next) => {
  req.hidden = "tajny.html";
  next();
});

// Trasa główna - lista plików
app.get("/", (req, res) => {
  const files = fs.readdirSync(path.join(__dirname, "www"))
    .filter(f => f !== req.hidden);

  res.send(`
    <h1>Pliki w /www</h1>
    <ul>
      ${files.map(f => `<li><a href="/${f}" target="_blank">${f}</a></li>`).join("")}
    </ul>
  `);
});

// Serwowanie plików z /www
app.use(express.static(path.join(__dirname, "www")));

app.listen(3000, () => console.log("http://localhost:3000"));
