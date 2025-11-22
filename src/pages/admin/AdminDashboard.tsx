import React, { useState, useEffect } from 'react';
import { 
  BookOpen, 
  Users, 
  Tag, 
  TrendingUp, 
  Calendar,
  Clock,
  Plus,
  Eye
} from 'lucide-react';
import { Link } from 'react-router-dom';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, PieChart, Pie, Cell } from 'recharts';
import axios from 'axios';
import LoadingSpinner from '../../components/common/LoadingSpinner';

interface DashboardStats {
  totais: {
    livros: number;
    categorias: number;
    admins: number;
    exemplares: number;
  };
  livrosPorCategoria: Array<{
    categoria: string;
    cor: string;
    total: number;
  }>;
  ultimosLivros: Array<{
    titulo: string;
    autor: string;
    categoria: string;
    criado_em: string;
  }>;
  atividadesRecentes: Array<{
    acao: string;
    detalhes: string;
    data_hora: string;
    admin_nome: string;
  }>;
}

const AdminDashboard: React.FC = () => {
  const [stats, setStats] = useState<DashboardStats | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchStats();
  }, []);

  const fetchStats = async () => {
    try {
      const response = await axios.get('http://localhost:3001/api/stats/dashboard');
      setStats(response.data);
    } catch (error) {
      console.error('Erro ao carregar estatísticas:', error);
    } finally {
      setLoading(false);
    }
  };

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString('pt-BR', {
      day: '2-digit',
      month: '2-digit',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    });
  };

  if (loading) {
    return <LoadingSpinner message="Carregando dashboard..." />;
  }

  if (!stats) {
    return <div className="p-8">Erro ao carregar dados do dashboard</div>;
  }

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <div className="bg-white shadow-sm border-b border-gray-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
          <div className="flex items-center justify-between">
            <div>
              <h1 className="text-3xl font-bold text-gray-900">Dashboard Administrativo</h1>
              <p className="text-gray-600 mt-1">Visão geral do sistema da Biblioteca IBJB</p>
            </div>
            <div className="flex space-x-3">
              <Link
                to="/admin/livros"
                className="flex items-center space-x-2 bg-blue-600 text-white px-4 py-2 rounded-lg hover:bg-blue-700 transition-colors"
              >
                <Plus className="h-4 w-4" />
                <span>Novo Livro</span>
              </Link>
              <Link
                to="/"
                className="flex items-center space-x-2 bg-gray-600 text-white px-4 py-2 rounded-lg hover:bg-gray-700 transition-colors"
              >
                <Eye className="h-4 w-4" />
                <span>Ver Site</span>
              </Link>
            </div>
          </div>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8">
        {/* Cards de Estatísticas */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          <div className="bg-white rounded-lg shadow-md p-6 border-l-4 border-blue-500">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-gray-600">Total de Livros</p>
                <p className="text-3xl font-bold text-gray-900">{stats.totais.livros}</p>
              </div>
              <div className="bg-blue-100 rounded-full p-3">
                <BookOpen className="h-8 w-8 text-blue-600" />
              </div>
            </div>
          </div>

          <div className="bg-white rounded-lg shadow-md p-6 border-l-4 border-green-500">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-gray-600">Exemplares</p>
                <p className="text-3xl font-bold text-gray-900">{stats.totais.exemplares}</p>
              </div>
              <div className="bg-green-100 rounded-full p-3">
                <TrendingUp className="h-8 w-8 text-green-600" />
              </div>
            </div>
          </div>

          <div className="bg-white rounded-lg shadow-md p-6 border-l-4 border-yellow-500">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-gray-600">Categorias</p>
                <p className="text-3xl font-bold text-gray-900">{stats.totais.categorias}</p>
              </div>
              <div className="bg-yellow-100 rounded-full p-3">
                <Tag className="h-8 w-8 text-yellow-600" />
              </div>
            </div>
          </div>

          <div className="bg-white rounded-lg shadow-md p-6 border-l-4 border-purple-500">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-gray-600">Administradores</p>
                <p className="text-3xl font-bold text-gray-900">{stats.totais.admins}</p>
              </div>
              <div className="bg-purple-100 rounded-full p-3">
                <Users className="h-8 w-8 text-purple-600" />
              </div>
            </div>
          </div>
        </div>

        {/* Gráficos */}
        <div className="grid lg:grid-cols-2 gap-8">
          {/* Gráfico de Barras - Livros por Categoria */}
          <div className="bg-white rounded-lg shadow-md p-6">
            <h3 className="text-lg font-semibold text-gray-900 mb-4">Livros por Categoria</h3>
            <ResponsiveContainer width="100%" height={300}>
              <BarChart data={stats.livrosPorCategoria}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis 
                  dataKey="categoria" 
                  angle={-45}
                  textAnchor="end"
                  height={80}
                  interval={0}
                  fontSize={12}
                />
                <YAxis />
                <Tooltip 
                  formatter={(value, name) => [value, 'Livros']}
                  labelFormatter={(label) => `Categoria: ${label}`}
                />
                <Bar 
                  dataKey="total" 
                  fill="#3B82F6"
                  radius={[4, 4, 0, 0]}
                />
              </BarChart>
            </ResponsiveContainer>
          </div>

          {/* Gráfico de Pizza - Distribuição por Categoria */}
          <div className="bg-white rounded-lg shadow-md p-6">
            <h3 className="text-lg font-semibold text-gray-900 mb-4">Distribuição por Categoria</h3>
            <ResponsiveContainer width="100%" height={300}>
              <PieChart>
                <Pie
                  data={stats.livrosPorCategoria}
                  cx="50%"
                  cy="50%"
                  labelLine={false}
                  label={({ categoria, total, percent }) => 
                    `${categoria}: ${total} (${(percent * 100).toFixed(0)}%)`
                  }
                  outerRadius={80}
                  fill="#8884d8"
                  dataKey="total"
                >
                  {stats.livrosPorCategoria.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={entry.cor} />
                  ))}
                </Pie>
                <Tooltip />
              </PieChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Últimos Livros e Atividades */}
        <div className="grid lg:grid-cols-2 gap-8">
          {/* Últimos Livros Cadastrados */}
          <div className="bg-white rounded-lg shadow-md">
            <div className="p-6 border-b border-gray-200">
              <h3 className="text-lg font-semibold text-gray-900 flex items-center">
                <Calendar className="h-5 w-5 mr-2 text-blue-600" />
                Últimos Livros Cadastrados
              </h3>
            </div>
            <div className="p-6 space-y-4">
              {stats.ultimosLivros.length > 0 ? (
                stats.ultimosLivros.map((livro, index) => (
                  <div key={index} className="flex items-start space-x-3 p-3 bg-gray-50 rounded-lg">
                    <div className="flex-1">
                      <h4 className="font-medium text-gray-900 line-clamp-1">{livro.titulo}</h4>
                      <p className="text-sm text-gray-600">por {livro.autor}</p>
                      <div className="flex items-center space-x-2 mt-1">
                        <span className="text-xs bg-blue-100 text-blue-800 px-2 py-1 rounded-full">
                          {livro.categoria}
                        </span>
                        <span className="text-xs text-gray-500">
                          {formatDate(livro.criado_em)}
                        </span>
                      </div>
                    </div>
                  </div>
                ))
              ) : (
                <p className="text-gray-500 text-center py-4">Nenhum livro cadastrado ainda</p>
              )}
            </div>
          </div>

          {/* Atividades Recentes */}
          <div className="bg-white rounded-lg shadow-md">
            <div className="p-6 border-b border-gray-200">
              <h3 className="text-lg font-semibold text-gray-900 flex items-center">
                <Clock className="h-5 w-5 mr-2 text-green-600" />
                Atividades Recentes
              </h3>
            </div>
            <div className="p-6 space-y-4 max-h-96 overflow-y-auto">
              {stats.atividadesRecentes.length > 0 ? (
                stats.atividadesRecentes.map((atividade, index) => (
                  <div key={index} className="flex items-start space-x-3 p-3 bg-gray-50 rounded-lg">
                    <div className="flex-1">
                      <div className="flex items-center justify-between">
                        <p className="font-medium text-gray-900">{atividade.acao}</p>
                        <span className="text-xs text-gray-500">
                          {formatDate(atividade.data_hora)}
                        </span>
                      </div>
                      <p className="text-sm text-gray-600 mt-1">{atividade.detalhes}</p>
                      <p className="text-xs text-gray-500 mt-1">por {atividade.admin_nome}</p>
                    </div>
                  </div>
                ))
              ) : (
                <p className="text-gray-500 text-center py-4">Nenhuma atividade recente</p>
              )}
            </div>
          </div>
        </div>

        {/* Menu de Ações Rápidas */}
        <div className="bg-white rounded-lg shadow-md p-6">
          <h3 className="text-lg font-semibold text-gray-900 mb-6">Ações Rápidas</h3>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            <Link
              to="/admin/livros"
              className="flex flex-col items-center p-4 bg-blue-50 rounded-lg hover:bg-blue-100 transition-colors text-center"
            >
              <BookOpen className="h-8 w-8 text-blue-600 mb-2" />
              <span className="font-medium text-blue-900">Gerenciar Livros</span>
            </Link>
            
            <Link
              to="/admin/categorias"
              className="flex flex-col items-center p-4 bg-green-50 rounded-lg hover:bg-green-100 transition-colors text-center"
            >
              <Tag className="h-8 w-8 text-green-600 mb-2" />
              <span className="font-medium text-green-900">Categorias</span>
            </Link>
            
            <Link
              to="/admin/usuarios"
              className="flex flex-col items-center p-4 bg-purple-50 rounded-lg hover:bg-purple-100 transition-colors text-center"
            >
              <Users className="h-8 w-8 text-purple-600 mb-2" />
              <span className="font-medium text-purple-900">Usuários</span>
            </Link>
            
            <Link
              to="/admin/logs"
              className="flex flex-col items-center p-4 bg-gray-50 rounded-lg hover:bg-gray-100 transition-colors text-center"
            >
              <Clock className="h-8 w-8 text-gray-600 mb-2" />
              <span className="font-medium text-gray-900">Logs</span>
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
};

export default AdminDashboard;