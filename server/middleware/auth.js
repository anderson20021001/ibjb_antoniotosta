import jwt from 'jsonwebtoken';
import { connectDatabase } from '../config/database.js';

const JWT_SECRET = process.env.JWT_SECRET || 'ibjb_biblioteca_secret_key_2024';

export const authenticateToken = async (req, res, next) => {
  try {
    const authHeader = req.headers['authorization'];
    const token = authHeader && authHeader.split(' ')[1];

    if (!token) {
      return res.status(401).json({ error: 'Token de acesso requerido' });
    }

    const decoded = jwt.verify(token, JWT_SECRET);
    
    // Verifica se o usuário ainda existe e está ativo
    const conn = await connectDatabase();
    const [users] = await conn.execute(
      'SELECT id, nome, email, ativo FROM usuarios_admin WHERE id = ? AND ativo = TRUE',
      [decoded.userId]
    );

    if (users.length === 0) {
      return res.status(401).json({ error: 'Usuário não encontrado ou inativo' });
    }

    req.user = users[0];
    next();
  } catch (error) {
    if (error.name === 'JsonWebTokenError') {
      return res.status(403).json({ error: 'Token inválido' });
    }
    if (error.name === 'TokenExpiredError') {
      return res.status(403).json({ error: 'Token expirado' });
    }
    return res.status(500).json({ error: 'Erro interno do servidor' });
  }
};

export const generateToken = (userId) => {
  return jwt.sign({ userId }, JWT_SECRET, { expiresIn: '24h' });
};