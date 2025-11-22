import express from 'express';
import { connectDatabase } from '../config/database.js';
import { authenticateToken } from '../middleware/auth.js';

const router = express.Router();

// Estatísticas do dashboard
router.get('/dashboard', authenticateToken, async (req, res) => {
  try {
    const conn = await connectDatabase();

    // Total de livros
    const [totalLivros] = await conn.execute('SELECT COUNT(*) as total FROM livros');
    
    // Total de categorias
    const [totalCategorias] = await conn.execute('SELECT COUNT(*) as total FROM categorias');
    
    // Total de administradores ativos
    const [totalAdmins] = await conn.execute('SELECT COUNT(*) as total FROM usuarios_admin WHERE ativo = TRUE');
    
    // Total de exemplares
    const [totalExemplares] = await conn.execute('SELECT SUM(quantidade) as total FROM livros');
    
    // Livros por categoria
    const [livrosPorCategoria] = await conn.execute(`
      SELECT c.nome as categoria, c.cor, COUNT(l.id) as total
      FROM categorias c
      LEFT JOIN livros l ON c.id = l.categoria_id
      GROUP BY c.id
      ORDER BY total DESC
    `);

    // Últimos livros cadastrados
    const [ultimosLivros] = await conn.execute(`
      SELECT l.titulo, l.autor, c.nome as categoria, l.criado_em
      FROM livros l
      JOIN categorias c ON l.categoria_id = c.id
      ORDER BY l.criado_em DESC
      LIMIT 5
    `);

    // Atividades recentes
    const [atividadesRecentes] = await conn.execute(`
      SELECT l.acao, l.detalhes, l.data_hora, u.nome as admin_nome
      FROM logs l
      JOIN usuarios_admin u ON l.admin_id = u.id
      ORDER BY l.data_hora DESC
      LIMIT 10
    `);

    res.json({
      totais: {
        livros: totalLivros[0].total,
        categorias: totalCategorias[0].total,
        admins: totalAdmins[0].total,
        exemplares: totalExemplares[0].total || 0
      },
      livrosPorCategoria,
      ultimosLivros,
      atividadesRecentes
    });
  } catch (error) {
    console.error('Erro ao buscar estatísticas:', error);
    res.status(500).json({ error: 'Erro interno do servidor' });
  }
});

export default router;