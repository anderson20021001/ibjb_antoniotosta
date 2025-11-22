import express from 'express';
import bcrypt from 'bcryptjs';
import { connectDatabase } from '../config/database.js';
import { generateToken } from '../middleware/auth.js';

const router = express.Router();

// Login
router.post('/login', async (req, res) => {
  try {
    const { email, password } = req.body;

    if (!email || !password) {
      return res.status(400).json({ error: 'Email e senha são obrigatórios' });
    }

    const conn = await connectDatabase();
    const [users] = await conn.execute(
      'SELECT id, nome, email, senha_hash, ativo FROM usuarios_admin WHERE email = ?',
      [email]
    );

    if (users.length === 0) {
      return res.status(401).json({ error: 'Credenciais inválidas' });
    }

    const user = users[0];

    if (!user.ativo) {
      return res.status(401).json({ error: 'Usuário inativo' });
    }

    const isValidPassword = await bcrypt.compare(password, user.senha_hash);
    if (!isValidPassword) {
      return res.status(401).json({ error: 'Credenciais inválidas' });
    }

    // Atualiza último acesso
    await conn.execute(
      'UPDATE usuarios_admin SET ultimo_acesso = NOW() WHERE id = ?',
      [user.id]
    );

    const token = generateToken(user.id);

    res.json({
      message: 'Login realizado com sucesso',
      token,
      user: {
        id: user.id,
        nome: user.nome,
        email: user.email
      }
    });
  } catch (error) {
    console.error('Erro no login:', error);
    res.status(500).json({ error: 'Erro interno do servidor' });
  }
});

// Verificar token
router.get('/verify', async (req, res) => {
  try {
    const authHeader = req.headers['authorization'];
    const token = authHeader && authHeader.split(' ')[1];

    if (!token) {
      return res.status(401).json({ error: 'Token não fornecido' });
    }

    const jwt = await import('jsonwebtoken');
    const JWT_SECRET = process.env.JWT_SECRET || 'ibjb_biblioteca_secret_key_2024';
    
    const decoded = jwt.default.verify(token, JWT_SECRET);
    
    const conn = await connectDatabase();
    const [users] = await conn.execute(
      'SELECT id, nome, email FROM usuarios_admin WHERE id = ? AND ativo = TRUE',
      [decoded.userId]
    );

    if (users.length === 0) {
      return res.status(401).json({ error: 'Usuário não encontrado' });
    }

    res.json({ user: users[0] });
  } catch (error) {
    res.status(401).json({ error: 'Token inválido' });
  }
});

export default router;