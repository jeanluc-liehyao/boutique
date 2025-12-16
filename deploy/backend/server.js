const express = require('express');
const cors = require('cors');
const fs = require('fs');
const path = require('path');

const app = express();
const port = 3001;

app.use(cors());
app.use(express.json());

// Chemin vers le fichier JSON des produits
const PRODUCTS_FILE = path.join(__dirname, 'products.json');
// Chemin vers le fichier JSON des utilisateurs
const USERS_FILE = path.join(__dirname, 'users.json');

const bcrypt = require("bcrypt");

// 🔹 Lire les produits depuis le fichier à chaque requête
function readProducts() {
  try {
    const raw = fs.readFileSync(PRODUCTS_FILE, 'utf8');
    return JSON.parse(raw);
  } catch (err) {
    console.error('Erreur lecture products.json :', err);
    return [];
  }
}

// 🔹 Écrire les produits dans le fichier
function writeProducts(products) {
  try {
    fs.writeFileSync(PRODUCTS_FILE, JSON.stringify(products, null, 2), 'utf8');
  } catch (err) {
    console.error('Erreur écriture products.json :', err);
  }
}

// ---------- UTIL USERS ----------
function readUsers() {
  try {
    const raw = fs.readFileSync(USERS_FILE, 'utf8');
    return JSON.parse(raw);
  } catch (err) {
    console.error('Erreur lecture users.json :', err);
    return [];
  }
}

// =======================
//   ROUTE LOGIN
// =======================
app.post('/login', async (req, res) => {
  const { email, password } = req.body;

  if (!email || !password) {
    return res.status(400).json({ ok: false, message: "email et password sont obligatoires" });
  }

  const users = readUsers();
  const user = users.find(u => u.email === email);

  if (!user) {
    return res.status(401).json({ ok: false, message: "Email ou mot de passe invalide" });
  }

  const match = await bcrypt.compare(password, user.password);

  if (!match) {
    return res.status(401).json({ ok: false, message: "Email ou mot de passe invalide" });
  }

  return res.json({
    ok: true,
    user: { id: user.id, email: user.email, name: user.name }
  });
});

// =======================
//   ROUTES PRODUITS
// =======================
app.get('/products', (req, res) => {
  res.set('Cache-Control', 'no-store');
  const products = readProducts();
  res.json(products);
});

app.get('/products/:id', (req, res) => {
  res.set('Cache-Control', 'no-store');
  const products = readProducts();
  const id = Number(req.params.id);
  const product = products.find(p => p.id === id);

  if (!product) {
    return res.status(404).json({ error: 'Produit non trouvé' });
  }

  res.json(product);
});

app.post('/products', (req, res) => {
  const products = readProducts();
  const newProduct = req.body;

  if (!newProduct.name || typeof newProduct.price !== 'number') {
    return res.status(400).json({ error: 'name (string) et price (number) sont obligatoires' });
  }

  newProduct.id = products.length
    ? Math.max(...products.map(p => p.id)) + 1
    : 1;

  products.push(newProduct);
  writeProducts(products);

  res.status(201).json(newProduct);
});

// =======================
//   ROUTES PANIER
// =======================
app.get('/cart/:userId', (req, res) => {
  const users = readUsers();
  const user = users.find(u => u.id === Number(req.params.userId));

  if (!user) {
    return res.status(404).json({ ok: false, message: "Utilisateur non trouvé" });
  }

  res.json({ ok: true, cart: user.cart || [] });
});

app.post('/cart/:userId', (req, res) => {
  const users = readUsers();
  const user = users.find(u => u.id === Number(req.params.userId));

  if (!user) {
    return res.status(404).json({ ok: false, message: "Utilisateur non trouvé" });
  }

  user.cart = req.body.cart || [];
  fs.writeFileSync(USERS_FILE, JSON.stringify(users, null, 2));

  res.json({ ok: true, cart: user.cart });
});

// =======================
//   SERVIR LE FRONTEND
// =======================
app.use(express.static(path.join(__dirname, "../frontend")));

// =======================
//   LANCEMENT DU SERVEUR
// =======================
app.listen(port, () => {
  console.log("API running on http://localhost:" + port);
});