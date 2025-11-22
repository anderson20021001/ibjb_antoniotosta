import express from 'express';
import { connectDatabase } from '../config/database.js';
import { authenticateToken } from '../middleware/auth.js';

const router = express.Router();

// Buscar todas as categorias (público)
router.get('/', async (req, res) => {
  try {
    const conn = await connectDatabase();
    const [rows] = await conn.execute(`
      SELECT c.*, COUNT(l.id) as total_livros
      FROM categorias c
      LEFT JOIN livros l ON c.id = l.categoria_id
      GROUP BY c.id
      ORDER BY c.nome
    `);

    res.json(rows);
  } catch (error) {
    console.error('Erro ao buscar categorias:', error);
    res.status(500).json({ error: 'Erro interno do servidor' });
  }
});

// Criar nova categoria (admin)
router.post('/', authenticateToken, async (req, res) => {
  try {
    const { nome, cor = '#3B82F6' } = req.body;

    if (!nome) {
      return res.status(400).json({ error: 'Nome da categoria é obrigatório' });
    }

    const conn = await connectDatabase();
    const [result] = await conn.execute(
      'INSERT INTO categorias (nome, cor) VALUES (?, ?)',
      [nome, cor]
    );

    // Log da ação
    await conn.execute(
      'INSERT INTO logs (admin_id, acao, detalhes) VALUES (?, ?, ?)',
      [req.user.id, 'Criou categoria', `Categoria "${nome}"`]
    );

    res.status(201).json({
      message: 'Categoria criada com sucesso',
      id: result.insertId
    });
  } catch (error) {
    if (error.code === 'ER_DUP_ENTRY') {
      return res.status(400).json({ error: 'Categoria já existe' });
    }
    console.error('Erro ao criar categoria:', error);
    res.status(500).json({ error: 'Erro interno do servidor' });
  }
});

// Atualizar categoria (admin)
router.put('/:id', authenticateToken, async (req, res) => {
  try {
    const { id } = req.params;
    const { nome, cor } = req.body;

    const conn = await connectDatabase();
    
    const [existing] = await conn.execute('SELECT nome FROM categorias WHERE id = ?', [id]);
    if (existing.length === 0) {
      return res.status(404).json({ error: 'Categoria não encontrada' });
    }

    await conn.execute(
      'UPDATE categorias SET nome = ?, cor = ? WHERE id = ?',
      [nome, cor, id]
    );

    // Log da ação
    await conn.execute(
      'INSERT INTO logs (admin_id, acao, detalhes) VALUES (?, ?, ?)',
      [req.user.id, 'Editou categoria', `De "${existing[0].nome}" para "${nome}"`]
    );

    res.json({ message: 'Categoria atualizada com sucesso' });
  } catch (error) {
    console.error('Erro ao atualizar categoria:', error);
    res.status(500).json({ error: 'Erro interno do servidor' });
  }
});

// Deletar categoria (admin)
router.delete('/:id', authenticateToken, async (req, res) => {
  try {
    const { id } = req.params;
    const conn = await connectDatabase();
    
    // Verificar se há livros usando esta categoria
    const [books] = await conn.execute('SELECT COUNT(*) as count FROM livros WHERE categoria_id = ?', [id]);
    if (books[0].count > 0) {
      return res.status(400).json({ error: 'Não é possível excluir categoria que possui livros' });
    }

    const [existing] = await conn.execute('SELECT nome FROM categorias WHERE id = ?', [id]);
    if (existing.length === 0) {
      return res.status(404).json({ error: 'Categoria não encontrada' });
    }

    await conn.execute('DELETE FROM categorias WHERE id = ?', [id]);

    // Log da ação
    await conn.execute(
      'INSERT INTO logs (admin_id, acao, detalhes) VALUES (?, ?, ?)',
      [req.user.id, 'Removeu categoria', `Categoria "${existing[0].nome}"`]
    );

    res.json({ message: 'Categoria removida com sucesso' });
  } catch (error) {
    console.error('Erro ao deletar categoria:', error);
    res.status(500).json({ error: 'Erro interno do servidor' });
  }
});

export default router;