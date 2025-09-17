const express = require("express");
const path = require("path");
const fs = require("fs");

const app = express();
const PORT = process.env.PORT || 3000;
const HOST = "0.0.0.0";

app.use(express.json());
app.use(express.urlencoded({ extended: true }));
app.use("/", express.static(path.join(__dirname, "public")));

// Arquivos JSON
const DATA_FILE = path.join(__dirname, "data", "keys.json");
const HISTORY_FILE = path.join(__dirname, "data", "history.json");

// Funções utilitárias
function loadData(file) {
  if (!fs.existsSync(file)) return [];
  return JSON.parse(fs.readFileSync(file));
}

function saveData(file, data) {
  fs.writeFileSync(file, JSON.stringify(data, null, 2));
}

// API para cadastro de chaves
app.get("/api/keys", (req, res) => {
  res.json(loadData(DATA_FILE));
});

app.post("/api/keys", (req, res) => {
  const keys = loadData(DATA_FILE);
  const history = loadData(HISTORY_FILE);

  const newKey = {
    id: Date.now(),
    name: req.body.name,
    user: req.body.user,
    status: "emprestada",
    date: new Date().toLocaleString("pt-BR")
  };

  keys.push(newKey);
  history.push({ ...newKey, action: "RETIRADA" });

  saveData(DATA_FILE, keys);
  saveData(HISTORY_FILE, history);

  res.json({ success: true, key: newKey });
});

// API para devolução
app.post("/api/keys/:id/return", (req, res) => {
  const keys = loadData(DATA_FILE);
  const history = loadData(HISTORY_FILE);
  const id = parseInt(req.params.id);

  const key = keys.find(k => k.id === id);
  if (key) {
    key.status = "devolvida";
    key.returnDate = new Date().toLocaleString("pt-BR");

    history.push({ ...key, action: "DEVOLUÇÃO" });

    saveData(DATA_FILE, keys);
    saveData(HISTORY_FILE, history);

    res.json({ success: true, key });
  } else {
    res.status(404).json({ success: false, message: "Chave não encontrada" });
  }
});

// API histórico
app.get("/api/history", (req, res) => {
  res.json(loadData(HISTORY_FILE));
});

app.listen(PORT, HOST, () => {
  console.log(`Servidor rodando em http://${HOST}:${PORT}`);
});
