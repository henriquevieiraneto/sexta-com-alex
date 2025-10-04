import express from "express";
import mysql from "mysql2";

const app = express();
app.use(express.json());

// Conexão com banco de dados MySQL
const db = mysql.createConnection({
  host: "localhost",
  user: "root",       // seu usuário do MySQL
  password: "senai", // troque pela sua senha
  database: "desafio_login"
});

// ✅ Testar conexão logo no início
db.connect(err => {
  if (err) {
    console.error("Erro ao conectar no banco:", err);
  } else {
    console.log("✅ Conectado ao MySQL!");
  }
});

// 🔹 Endpoint: registrar usuário
app.post("/registrar", (req, res) => {
  const { nome, email, senha, idade } = req.body;

  if (!nome || !email || !senha || !idade) {
    return res.status(400).json({ erro: "Preencha todos os campos!" });
  }

  const sql = "INSERT INTO usuarios (nome, email, senha, idade) VALUES (?, ?, ?, ?)";
  db.query(sql, [nome, email, senha, idade], (err, result) => {
    if (err) {
      if (err.code === "ER_DUP_ENTRY") {
        return res.status(400).json({ erro: "Este email já está cadastrado!" });
      }
      console.error(err);
      return res.status(500).json({ erro: "Erro ao registrar usuário" });
    }
    res.status(201).json({ mensagem: "Usuário registrado com sucesso!" });
  });
});

// 🔹 Endpoint: login
app.post("/login", (req, res) => {
  const { email, senha } = req.body;

  if (!email || !senha) {
    return res.status(400).json({ erro: "Informe email e senha!" });
  }

  const sql = "SELECT * FROM usuarios WHERE email=? AND senha=?";
  db.query(sql, [email, senha], (err, results) => {
    if (err) {
      console.error(err);
      return res.status(500).json({ erro: "Erro no servidor" });
    }

    if (results.length > 0) {
      res.json({ mensagem: "Login realizado com sucesso!", usuario: results[0] });
    } else {
      res.status(401).json({ erro: "Email ou senha incorretos!" });
    }
  });
});

// 🔹 Subir servidor
const PORT = 3000;
app.listen(PORT, () => {
  console.log(`🚀 Servidor rodando na porta ${PORT}`);
});
