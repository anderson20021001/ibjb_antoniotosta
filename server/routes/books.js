// import express from 'express';
// import path from 'path';
// import { fileURLToPath } from 'url';
// import { connectDatabase } from '../config/database.js';
// import { authenticateToken } from '../middleware/auth.js';
// import XLSX from 'xlsx';

// const __filename = fileURLToPath(import.meta.url);
// const __dirname = path.dirname(__filename);

// const router = express.Router();

// router.get('/template', authenticateToken, async (req, res) => {
//   try {
//     const templateData = [
//       {
//         titulo: 'Exemplo de Livro',
//         autor: 'Nome do Autor',
//         categoria: 'Ficção',
//         quantidade: 1,
//         isbn: '978-0000000000',
//         editora: 'Editora Exemplo',
//         ano_publicacao: 2024,
//         descricao: 'Descrição do livro',
//         localizacao: 'Estante A1'
//       }
//     ];

//     const wb = XLSX.utils.book_new();
//     const ws = XLSX.utils.json_to_sheet(templateData);

//     XLSX.utils.book_append_sheet(wb, ws, 'Template');

//     const buffer = XLSX.write(wb, { type: 'buffer', bookType: 'xlsx' });

//     res.setHeader('Content-Disposition', 'attachment; filename=template_importacao_livros.xlsx');
//     res.setHeader('Content-Type', 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet');
//     res.send(buffer);
//   } catch (error) {
//     console.error('Erro ao gerar template:', error);
//     res.status(500).json({ error: 'Erro ao gerar template' });
//   }
// });

// router.post('/import', authenticateToken, async (req, res) => {
//   try {
//     if (!req.files || !req.files.file) {
//       console.error('Nenhum arquivo recebido. req.files:', req.files);
//       return res.status(400).json({ error: 'Nenhum arquivo foi enviado' });
//     }

//     const file = req.files.file;

//     if (!file.name.match(/\.(xlsx|xls)$/i)) {
//       return res.status(400).json({ error: 'Formato de arquivo inválido. Use .xlsx ou .xls' });
//     }

//     let workbook;
//     try {
//       workbook = XLSX.read(file.data, { type: 'buffer' });
//     } catch (parseError) {
//       console.error('Erro ao ler arquivo Excel:', parseError);
//       return res.status(400).json({ error: 'Arquivo Excel inválido ou corrompido' });
//     }

//     const sheetName = workbook.SheetNames[0];
//     if (!sheetName) {
//       return res.status(400).json({ error: 'Arquivo não contém planilhas' });
//     }

//     const worksheet = workbook.Sheets[sheetName];
//     const data = XLSX.utils.sheet_to_json(worksheet);

//     if (data.length === 0) {
//       return res.status(400).json({ error: 'Arquivo vazio ou formato incorreto' });
//     }

//     const conn = await connectDatabase();
//     let imported = 0;
//     let errors = [];

//     const [categorias] = await conn.execute('SELECT id, nome FROM categorias');
//     const categoriaMap = {};
//     categorias.forEach(cat => {
//       categoriaMap[cat.nome.toLowerCase()] = cat.id;
//     });

//     for (let i = 0; i < data.length; i++) {
//       const row = data[i];

//       try {
//         if (!row.titulo || !row.autor || !row.categoria) {
//           errors.push(`Linha ${i + 2}: Campos obrigatórios faltando (titulo, autor, categoria)`);
//           continue;
//         }

//         const categoriaId = categoriaMap[row.categoria.toLowerCase()];
//         if (!categoriaId) {
//           errors.push(`Linha ${i + 2}: Categoria "${row.categoria}" não encontrada`);
//           continue;
//         }

//         const quantidade = parseInt(row.quantidade) || 1;

//         await conn.execute(`
//           INSERT INTO livros (titulo, autor, categoria_id, quantidade, disponivel, isbn, editora, ano_publicacao, descricao, localizacao)
//           VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
//         `, [
//           row.titulo,
//           row.autor,
//           categoriaId,
//           quantidade,
//           quantidade,
//           row.isbn || null,
//           row.editora || null,
//           row.ano_publicacao || null,
//           row.descricao || null,
//           row.localizacao || null
//         ]);

//         imported++;
//       } catch (error) {
//         errors.push(`Linha ${i + 2}: ${error.message}`);
//       }
//     }

//     await conn.execute(
//       'INSERT INTO logs (admin_id, acao, detalhes) VALUES (?, ?, ?)',
//       [req.user.id, 'Importou livros', `${imported} livros importados via Excel`]
//     );

//     res.json({
//       message: `Importação concluída`,
//       imported,
//       total: data.length,
//       errors: errors.length > 0 ? errors : null
//     });

//   } catch (error) {
//     console.error('Erro ao importar livros:', error);
//     res.status(500).json({ error: 'Erro ao importar arquivo: ' + error.message });
//   }
// });

// router.get('/export/excel', authenticateToken, async (req, res) => {
//   try {
//     const conn = await connectDatabase();
//     const [rows] = await conn.execute(`
//       SELECT l.titulo, l.autor, c.nome as categoria, l.quantidade, l.disponivel,
//              l.isbn, l.editora, l.ano_publicacao, l.descricao, l.localizacao
//       FROM livros l
//       JOIN categorias c ON l.categoria_id = c.id
//       ORDER BY l.titulo
//     `);

//     const wb = XLSX.utils.book_new();
//     const ws = XLSX.utils.json_to_sheet(rows);

//     XLSX.utils.book_append_sheet(wb, ws, 'Acervo IBJB');

//     const buffer = XLSX.write(wb, { type: 'buffer', bookType: 'xlsx' });

//     res.setHeader('Content-Disposition', 'attachment; filename=acervo_ibjb.xlsx');
//     res.setHeader('Content-Type', 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet');
//     res.send(buffer);
//   } catch (error) {
//     console.error('Erro ao exportar Excel:', error);
//     res.status(500).json({ error: 'Erro ao gerar arquivo Excel' });
//   }
// });

// router.get('/', async (req, res) => {
//   try {
//     const { search, categoria, autor, page = 1, limit = 12 } = req.query;
//     const conn = await connectDatabase();

//     let query = `
//       SELECT l.*, c.nome as categoria_nome, c.cor as categoria_cor
//       FROM livros l
//       JOIN categorias c ON l.categoria_id = c.id
//       WHERE 1=1
//     `;
//     const params = [];

//     if (search) {
//       query += ' AND (l.titulo LIKE ? OR l.autor LIKE ? OR l.descricao LIKE ?)';
//       const searchTerm = `%${search}%`;
//       params.push(searchTerm, searchTerm, searchTerm);
//     }

//     if (categoria) {
//       query += ' AND c.nome = ?';
//       params.push(categoria);
//     }

//     if (autor) {
//       query += ' AND l.autor LIKE ?';
//       params.push(`%${autor}%`);
//     }

//     const countQuery = `SELECT COUNT(*) as total FROM (${query}) as counted`;
//     const [countResult] = await conn.execute(countQuery, params);
//     const total = countResult[0].total;

//     const offset = (page - 1) * limit;
//     query += ' ORDER BY l.titulo ASC LIMIT ? OFFSET ?';
//     params.push(parseInt(limit), parseInt(offset));

//     const [rows] = await conn.execute(query, params);

//     res.json({
//       livros: rows,
//       pagination: {
//         page: parseInt(page),
//         limit: parseInt(limit),
//         total,
//         pages: Math.ceil(total / limit)
//       }
//     });
//   } catch (error) {
//     console.error('Erro ao buscar livros:', error);
//     res.status(500).json({ error: 'Erro interno do servidor' });
//   }
// });

// router.get('/:id', async (req, res) => {
//   try {
//     const { id } = req.params;
//     const conn = await connectDatabase();

//     const [rows] = await conn.execute(`
//       SELECT l.*, c.nome as categoria_nome, c.cor as categoria_cor
//       FROM livros l
//       JOIN categorias c ON l.categoria_id = c.id
//       WHERE l.id = ?
//     `, [id]);

//     if (rows.length === 0) {
//       return res.status(404).json({ error: 'Livro não encontrado' });
//     }

//     res.json(rows[0]);
//   } catch (error) {
//     console.error('Erro ao buscar livro:', error);
//     res.status(500).json({ error: 'Erro interno do servidor' });
//   }
// });

// router.post('/', authenticateToken, async (req, res) => {
//   try {
//     const {
//       titulo,
//       autor,
//       categoria_id,
//       quantidade = 1,
//       isbn,
//       editora,
//       ano_publicacao,
//       descricao,
//       localizacao
//     } = req.body;

//     if (!titulo || !autor || !categoria_id) {
//       return res.status(400).json({ error: 'Título, autor e categoria são obrigatórios' });
//     }

//     let imageName = null;

//     if (req.files && req.files.imagem_capa) {
//       const image = req.files.imagem_capa;
//       const allowedTypes = ['image/jpeg', 'image/jpg', 'image/png', 'image/webp'];

//       if (!allowedTypes.includes(image.mimetype)) {
//         return res.status(400).json({ error: 'Tipo de arquivo inválido. Use JPG, PNG ou WebP' });
//       }

//       if (image.size > 20 * 1024 * 1024) {
//         return res.status(400).json({ error: 'Arquivo muito grande. Máximo 20MB' });
//       }

//       imageName = `${Date.now()}_${image.name}`;
//       const uploadPath = path.join(__dirname, '../../public/uploads/', imageName);

//       try {
//         await image.mv(uploadPath);
//       } catch (error) {
//         console.error('Erro ao fazer upload da imagem:', error);
//         return res.status(500).json({ error: 'Erro ao fazer upload da imagem' });
//       }
//     }

//     const conn = await connectDatabase();
//     const [result] = await conn.execute(`
//       INSERT INTO livros (titulo, autor, categoria_id, quantidade, disponivel, isbn, editora, ano_publicacao, imagem_capa, descricao, localizacao)
//       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
//     `, [titulo, autor, categoria_id, quantidade, quantidade, isbn, editora, ano_publicacao, imageName, descricao, localizacao]);

//     await conn.execute(
//       'INSERT INTO logs (admin_id, acao, detalhes) VALUES (?, ?, ?)',
//       [req.user.id, 'Cadastrou livro', `Livro "${titulo}" por ${autor}`]
//     );

//     res.status(201).json({
//       message: 'Livro cadastrado com sucesso',
//       id: result.insertId
//     });
//   } catch (error) {
//     console.error('Erro ao criar livro:', error);
//     res.status(500).json({ error: 'Erro interno do servidor' });
//   }
// });

// router.put('/:id', authenticateToken, async (req, res) => {
//   try {
//     const { id } = req.params;
//     const {
//       titulo,
//       autor,
//       categoria_id,
//       quantidade,
//       disponivel,
//       isbn,
//       editora,
//       ano_publicacao,
//       descricao,
//       localizacao
//     } = req.body;

//     const conn = await connectDatabase();

//     const [existing] = await conn.execute('SELECT * FROM livros WHERE id = ?', [id]);
//     if (existing.length === 0) {
//       return res.status(404).json({ error: 'Livro não encontrado' });
//     }

//     let imageName = existing[0].imagem_capa;

//     if (req.files && req.files.imagem_capa) {
//       const image = req.files.imagem_capa;
//       const allowedTypes = ['image/jpeg', 'image/jpg', 'image/png', 'image/webp'];

//       if (!allowedTypes.includes(image.mimetype)) {
//         return res.status(400).json({ error: 'Tipo de arquivo inválido. Use JPG, PNG ou WebP' });
//       }

//       imageName = `${Date.now()}_${image.name}`;
//       const uploadPath = path.join(__dirname, '../../public/uploads/', imageName);

//       await image.mv(uploadPath);
//     }

//     await conn.execute(`
//       UPDATE livros
//       SET titulo = ?, autor = ?, categoria_id = ?, quantidade = ?, disponivel = ?,
//           isbn = ?, editora = ?, ano_publicacao = ?, imagem_capa = ?, descricao = ?,
//           localizacao = ?, atualizado_em = NOW()
//       WHERE id = ?
//     `, [titulo, autor, categoria_id, quantidade, disponivel, isbn, editora, ano_publicacao, imageName, descricao, localizacao, id]);

//     await conn.execute(
//       'INSERT INTO logs (admin_id, acao, detalhes) VALUES (?, ?, ?)',
//       [req.user.id, 'Editou livro', `Livro ID ${id}: "${titulo}"`]
//     );

//     res.json({ message: 'Livro atualizado com sucesso' });
//   } catch (error) {
//     console.error('Erro ao atualizar livro:', error);
//     res.status(500).json({ error: 'Erro interno do servidor' });
//   }
// });

// router.delete('/:id', authenticateToken, async (req, res) => {
//   try {
//     const { id } = req.params;
//     const conn = await connectDatabase();

//     const [existing] = await conn.execute('SELECT titulo, autor FROM livros WHERE id = ?', [id]);
//     if (existing.length === 0) {
//       return res.status(404).json({ error: 'Livro não encontrado' });
//     }

//     await conn.execute('DELETE FROM livros WHERE id = ?', [id]);

//     await conn.execute(
//       'INSERT INTO logs (admin_id, acao, detalhes) VALUES (?, ?, ?)',
//       [req.user.id, 'Removeu livro', `"${existing[0].titulo}" por ${existing[0].autor}`]
//     );

//     res.json({ message: 'Livro removido com sucesso' });
//   } catch (error) {
//     console.error('Erro ao deletar livro:', error);
//     res.status(500).json({ error: 'Erro interno do servidor' });
//   }
// });

// export default router;


import express from 'express';
import path from 'path';
import { fileURLToPath } from 'url';
import { connectDatabase } from '../config/database.js';
import { authenticateToken } from '../middleware/auth.js';
import XLSX from 'xlsx';
import fs from 'fs';


const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const router = express.Router();

// Colunas obrigatórias e esperadas
const REQUIRED_COLUMNS = ['titulo', 'autor', 'categoria'];
const OPTIONAL_COLUMNS = ['quantidade', 'isbn', 'editora', 'ano_publicacao', 'descricao', 'localizacao'];
const ALL_EXPECTED_COLUMNS = [...REQUIRED_COLUMNS, ...OPTIONAL_COLUMNS];

// Normalizar nome das colunas (remover espaços e converter para minúsculas)
const normalizarColunas = (obj) => {
  const novoObj = {};
  for (const [chave, valor] of Object.entries(obj)) {
    const chaveLimpa = chave.trim().toLowerCase();
    novoObj[chaveLimpa] = valor;
  }
  return novoObj;
};

// Validar dados da linha
const validarLinha = (row, index, categoriaMap) => {
  const erros = [];

  // Validar campos obrigatórios
  if (!row.titulo || typeof row.titulo !== 'string' || row.titulo.trim() === '') {
    erros.push(`Linha ${index}: Campo "titulo" é obrigatório e não pode estar vazio`);
  }

  if (!row.autor || typeof row.autor !== 'string' || row.autor.trim() === '') {
    erros.push(`Linha ${index}: Campo "autor" é obrigatório e não pode estar vazio`);
  }

  if (!row.categoria || typeof row.categoria !== 'string' || row.categoria.trim() === '') {
    erros.push(`Linha ${index}: Campo "categoria" é obrigatório e não pode estar vazio`);
  }

  // Validar categoria existe
  if (row.categoria && !categoriaMap[row.categoria.toLowerCase()]) {
    erros.push(`Linha ${index}: Categoria "${row.categoria}" não encontrada no sistema`);
  }

  // Validar quantidade (se fornecida)
  if (row.quantidade !== undefined && row.quantidade !== null && row.quantidade !== '') {
    const qtd = parseInt(row.quantidade);
    if (isNaN(qtd) || qtd < 0) {
      erros.push(`Linha ${index}: Campo "quantidade" deve ser um número positivo`);
    }
  }

  // Validar ano de publicação (se fornecido)
  if (row.ano_publicacao !== undefined && row.ano_publicacao !== null && row.ano_publicacao !== '') {
    const ano = parseInt(row.ano_publicacao);
    if (isNaN(ano) || ano < 1000 || ano > new Date().getFullYear()) {
      erros.push(`Linha ${index}: Campo "ano_publicacao" deve ser um ano válido`);
    }
  }

  return erros;
};

router.get('/template', authenticateToken, async (req, res) => {
  try {
    const templateData = [
      {
        titulo: 'Exemplo de Livro',
        autor: 'Nome do Autor',
        categoria: 'Ficção',
        quantidade: 1,
        isbn: '978-0000000000',
        editora: 'Editora Exemplo',
        ano_publicacao: 2024,
        descricao: 'Descrição do livro',
        localizacao: 'Estante A1'
      }
    ];

    const wb = XLSX.utils.book_new();
    const ws = XLSX.utils.json_to_sheet(templateData);

    // Definir largura das colunas
    const colWidths = [
      { wch: 25 },
      { wch: 20 },
      { wch: 15 },
      { wch: 10 },
      { wch: 15 },
      { wch: 20 },
      { wch: 12 },
      { wch: 30 },
      { wch: 15 }
    ];
    ws['!cols'] = colWidths;

    XLSX.utils.book_append_sheet(wb, ws, 'Template');

    const buffer = XLSX.write(wb, { type: 'buffer', bookType: 'xlsx' });

    res.setHeader('Content-Disposition', 'attachment; filename=template_importacao_livros.xlsx');
    res.setHeader('Content-Type', 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet');
    res.send(buffer);
  } catch (error) {
    console.error('Erro ao gerar template:', error);
    res.status(500).json({ error: 'Erro ao gerar template' });
  }
});

router.post('/import', authenticateToken, async (req, res) => {
  try {
    console.log('=== INICIANDO IMPORTAÇÃO DE LIVROS ===');
    console.log('req.files:', req.files ? Object.keys(req.files) : 'undefined');
    console.log('req.body:', Object.keys(req.body || {}));

    // Validar se arquivo foi recebido
    if (!req.files || Object.keys(req.files).length === 0) {
      console.error('Nenhum arquivo recebido');
      return res.status(400).json({
        success: false,
        error: 'Nenhum arquivo foi enviado',
        detalhes: 'Envie um arquivo Excel (.xlsx ou .xls) com os dados dos livros',
        received: {
          hasFiles: !!req.files,
          fileKeys: req.files ? Object.keys(req.files) : []
        }
      });
    }

    // Encontrar arquivo
    let file = req.files.file || req.files.importFile || req.files.excel;

    if (!file) {
      const fileKeys = Object.keys(req.files);
      if (fileKeys.length > 0) {
        file = req.files[fileKeys[0]];
      }
    }

    if (!file) {
      return res.status(400).json({
        success: false,
        error: 'Arquivo não encontrado no upload',
        detalhes: 'Certifique-se de enviar o arquivo com o campo correto'
      });
    }

    console.log('Arquivo recebido:', file.name, '|', file.size, 'bytes');

    // Validar extensão
    if (!file.name.match(/\.(xlsx|xls)$/i)) {
      return res.status(400).json({
        success: false,
        error: 'Formato de arquivo inválido',
        detalhes: 'Use apenas arquivos Excel (.xlsx ou .xls)',
        arquivo: file.name
      });
    }

    // Validar tamanho (máximo 10MB)
    if (file.size > 10 * 1024 * 1024) {
      return res.status(400).json({
        success: false,
        error: 'Arquivo muito grande',
        detalhes: 'O arquivo não pode exceder 10MB'
      });
    }

    // Ler arquivo Excel
    // Ler arquivo Excel CORRETAMENTE via tempFilePath
let workbook;
try {
  // Lê o arquivo do disco (express-fileupload salva em /tmp)
  const fileData = fs.readFileSync(file.tempFilePath);

  workbook = XLSX.read(fileData, {
    type: 'buffer',
    defval: "",
    raw: false
  });

} catch (parseError) {
  console.error('Erro ao ler arquivo Excel:', parseError.message);
  return res.status(400).json({
    success: false,
    error: 'Arquivo Excel inválido ou corrompido',
    detalhes: 'Não foi possível ler o arquivo. Verifique se é um Excel válido',
    erro_tecnico: parseError.message
  });
}


    // Validar planilhas
    console.log('Planilhas encontradas:', workbook.SheetNames);

    if (!workbook.SheetNames || workbook.SheetNames.length === 0) {
      return res.status(400).json({
        success: false,
        error: 'Arquivo não contém planilhas',
        detalhes: 'O arquivo Excel está vazio'
      });
    }

    // Pegar primeira planilha
    const sheetName = workbook.SheetNames[0];
    const worksheet = workbook.Sheets[sheetName];

    if (!worksheet) {
      return res.status(400).json({
        success: false,
        error: 'Não foi possível ler a planilha',
        detalhes: `A planilha "${sheetName}" não pode ser processada`
      });
    }

    // Converter para JSON
    let data = XLSX.utils.sheet_to_json(worksheet, { defval: '' });

    console.log('Dados lidos:', data.length, 'linhas');

    // Normalizar colunas
    data = data.map(normalizarColunas);

    console.log('Primeira linha após normalização:', data[0]);

    // Validar se tem dados
    if (data.length === 0) {
      return res.status(400).json({
        success: false,
        error: 'Arquivo vazio ou formato incorreto',
        detalhes: 'O arquivo Excel precisa conter pelo menos uma linha de dados com os campos obrigatórios',
        camposObrigatorios: REQUIRED_COLUMNS,
        colunaEsperada: ALL_EXPECTED_COLUMNS,
        dica: 'Baixe o template de importação para ver o formato correto'
      });
    }

    // Validar estrutura das colunas
    const primeiraLinha = data[0];
    const colunasEncontradas = Object.keys(primeiraLinha);
    const colunasFaltando = REQUIRED_COLUMNS.filter(col => !colunasEncontradas.includes(col));

    if (colunasFaltando.length > 0) {
      return res.status(400).json({
        success: false,
        error: 'Formato de arquivo incorreto',
        detalhes: `Colunas obrigatórias faltando: ${colunasFaltando.join(', ')}`,
        camposObrigatorios: REQUIRED_COLUMNS,
        camposOpcionais: OPTIONAL_COLUMNS,
        colunasEncontradas: colunasEncontradas,
        dica: 'Baixe o template de importação para ver o formato correto'
      });
    }

    // Conectar ao banco de dados
    const conn = await connectDatabase();

    // Buscar categorias
    const [categorias] = await conn.execute('SELECT id, nome FROM categorias');
    const categoriaMap = {};
    categorias.forEach(cat => {
      categoriaMap[cat.nome.toLowerCase()] = cat.id;
    });

    console.log('Categorias encontradas:', Object.keys(categoriaMap));

    // Processar linhas
    let imported = 0;
    let errors = [];
    const linhasProcessadas = [];

    for (let i = 0; i < data.length; i++) {
      const row = data[i];
      const indexLinha = i + 2; // +1 para contar do 1, +1 para o header

      try {
        // Validar linha
        const errosLinha = validarLinha(row, indexLinha, categoriaMap);
        if (errosLinha.length > 0) {
          errors.push(...errosLinha);
          continue;
        }

        // Obter categoria ID
        const categoriaId = categoriaMap[row.categoria.toLowerCase()];

        // Preparar dados
        const quantidade = row.quantidade ? parseInt(row.quantidade) : 1;
        const ano = row.ano_publicacao ? parseInt(row.ano_publicacao) : null;

        // Inserir livro
        const [result] = await conn.execute(`
          INSERT INTO livros (titulo, autor, categoria_id, quantidade, disponivel, isbn, editora, ano_publicacao, descricao, localizacao)
          VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
        `, [
          row.titulo.trim(),
          row.autor.trim(),
          categoriaId,
          quantidade,
          quantidade,
          row.isbn || null,
          row.editora || null,
          ano,
          row.descricao || null,
          row.localizacao || null
        ]);

        linhasProcessadas.push({
          linha: indexLinha,
          titulo: row.titulo,
          id: result.insertId,
          status: 'sucesso'
        });

        imported++;
      } catch (error) {
        console.error(`Erro na linha ${indexLinha}:`, error.message);
        errors.push(`Linha ${indexLinha}: ${error.message}`);
      }
    }

    // Registrar no log
    try {
      await conn.execute(
        'INSERT INTO logs (admin_id, acao, detalhes) VALUES (?, ?, ?)',
        [req.user.id, 'Importou livros', `${imported} livros importados com sucesso via Excel. Total processado: ${data.length}`]
      );
    } catch (logError) {
      console.error('Erro ao registrar log:', logError);
    }

    console.log(`=== IMPORTAÇÃO CONCLUÍDA: ${imported} de ${data.length} livros ===`);

    // Resposta
    const statusCode = errors.length > 0 ? 207 : 200; // 207 Multi-Status se houver erros parciais
    res.status(statusCode).json({
      success: imported > 0,
      message: `Importação concluída: ${imported} de ${data.length} livros importados com sucesso`,
      summary: {
        total: data.length,
        importados: imported,
        erros: errors.length
      },
      linhasProcessadas,
      errors: errors.length > 0 ? errors : null,
      dica: imported > 0 ? 'Verifique os livros na página principal' : 'Corrija os erros acima e tente novamente'
    });

  } catch (error) {
    console.error('=== ERRO GERAL NA IMPORTAÇÃO ===', error);
    res.status(500).json({
      success: false,
      error: 'Erro ao importar arquivo',
      detalhes: error.message,
      dica: 'Verifique o console do servidor para mais detalhes'
    });
  }
});

router.get('/export/excel', authenticateToken, async (req, res) => {
  try {
    const conn = await connectDatabase();
    const [rows] = await conn.execute(`
      SELECT l.titulo, l.autor, c.nome as categoria, l.quantidade, l.disponivel,
             l.isbn, l.editora, l.ano_publicacao, l.descricao, l.localizacao
      FROM livros l
      JOIN categorias c ON l.categoria_id = c.id
      ORDER BY l.titulo
    `);

    const wb = XLSX.utils.book_new();
    const ws = XLSX.utils.json_to_sheet(rows);

    const colWidths = [
      { wch: 25 },
      { wch: 20 },
      { wch: 15 },
      { wch: 10 },
      { wch: 12 },
      { wch: 15 },
      { wch: 20 },
      { wch: 12 },
      { wch: 30 },
      { wch: 15 }
    ];
    ws['!cols'] = colWidths;

    XLSX.utils.book_append_sheet(wb, ws, 'Acervo IBJB');

    const buffer = XLSX.write(wb, { type: 'buffer', bookType: 'xlsx' });

    res.setHeader('Content-Disposition', 'attachment; filename=acervo_ibjb.xlsx');
    res.setHeader('Content-Type', 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet');
    res.send(buffer);
  } catch (error) {
    console.error('Erro ao exportar Excel:', error);
    res.status(500).json({
      success: false,
      error: 'Erro ao gerar arquivo Excel',
      detalhes: error.message
    });
  }
});

router.get('/', async (req, res) => {
  try {
    const { search, categoria, autor, page = 1, limit = 12 } = req.query;
    const conn = await connectDatabase();

    let query = `
      SELECT l.*, c.nome as categoria_nome, c.cor as categoria_cor
      FROM livros l
      JOIN categorias c ON l.categoria_id = c.id
      WHERE 1=1
    `;
    const params = [];

    if (search) {
      query += ' AND (l.titulo LIKE ? OR l.autor LIKE ? OR l.descricao LIKE ?)';
      const searchTerm = `%${search}%`;
      params.push(searchTerm, searchTerm, searchTerm);
    }

    if (categoria) {
      query += ' AND c.nome = ?';
      params.push(categoria);
    }

    if (autor) {
      query += ' AND l.autor LIKE ?';
      params.push(`%${autor}%`);
    }

    const countQuery = `SELECT COUNT(*) as total FROM (${query}) as counted`;
    const [countResult] = await conn.execute(countQuery, params);
    const total = countResult[0].total;

    const offset = (page - 1) * limit;
    query += ' ORDER BY l.titulo ASC LIMIT ? OFFSET ?';
    params.push(parseInt(limit), parseInt(offset));

    const [rows] = await conn.execute(query, params);

    res.json({
      success: true,
      livros: rows,
      pagination: {
        page: parseInt(page),
        limit: parseInt(limit),
        total,
        pages: Math.ceil(total / limit)
      }
    });
  } catch (error) {
    console.error('Erro ao buscar livros:', error);
    res.status(500).json({
      success: false,
      error: 'Erro interno do servidor',
      detalhes: error.message
    });
  }
});

router.get('/:id', async (req, res) => {
  try {
    const { id } = req.params;
    const conn = await connectDatabase();

    const [rows] = await conn.execute(`
      SELECT l.*, c.nome as categoria_nome, c.cor as categoria_cor
      FROM livros l
      JOIN categorias c ON l.categoria_id = c.id
      WHERE l.id = ?
    `, [id]);

    if (rows.length === 0) {
      return res.status(404).json({
        success: false,
        error: 'Livro não encontrado'
      });
    }

    res.json({
      success: true,
      livro: rows[0]
    });
  } catch (error) {
    console.error('Erro ao buscar livro:', error);
    res.status(500).json({
      success: false,
      error: 'Erro interno do servidor',
      detalhes: error.message
    });
  }
});

router.post('/', authenticateToken, async (req, res) => {
  try {
    const {
      titulo,
      autor,
      categoria_id,
      quantidade = 1,
      isbn,
      editora,
      ano_publicacao,
      descricao,
      localizacao
    } = req.body;

    if (!titulo || !autor || !categoria_id) {
      return res.status(400).json({
        success: false,
        error: 'Título, autor e categoria são obrigatórios'
      });
    }

    let imageName = null;

    if (req.files && req.files.imagem_capa) {
      const image = req.files.imagem_capa;
      const allowedTypes = ['image/jpeg', 'image/jpg', 'image/png', 'image/webp'];

      if (!allowedTypes.includes(image.mimetype)) {
        return res.status(400).json({
          success: false,
          error: 'Tipo de arquivo inválido. Use JPG, PNG ou WebP'
        });
      }

      if (image.size > 20 * 1024 * 1024) {
        return res.status(400).json({
          success: false,
          error: 'Arquivo muito grande. Máximo 20MB'
        });
      }

      imageName = `${Date.now()}_${image.name}`;
      const uploadPath = path.join(__dirname, '../../public/uploads/', imageName);

      try {
        await image.mv(uploadPath);
      } catch (error) {
        console.error('Erro ao fazer upload da imagem:', error);
        return res.status(500).json({
          success: false,
          error: 'Erro ao fazer upload da imagem'
        });
      }
    }

    const conn = await connectDatabase();
    const [result] = await conn.execute(`
      INSERT INTO livros (titulo, autor, categoria_id, quantidade, disponivel, isbn, editora, ano_publicacao, imagem_capa, descricao, localizacao)
      VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
    `, [titulo, autor, categoria_id, quantidade, quantidade, isbn, editora, ano_publicacao, imageName, descricao, localizacao]);

    await conn.execute(
      'INSERT INTO logs (admin_id, acao, detalhes) VALUES (?, ?, ?)',
      [req.user.id, 'Cadastrou livro', `Livro "${titulo}" por ${autor}`]
    );

    res.status(201).json({
      success: true,
      message: 'Livro cadastrado com sucesso',
      id: result.insertId
    });
  } catch (error) {
    console.error('Erro ao criar livro:', error);
    res.status(500).json({
      success: false,
      error: 'Erro interno do servidor',
      detalhes: error.message
    });
  }
});

router.put('/:id', authenticateToken, async (req, res) => {
  try {
    const { id } = req.params;
    const {
      titulo,
      autor,
      categoria_id,
      quantidade,
      disponivel,
      isbn,
      editora,
      ano_publicacao,
      descricao,
      localizacao
    } = req.body;

    const conn = await connectDatabase();

    const [existing] = await conn.execute('SELECT * FROM livros WHERE id = ?', [id]);
    if (existing.length === 0) {
      return res.status(404).json({
        success: false,
        error: 'Livro não encontrado'
      });
    }

    let imageName = existing[0].imagem_capa;

    if (req.files && req.files.imagem_capa) {
      const image = req.files.imagem_capa;
      const allowedTypes = ['image/jpeg', 'image/jpg', 'image/png', 'image/webp'];

      if (!allowedTypes.includes(image.mimetype)) {
        return res.status(400).json({
          success: false,
          error: 'Tipo de arquivo inválido. Use JPG, PNG ou WebP'
        });
      }

      imageName = `${Date.now()}_${image.name}`;
      const uploadPath = path.join(__dirname, '../../public/uploads/', imageName);

      await image.mv(uploadPath);
    }

    await conn.execute(`
      UPDATE livros
      SET titulo = ?, autor = ?, categoria_id = ?, quantidade = ?, disponivel = ?,
          isbn = ?, editora = ?, ano_publicacao = ?, imagem_capa = ?, descricao = ?,
          localizacao = ?, atualizado_em = NOW()
      WHERE id = ?
    `, [titulo, autor, categoria_id, quantidade, disponivel, isbn, editora, ano_publicacao, imageName, descricao, localizacao, id]);

    await conn.execute(
      'INSERT INTO logs (admin_id, acao, detalhes) VALUES (?, ?, ?)',
      [req.user.id, 'Editou livro', `Livro ID ${id}: "${titulo}"`]
    );

    res.json({
      success: true,
      message: 'Livro atualizado com sucesso'
    });
  } catch (error) {
    console.error('Erro ao atualizar livro:', error);
    res.status(500).json({
      success: false,
      error: 'Erro interno do servidor',
      detalhes: error.message
    });
  }
});

router.delete('/:id', authenticateToken, async (req, res) => {
  try {
    const { id } = req.params;
    const conn = await connectDatabase();

    const [existing] = await conn.execute('SELECT titulo, autor FROM livros WHERE id = ?', [id]);
    if (existing.length === 0) {
      return res.status(404).json({
        success: false,
        error: 'Livro não encontrado'
      });
    }

    await conn.execute('DELETE FROM livros WHERE id = ?', [id]);

    await conn.execute(
      'INSERT INTO logs (admin_id, acao, detalhes) VALUES (?, ?, ?)',
      [req.user.id, 'Removeu livro', `"${existing[0].titulo}" por ${existing[0].autor}`]
    );

    res.json({
      success: true,
      message: 'Livro removido com sucesso'
    });
  } catch (error) {
    console.error('Erro ao remover livro:', error);
    res.status(500).json({
      success: false,
      error: 'Erro interno do servidor',
      detalhes: error.message
    });
  }
});


export default router;
