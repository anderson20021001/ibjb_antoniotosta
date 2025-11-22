import express from 'express';
import bcrypt from 'bcryptjs';
import { connectDatabase } from '../config/database.js';
import { authenticateToken } from '../middleware/auth.js';

const router = express.Router();

// Buscar todos os administradores
router.get('/', authenticateToken, async (req, res) => {
  try {
    const conn = await connectDatabase();
    const [rows] = await conn.execute(`
      SELECT id, nome, email, ativo, criado_em, ultimo_acesso
      FROM usuarios_admin
      ORDER BY nome
    `);

    res.json(rows);
  } catch (error) {
    console.error('Erro ao buscar administradores:', error);
    res.status(500).json({ error: 'Erro interno do servidor' });
  }
});

// Criar novo administrador
router.post('/', authenticateToken, async (req, res) => {
  try {
    const { nome, email, password } = req.body;

    if (!nome || !email || !password) {
      return res.status(400).json({ error: 'Nome, email e senha são obrigatórios' });
    }

    if (password.length < 6) {
      return res.status(400).json({ error: 'Senha deve ter pelo menos 6 caracteres' });
    }

    const hashedPassword = await bcrypt.hash(password, 10);
    const conn = await connectDatabase();

    const [result] = await conn.execute(
      'INSERT INTO usuarios_admin (nome, email, senha_hash) VALUES (?, ?, ?)',
      [nome, email, hashedPassword]
    );

    // Log da ação
    await conn.execute(
      'INSERT INTO logs (admin_id, acao, detalhes) VALUES (?, ?, ?)',
      [req.user.id, 'Criou administrador', `Novo admin: ${nome} (${email})`]
    );

    res.status(201).json({
      message: 'Administrador criado com sucesso',
      id: result.insertId
    });
  } catch (error) {
    if (error.code === 'ER_DUP_ENTRY') {
      return res.status(400).json({ error: 'Email já está em uso' });
    }
    console.error('Erro ao criar administrador:', error);
    res.status(500).json({ error: 'Erro interno do servidor' });
  }
});

// Atualizar administrador
router.put('/:id', authenticateToken, async (req, res) => {
  try {
    const { id } = req.params;
    const { nome, email, password, ativo } = req.body;

    const conn = await connectDatabase();
    
    const [existing] = await conn.execute('SELECT nome, email FROM usuarios_admin WHERE id = ?', [id]);
    if (existing.length === 0) {
      return res.status(404).json({ error: 'Administrador não encontrado' });
    }

    let query = 'UPDATE usuarios_admin SET nome = ?, email = ?, ativo = ?';
    let params = [nome, email, ativo !== undefined ? ativo : true];

    if (password) {
      if (password.length < 6) {
        return res.status(400).json({ error: 'Senha deve ter pelo menos 6 caracteres' });
      }
      const hashedPassword = await bcrypt.hash(password, 10);
      query += ', senha_hash = ?';
      params.push(hashedPassword);
    }

    query += ' WHERE id = ?';
    params.push(id);

    await conn.execute(query, params);

    // Log da ação
    await conn.execute(
      'INSERT INTO logs (admin_id, acao, detalhes) VALUES (?, ?, ?)',
      [req.user.id, 'Editou administrador', `Admin ID ${id}: ${nome}`]
    );

    res.json({ message: 'Administrador atualizado com sucesso' });
  } catch (error) {
    if (error.code === 'ER_DUP_ENTRY') {
      return res.status(400).json({ error: 'Email já está em uso' });
    }
    console.error('Erro ao atualizar administrador:', error);
    res.status(500).json({ error: 'Erro interno do servidor' });
  }
});

// Deletar administrador
router.delete('/:id', authenticateToken, async (req, res) => {
  try {
    const { id } = req.params;

    if (parseInt(id) === req.user.id) {
      return res.status(400).json({ error: 'Não é possível excluir sua própria conta' });
    }

    const conn = await connectDatabase();
    
    const [existing] = await conn.execute('SELECT nome, email FROM usuarios_admin WHERE id = ?', [id]);
    if (existing.length === 0) {
      return res.status(404).json({ error: 'Administrador não encontrado' });
    }

    await conn.execute('DELETE FROM usuarios_admin WHERE id = ?', [id]);

    // Log da ação
    await conn.execute(
      'INSERT INTO logs (admin_id, acao, detalhes) VALUES (?, ?, ?)',
      [req.user.id, 'Removeu administrador', `${existing[0].nome} (${existing[0].email})`]
    );

    res.json({ message: 'Administrador removido com sucesso' });
  } catch (error) {
    console.error('Erro ao deletar administrador:', error);
    res.status(500).json({ error: 'Erro interno do servidor' });
  }
});

// Buscar logs de atividades
router.get('/logs', authenticateToken, async (req, res) => {
  try {
    const { page = 1, limit = 20 } = req.query;
    const offset = (page - 1) * limit;

    const conn = await connectDatabase();
    const [rows] = await conn.execute(`
      SELECT l.*, u.nome as admin_nome
      FROM logs l
      JOIN usuarios_admin u ON l.admin_id = u.id
      ORDER BY l.data_hora DESC
      LIMIT ? OFFSET ?
    `, [parseInt(limit), parseInt(offset)]);

    const [countResult] = await conn.execute('SELECT COUNT(*) as total FROM logs');
    const total = countResult[0].total;

    res.json({
      logs: rows,
      pagination: {
        page: parseInt(page),
        limit: parseInt(limit),
        total,
        pages: Math.ceil(total / limit)
      }
    });
  } catch (error) {
    console.error('Erro ao buscar logs:', error);
    res.status(500).json({ error: 'Erro interno do servidor' });
  }
});

export default router;