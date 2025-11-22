import React, { useState, useEffect } from 'react';
import { Clock, User, Activity, Calendar, Filter, RefreshCw } from 'lucide-react';
import axios from 'axios';
import LoadingSpinner from '../../components/common/LoadingSpinner';

interface LogEntry {
  id: number;
  acao: string;
  detalhes: string;
  data_hora: string;
  admin_nome: string;
}

interface Pagination {
  page: number;
  limit: number;
  total: number;
  pages: number;
}

const AdminLogs: React.FC = () => {
  const [logs, setLogs] = useState<LogEntry[]>([]);
  const [pagination, setPagination] = useState<Pagination>({
    page: 1,
    limit: 20,
    total: 0,
    pages: 0
  });
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);

  useEffect(() => {
    fetchLogs();
  }, [pagination.page]);

  const fetchLogs = async (showRefreshing = false) => {
    try {
      if (showRefreshing) {
        setRefreshing(true);
      } else {
        setLoading(true);
      }

      const response = await axios.get(
        `http://localhost:3001/api/admin/logs?page=${pagination.page}&limit=${pagination.limit}`
      );

      setLogs(response.data.logs);
      setPagination(response.data.pagination);
    } catch (error) {
      console.error('Erro ao carregar logs:', error);
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  const handleRefresh = () => {
    fetchLogs(true);
  };

  const goToPage = (page: number) => {
    setPagination(prev => ({ ...prev, page }));
  };

  const formatDate = (dateString: string) => {
    const date = new Date(dateString);
    const now = new Date();
    const diffMs = now.getTime() - date.getTime();
    const diffHours = Math.floor(diffMs / (1000 * 60 * 60));
    const diffDays = Math.floor(diffHours / 24);

    if (diffHours < 1) {
      const diffMinutes = Math.floor(diffMs / (1000 * 60));
      return diffMinutes < 1 ? 'Agora mesmo' : `${diffMinutes}m atrás`;
    } else if (diffHours < 24) {
      return `${diffHours}h atrás`;
    } else if (diffDays < 7) {
      return `${diffDays}d atrás`;
    } else {
      return date.toLocaleDateString('pt-BR', {
        day: '2-digit',
        month: '2-digit',
        year: 'numeric',
        hour: '2-digit',
        minute: '2-digit'
      });
    }
  };

  const getActionIcon = (acao: string) => {
    if (acao.includes('Cadastrou') || acao.includes('Criou')) {
      return '➕';
    } else if (acao.includes('Editou') || acao.includes('Atualizou')) {
      return '✏️';
    } else if (acao.includes('Removeu') || acao.includes('Excluiu')) {
      return '🗑️';
    } else if (acao.includes('Login') || acao.includes('Entrou')) {
      return '🔐';
    } else {
      return '📋';
    }
  };

  const getActionColor = (acao: string) => {
    if (acao.includes('Cadastrou') || acao.includes('Criou')) {
      return 'bg-green-50 border-green-200';
    } else if (acao.includes('Editou') || acao.includes('Atualizou')) {
      return 'bg-blue-50 border-blue-200';
    } else if (acao.includes('Removeu') || acao.includes('Excluiu')) {
      return 'bg-red-50 border-red-200';
    } else if (acao.includes('Login') || acao.includes('Entrou')) {
      return 'bg-yellow-50 border-yellow-200';
    } else {
      return 'bg-gray-50 border-gray-200';
    }
  };

  if (loading) {
    return <LoadingSpinner message="Carregando logs de atividade..." />;
  }

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <div className="bg-white shadow-sm border-b border-gray-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
          <div className="flex items-center justify-between">
            <div>
              <h1 className="text-3xl font-bold text-gray-900">Logs de Atividade</h1>
              <p className="text-gray-600 mt-1">
                Histórico de ações realizadas no sistema ({pagination.total} registros)
              </p>
            </div>
            <button
              onClick={handleRefresh}
              disabled={refreshing}
              className="flex items-center space-x-2 bg-blue-600 text-white px-4 py-2 rounded-lg hover:bg-blue-700 transition-colors disabled:opacity-50"
            >
              <RefreshCw className={`h-4 w-4 ${refreshing ? 'animate-spin' : ''}`} />
              <span>Atualizar</span>
            </button>
          </div>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Timeline de Logs */}
        <div className="bg-white rounded-lg shadow-md">
          {logs.length > 0 ? (
            <div className="divide-y divide-gray-200">
              {logs.map((log, index) => (
                <div key={log.id} className="p-6">
                  <div className="flex items-start space-x-4">
                    {/* Ícone da ação */}
                    <div className={`flex-shrink-0 w-10 h-10 rounded-full flex items-center justify-center text-lg ${getActionColor(log.acao)}`}>
                      {getActionIcon(log.acao)}
                    </div>

                    {/* Conteúdo */}
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center justify-between">
                        <div>
                          <h3 className="text-sm font-medium text-gray-900">
                            {log.acao}
                          </h3>
                          <p className="text-sm text-gray-600 mt-1">
                            {log.detalhes}
                          </p>
                        </div>
                        <div className="text-right text-sm text-gray-500">
                          <div className="flex items-center space-x-1">
                            <Clock className="h-3 w-3" />
                            <span>{formatDate(log.data_hora)}</span>
                          </div>
                        </div>
                      </div>
                      
                      <div className="flex items-center space-x-4 mt-3 text-xs text-gray-500">
                        <div className="flex items-center space-x-1">
                          <User className="h-3 w-3" />
                          <span>por {log.admin_nome}</span>
                        </div>
                        <div className="flex items-center space-x-1">
                          <Calendar className="h-3 w-3" />
                          <span>
                            {new Date(log.data_hora).toLocaleDateString('pt-BR', {
                              day: '2-digit',
                              month: '2-digit',
                              year: 'numeric',
                              hour: '2-digit',
                              minute: '2-digit'
                            })}
                          </span>
                        </div>
                      </div>
                    </div>

                    {/* Linha conectora */}
                    {index < logs.length - 1 && (
                      <div className="absolute left-11 mt-12 h-6 w-px bg-gray-200" 
                           style={{ marginLeft: '1.25rem' }}></div>
                    )}
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <div className="text-center py-16">
              <Activity className="h-16 w-16 text-gray-400 mx-auto mb-4" />
              <h3 className="text-xl font-semibold text-gray-600 mb-2">
                Nenhuma atividade registrada
              </h3>
              <p className="text-gray-500">
                As ações realizadas no sistema aparecerão aqui.
              </p>
            </div>
          )}
        </div>

        {/* Paginação */}
        {pagination.pages > 1 && (
          <div className="flex items-center justify-between mt-8 bg-white px-6 py-3 rounded-lg shadow-md">
            <div className="text-sm text-gray-700">
              Mostrando {((pagination.page - 1) * pagination.limit) + 1} até{' '}
              {Math.min(pagination.page * pagination.limit, pagination.total)} de{' '}
              {pagination.total} registros
            </div>
            
            <div className="flex items-center space-x-2">
              <button
                onClick={() => goToPage(pagination.page - 1)}
                disabled={pagination.page === 1}
                className="px-3 py-1 text-sm font-medium text-gray-500 bg-white border border-gray-300 rounded-md hover:bg-gray-50 disabled:opacity-50 disabled:cursor-not-allowed"
              >
                Anterior
              </button>

              <div className="flex space-x-1">
                {Array.from({ length: Math.min(5, pagination.pages) }, (_, i) => {
                  let pageNum;
                  if (pagination.pages <= 5) {
                    pageNum = i + 1;
                  } else if (pagination.page <= 3) {
                    pageNum = i + 1;
                  } else if (pagination.page >= pagination.pages - 2) {
                    pageNum = pagination.pages - 4 + i;
                  } else {
                    pageNum = pagination.page - 2 + i;
                  }

                  return (
                    <button
                      key={pageNum}
                      onClick={() => goToPage(pageNum)}
                      className={`px-3 py-1 text-sm font-medium rounded-md ${
                        pagination.page === pageNum
                          ? 'bg-blue-600 text-white'
                          : 'text-gray-500 bg-white border border-gray-300 hover:bg-gray-50'
                      }`}
                    >
                      {pageNum}
                    </button>
                  );
                })}
              </div>

              <button
                onClick={() => goToPage(pagination.page + 1)}
                disabled={pagination.page === pagination.pages}
                className="px-3 py-1 text-sm font-medium text-gray-500 bg-white border border-gray-300 rounded-md hover:bg-gray-50 disabled:opacity-50 disabled:cursor-not-allowed"
              >
                Próxima
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default AdminLogs;