import mysql from 'mysql2/promise';
import dotenv from 'dotenv';

dotenv.config();

const dbConfig = {
  host: process.env.MYSQL_HOST || 'localhost',
  port: parseInt(process.env.MYSQL_PORT) || 3306,
  user: process.env.MYSQL_USER || 'root',
  password: process.env.MYSQL_PASSWORD || '',
  database: process.env.MYSQL_DATABASE || 'railway',
  charset: 'utf8mb4'
};

let connection;

export const connectDatabase = async () => {
  try {
    if (!connection) {
      connection = await mysql.createConnection(dbConfig);
      console.log('✅ Conectado ao MySQL com sucesso!');
    }
    return connection;
  } catch (error) {
    console.error('❌ Erro ao conectar com o MySQL:', error.message);
    throw error;
  }
};

export const initDatabase = async () => {
  try {
    // Primeiro conecta sem especificar database para criar se não existir
    const tempConnection = await mysql.createConnection({
      host: dbConfig.host,
      port: dbConfig.port,
      user: dbConfig.user,
      password: dbConfig.password
    });

    // Cria database se não existir
    await tempConnection.execute(`CREATE DATABASE IF NOT EXISTS \`${dbConfig.database}\` CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci`);
    await tempConnection.end();

    // Agora conecta com a database
    connection = await connectDatabase();

    // Cria as tabelas
    await createTables();
    await insertDefaultData();

    console.log('🗄️ Base de dados inicializada com sucesso!');
  } catch (error) {
    console.error('❌ Erro ao inicializar base de dados:', error);
  }
};

const createTables = async () => {
  const conn = await connectDatabase();

  // Tabela de categorias
  await conn.execute(`
    CREATE TABLE IF NOT EXISTS categorias (
      id INT AUTO_INCREMENT PRIMARY KEY,
      nome VARCHAR(100) NOT NULL UNIQUE,
      cor VARCHAR(7) DEFAULT '#3B82F6',
      criado_em TIMESTAMP DEFAULT CURRENT_TIMESTAMP
    ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci
  `);

  // Tabela de usuários administradores
  await conn.execute(`
    CREATE TABLE IF NOT EXISTS usuarios_admin (
      id INT AUTO_INCREMENT PRIMARY KEY,
      nome VARCHAR(150) NOT NULL,
      email VARCHAR(150) NOT NULL UNIQUE,
      senha_hash VARCHAR(255) NOT NULL,
      ativo BOOLEAN DEFAULT TRUE,
      criado_em TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
      ultimo_acesso TIMESTAMP NULL
    ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci
  `);

  // Tabela de livros
  await conn.execute(`
    CREATE TABLE IF NOT EXISTS livros (
      id INT AUTO_INCREMENT PRIMARY KEY,
      titulo VARCHAR(300) NOT NULL,
      autor VARCHAR(200) NOT NULL,
      categoria_id INT NOT NULL,
      quantidade INT DEFAULT 1,
      disponivel INT DEFAULT 1,
      isbn VARCHAR(20) DEFAULT NULL,
      editora VARCHAR(150) DEFAULT NULL,
      ano_publicacao YEAR DEFAULT NULL,
      imagem_capa VARCHAR(255) DEFAULT NULL,
      descricao TEXT DEFAULT NULL,
      localizacao VARCHAR(100) DEFAULT NULL,
      criado_em TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
      atualizado_em TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
      FOREIGN KEY (categoria_id) REFERENCES categorias(id) ON DELETE RESTRICT,
      INDEX idx_titulo (titulo),
      INDEX idx_autor (autor),
      INDEX idx_categoria (categoria_id)
    ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci
  `);

  // Tabela de logs
  await conn.execute(`
    CREATE TABLE IF NOT EXISTS logs (
      id INT AUTO_INCREMENT PRIMARY KEY,
      admin_id INT NOT NULL,
      acao VARCHAR(255) NOT NULL,
      detalhes TEXT DEFAULT NULL,
      ip_address VARCHAR(45) DEFAULT NULL,
      data_hora TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
      FOREIGN KEY (admin_id) REFERENCES usuarios_admin(id) ON DELETE CASCADE,
      INDEX idx_admin (admin_id),
      INDEX idx_data (data_hora)
    ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci
  `);
};

const insertDefaultData = async () => {
  const conn = await connectDatabase();

  // Verifica se já existem categorias
  const [categorias] = await conn.execute('SELECT COUNT(*) as count FROM categorias');
  if (categorias[0].count === 0) {
    const defaultCategories = [
      ['Teologia', '#1E40AF'],
      ['Bíblias', '#059669'],
      ['Devocionais', '#7C3AED'],
      ['História', '#DC2626'],
      ['Biografias', '#EA580C'],
      ['Infantil', '#F59E0B'],
      ['Jovens', '#06B6D4'],
      ['Família', '#EC4899'],
      ['Evangelismo', '#10B981'],
      ['Estudos Bíblicos', '#6366F1']
    ];

    for (const [nome, cor] of defaultCategories) {
      await conn.execute(
        'INSERT INTO categorias (nome, cor) VALUES (?, ?)',
        [nome, cor]
      );
    }
  }

  // Verifica se existe admin padrão
  const [admins] = await conn.execute('SELECT COUNT(*) as count FROM usuarios_admin');
  if (admins[0].count === 0) {
    const bcrypt = await import('bcryptjs');
    const hashedPassword = await bcrypt.default.hash('admin123', 10);
    
    await conn.execute(
      'INSERT INTO usuarios_admin (nome, email, senha_hash) VALUES (?, ?, ?)',
      ['Administrador', 'admin@ibjb.com', hashedPassword]
    );
    
    console.log('👤 Usuário admin padrão criado: admin@ibjb.com / admin123');
  }
};

export const getConnection = () => connection;