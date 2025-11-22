import React, { useState, useEffect } from 'react';
import {
  Plus,
  Edit,
  Trash2,
  Search,
  CheckCircle,
  Clock,
  AlertTriangle,
  X,
  Save,
  AlertCircle,
  BookOpen,
  User,
  Calendar,
  Phone
} from 'lucide-react';


interface Loan {
  id: number;
  livro_id: number;
  nome_pessoa: string;
  contato: string | null;
  data_emprestimo: string;
  data_prevista_devolucao: string;
  data_devolucao: string | null;
  status: 'ativo' | 'devolvido' | 'atrasado';
  observacoes: string | null;
  livro?: {
    titulo: string;
    autor: string;
    imagem_capa: string | null;
  };
}

interface Book {
  id: number;
  titulo: string;
  autor: string;
  disponivel: number;
}

interface LoanFormData {
  livro_id: number;
  nome_pessoa: string;
  contato: string;
  data_emprestimo: string;
  data_prevista_devolucao: string;
  observacoes: string;
}

const AdminLoans: React.FC = () => {
  const [loans, setLoans] = useState<Loan[]>([]);
  const [books, setBooks] = useState<Book[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState<string>('');
  const [showModal, setShowModal] = useState(false);
  const [editingLoan, setEditingLoan] = useState<Loan | null>(null);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  const [formData, setFormData] = useState<LoanFormData>({
    livro_id: 0,
    nome_pessoa: '',
    contato: '',
    data_emprestimo: new Date().toISOString().split('T')[0],
    data_prevista_devolucao: new Date(Date.now() + 14 * 24 * 60 * 60 * 1000).toISOString().split('T')[0],
    observacoes: ''
  });

  useEffect(() => {
    fetchData();
  }, []);

  const fetchData = async () => {
    try {
      setLoading(true);

      const { data: loansData, error: loansError } = await supabase
        .from('emprestimos')
        .select('*')
        .order('created_at', { ascending: false });

      if (loansError) throw loansError;

      const { data: booksData, error: booksError } = await supabase
        .from('livros')
        .select('id, titulo, autor, disponivel, imagem_capa');

      if (booksError) throw booksError;

      const loansWithBooks = await Promise.all(
        (loansData || []).map(async (loan) => {
          const { data: bookData } = await supabase
            .from('livros')
            .select('titulo, autor, imagem_capa')
            .eq('id', loan.livro_id)
            .maybeSingle();

          return {
            ...loan,
            livro: bookData || undefined
          };
        })
      );

      setLoans(loansWithBooks);
      setBooks(booksData || []);
    } catch (error: any) {
      console.error('Erro ao carregar dados:', error);
      setError('Erro ao carregar dados');
    } finally {
      setLoading(false);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setSuccess('');

    if (!formData.livro_id || !formData.nome_pessoa || !formData.data_emprestimo || !formData.data_prevista_devolucao) {
      setError('Preencha todos os campos obrigatórios');
      return;
    }

    try {
      if (editingLoan) {
        const { error: updateError } = await supabase
          .from('emprestimos')
          .update({
            livro_id: formData.livro_id,
            nome_pessoa: formData.nome_pessoa,
            contato: formData.contato || null,
            data_emprestimo: formData.data_emprestimo,
            data_prevista_devolucao: formData.data_prevista_devolucao,
            observacoes: formData.observacoes || null
          })
          .eq('id', editingLoan.id);

        if (updateError) throw updateError;
        setSuccess('Empréstimo atualizado com sucesso!');
      } else {
        const { error: insertError } = await supabase
          .from('emprestimos')
          .insert({
            livro_id: formData.livro_id,
            nome_pessoa: formData.nome_pessoa,
            contato: formData.contato || null,
            data_emprestimo: formData.data_emprestimo,
            data_prevista_devolucao: formData.data_prevista_devolucao,
            status: 'ativo',
            observacoes: formData.observacoes || null
          });

        if (insertError) throw insertError;
        setSuccess('Empréstimo cadastrado com sucesso!');
      }

      resetForm();
      fetchData();
    } catch (error: any) {
      setError(error.message || 'Erro ao salvar empréstimo');
    }
  };

  const handleReturn = async (loan: Loan) => {
    if (!window.confirm(`Confirmar devolução do livro "${loan.livro?.titulo}"?`)) return;

    try {
      const { error: updateError } = await supabase
        .from('emprestimos')
        .update({
          status: 'devolvido',
          data_devolucao: new Date().toISOString().split('T')[0]
        })
        .eq('id', loan.id);

      if (updateError) throw updateError;

      setSuccess('Devolução registrada com sucesso!');
      fetchData();
    } catch (error: any) {
      setError(error.message || 'Erro ao registrar devolução');
    }
  };

  const handleDelete = async (loan: Loan) => {
    if (!window.confirm(`Confirma a exclusão deste empréstimo?`)) return;

    try {
      const { error: deleteError } = await supabase
        .from('emprestimos')
        .delete()
        .eq('id', loan.id);

      if (deleteError) throw deleteError;

      setSuccess('Empréstimo removido com sucesso!');
      fetchData();
    } catch (error: any) {
      setError(error.message || 'Erro ao remover empréstimo');
    }
  };

  const handleEdit = (loan: Loan) => {
    setEditingLoan(loan);
    setFormData({
      livro_id: loan.livro_id,
      nome_pessoa: loan.nome_pessoa,
      contato: loan.contato || '',
      data_emprestimo: loan.data_emprestimo,
      data_prevista_devolucao: loan.data_prevista_devolucao,
      observacoes: loan.observacoes || ''
    });
    setShowModal(true);
  };

  const resetForm = () => {
    setFormData({
      livro_id: 0,
      nome_pessoa: '',
      contato: '',
      data_emprestimo: new Date().toISOString().split('T')[0],
      data_prevista_devolucao: new Date(Date.now() + 14 * 24 * 60 * 60 * 1000).toISOString().split('T')[0],
      observacoes: ''
    });
    setEditingLoan(null);
    setShowModal(false);
  };

  const getStatusBadge = (loan: Loan) => {
    const isLate = loan.status === 'ativo' && new Date(loan.data_prevista_devolucao) < new Date();

    if (loan.status === 'devolvido') {
      return (
        <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-green-100 text-green-800">
          <CheckCircle className="h-3 w-3 mr-1" />
          Devolvido
        </span>
      );
    }

    if (isLate) {
      return (
        <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-red-100 text-red-800">
          <AlertTriangle className="h-3 w-3 mr-1" />
          Atrasado
        </span>
      );
    }

    return (
      <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-yellow-100 text-yellow-800">
        <Clock className="h-3 w-3 mr-1" />
        Ativo
      </span>
    );
  };

  const filteredLoans = loans.filter(loan => {
    const matchesSearch =
      loan.nome_pessoa.toLowerCase().includes(searchTerm.toLowerCase()) ||
      loan.livro?.titulo.toLowerCase().includes(searchTerm.toLowerCase()) ||
      loan.livro?.autor.toLowerCase().includes(searchTerm.toLowerCase());

    const isLate = loan.status === 'ativo' && new Date(loan.data_prevista_devolucao) < new Date();
    const actualStatus = loan.status === 'devolvido' ? 'devolvido' : isLate ? 'atrasado' : 'ativo';

    const matchesStatus = statusFilter === '' || actualStatus === statusFilter;

    return matchesSearch && matchesStatus;
  });

  const stats = {
    total: loans.length,
    active: loans.filter(l => l.status === 'ativo' && new Date(l.data_prevista_devolucao) >= new Date()).length,
    late: loans.filter(l => l.status === 'ativo' && new Date(l.data_prevista_devolucao) < new Date()).length,
    returned: loans.filter(l => l.status === 'devolvido').length
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-4 border-blue-500 border-t-transparent mx-auto mb-4"></div>
          <p className="text-gray-600">Carregando empréstimos...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="bg-white shadow-sm border-b border-gray-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
          <div className="flex items-center justify-between">
            <div>
              <h1 className="text-3xl font-bold text-gray-900">Gerenciar Empréstimos</h1>
              <p className="text-gray-600 mt-1">{loans.length} empréstimos registrados</p>
            </div>
            <button
              onClick={() => setShowModal(true)}
              className="flex items-center space-x-2 bg-blue-600 text-white px-4 py-2 rounded-lg hover:bg-blue-700 transition-colors"
            >
              <Plus className="h-4 w-4" />
              <span>Novo Empréstimo</span>
            </button>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mt-6">
            <div className="bg-blue-50 rounded-lg p-4 border border-blue-200">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-blue-600 font-medium">Total</p>
                  <p className="text-2xl font-bold text-blue-900">{stats.total}</p>
                </div>
                <BookOpen className="h-8 w-8 text-blue-500" />
              </div>
            </div>

            <div className="bg-yellow-50 rounded-lg p-4 border border-yellow-200">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-yellow-600 font-medium">Ativos</p>
                  <p className="text-2xl font-bold text-yellow-900">{stats.active}</p>
                </div>
                <Clock className="h-8 w-8 text-yellow-500" />
              </div>
            </div>

            <div className="bg-red-50 rounded-lg p-4 border border-red-200">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-red-600 font-medium">Atrasados</p>
                  <p className="text-2xl font-bold text-red-900">{stats.late}</p>
                </div>
                <AlertTriangle className="h-8 w-8 text-red-500" />
              </div>
            </div>

            <div className="bg-green-50 rounded-lg p-4 border border-green-200">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-green-600 font-medium">Devolvidos</p>
                  <p className="text-2xl font-bold text-green-900">{stats.returned}</p>
                </div>
                <CheckCircle className="h-8 w-8 text-green-500" />
              </div>
            </div>
          </div>
        </div>
      </div>

      {error && (
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4">
          <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded-lg flex items-center">
            <AlertCircle className="h-5 w-5 mr-2" />
            {error}
          </div>
        </div>
      )}

      {success && (
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4">
          <div className="bg-green-50 border border-green-200 text-green-700 px-4 py-3 rounded-lg">
            {success}
          </div>
        </div>
      )}

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="bg-white rounded-lg shadow-md p-6 mb-8">
          <div className="flex flex-col md:flex-row gap-4">
            <div className="flex-1">
              <div className="relative">
                <input
                  type="text"
                  placeholder="Buscar por pessoa, livro ou autor..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  className="w-full px-4 py-2 pl-10 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                />
                <Search className="absolute left-3 top-2.5 h-5 w-5 text-gray-400" />
              </div>
            </div>

            <div className="md:w-64">
              <select
                value={statusFilter}
                onChange={(e) => setStatusFilter(e.target.value)}
                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              >
                <option value="">Todos os status</option>
                <option value="ativo">Ativos</option>
                <option value="atrasado">Atrasados</option>
                <option value="devolvido">Devolvidos</option>
              </select>
            </div>
          </div>
        </div>

        <div className="bg-white rounded-lg shadow-md overflow-hidden">
          <div className="overflow-x-auto">
            <table className="min-w-full divide-y divide-gray-200">
              <thead className="bg-gray-50">
                <tr>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Livro
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Pessoa
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Datas
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Status
                  </th>
                  <th className="px-6 py-3 text-right text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Ações
                  </th>
                </tr>
              </thead>
              <tbody className="bg-white divide-y divide-gray-200">
                {filteredLoans.map((loan) => (
                  <tr key={loan.id} className="hover:bg-gray-50">
                    <td className="px-6 py-4">
                      <div className="flex items-center">
                        <div className="flex-shrink-0 h-16 w-12">
                          {loan.livro?.imagem_capa ? (
                            <img
                              src={loan.livro.imagem_capa}
                              alt={loan.livro?.titulo}
                              className="h-16 w-12 object-cover rounded border"
                            />
                          ) : (
                            <div className="h-16 w-12 bg-gray-200 rounded border flex items-center justify-center">
                              <BookOpen className="h-6 w-6 text-gray-400" />
                            </div>
                          )}
                        </div>
                        <div className="ml-4">
                          <div className="text-sm font-medium text-gray-900">
                            {loan.livro?.titulo || 'Livro não encontrado'}
                          </div>
                          <div className="text-sm text-gray-500">
                            {loan.livro?.autor}
                          </div>
                        </div>
                      </div>
                    </td>
                    <td className="px-6 py-4">
                      <div className="flex items-start space-x-2">
                        <User className="h-4 w-4 text-gray-400 mt-0.5" />
                        <div>
                          <div className="text-sm font-medium text-gray-900">
                            {loan.nome_pessoa}
                          </div>
                          {loan.contato && (
                            <div className="text-sm text-gray-500 flex items-center">
                              <Phone className="h-3 w-3 mr-1" />
                              {loan.contato}
                            </div>
                          )}
                        </div>
                      </div>
                    </td>
                    <td className="px-6 py-4">
                      <div className="space-y-1">
                        <div className="text-xs text-gray-500 flex items-center">
                          <Calendar className="h-3 w-3 mr-1" />
                          Empréstimo: {new Date(loan.data_emprestimo).toLocaleDateString('pt-BR')}
                        </div>
                        <div className="text-xs text-gray-500 flex items-center">
                          <Calendar className="h-3 w-3 mr-1" />
                          Devolução: {new Date(loan.data_prevista_devolucao).toLocaleDateString('pt-BR')}
                        </div>
                        {loan.data_devolucao && (
                          <div className="text-xs text-green-600 flex items-center">
                            <CheckCircle className="h-3 w-3 mr-1" />
                            Devolvido: {new Date(loan.data_devolucao).toLocaleDateString('pt-BR')}
                          </div>
                        )}
                      </div>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      {getStatusBadge(loan)}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-right text-sm font-medium">
                      <div className="flex items-center justify-end space-x-2">
                        {loan.status === 'ativo' && (
                          <button
                            onClick={() => handleReturn(loan)}
                            className="text-green-600 hover:text-green-700 p-2 hover:bg-green-50 rounded-lg transition-colors"
                            title="Registrar Devolução"
                          >
                            <CheckCircle className="h-4 w-4" />
                          </button>
                        )}
                        <button
                          onClick={() => handleEdit(loan)}
                          className="text-blue-600 hover:text-blue-700 p-2 hover:bg-blue-50 rounded-lg transition-colors"
                          title="Editar"
                        >
                          <Edit className="h-4 w-4" />
                        </button>
                        <button
                          onClick={() => handleDelete(loan)}
                          className="text-red-600 hover:text-red-700 p-2 hover:bg-red-50 rounded-lg transition-colors"
                          title="Excluir"
                        >
                          <Trash2 className="h-4 w-4" />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          {filteredLoans.length === 0 && (
            <div className="text-center py-12">
              <BookOpen className="h-12 w-12 text-gray-400 mx-auto mb-4" />
              <p className="text-gray-500">Nenhum empréstimo encontrado</p>
            </div>
          )}
        </div>
      </div>

      {showModal && (
        <div className="fixed inset-0 z-50 overflow-y-auto">
          <div className="flex items-center justify-center min-h-screen pt-4 px-4 pb-20 text-center sm:block sm:p-0">
            <div className="fixed inset-0 bg-gray-500 bg-opacity-75 transition-opacity"></div>

            <div className="inline-block align-bottom bg-white rounded-lg text-left overflow-hidden shadow-xl transform transition-all sm:my-8 sm:align-middle sm:max-w-2xl sm:w-full">
              <form onSubmit={handleSubmit}>
                <div className="bg-white px-4 pt-5 pb-4 sm:p-6 sm:pb-4">
                  <div className="flex items-center justify-between mb-4">
                    <h3 className="text-lg font-medium text-gray-900">
                      {editingLoan ? 'Editar Empréstimo' : 'Novo Empréstimo'}
                    </h3>
                    <button
                      type="button"
                      onClick={resetForm}
                      className="text-gray-400 hover:text-gray-600"
                    >
                      <X className="h-6 w-6" />
                    </button>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div className="md:col-span-2">
                      <label className="block text-sm font-medium text-gray-700 mb-2">
                        Livro *
                      </label>
                      <select
                        required
                        value={formData.livro_id}
                        onChange={(e) => setFormData({ ...formData, livro_id: parseInt(e.target.value) })}
                        className="w-full px-3 py-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                        disabled={!!editingLoan}
                      >
                        <option value={0}>Selecione um livro</option>
                        {books
                          .filter(book => book.disponivel > 0 || editingLoan?.livro_id === book.id)
                          .map(book => (
                            <option key={book.id} value={book.id}>
                              {book.titulo} - {book.autor} (Disponível: {book.disponivel})
                            </option>
                          ))}
                      </select>
                    </div>

                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-2">
                        Nome da Pessoa *
                      </label>
                      <input
                        type="text"
                        required
                        value={formData.nome_pessoa}
                        onChange={(e) => setFormData({ ...formData, nome_pessoa: e.target.value })}
                        className="w-full px-3 py-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                      />
                    </div>

                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-2">
                        Contato
                      </label>
                      <input
                        type="text"
                        value={formData.contato}
                        onChange={(e) => setFormData({ ...formData, contato: e.target.value })}
                        placeholder="Telefone ou email"
                        className="w-full px-3 py-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                      />
                    </div>

                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-2">
                        Data do Empréstimo *
                      </label>
                      <input
                        type="date"
                        required
                        value={formData.data_emprestimo}
                        onChange={(e) => setFormData({ ...formData, data_emprestimo: e.target.value })}
                        className="w-full px-3 py-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                      />
                    </div>

                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-2">
                        Data Prevista de Devolução *
                      </label>
                      <input
                        type="date"
                        required
                        value={formData.data_prevista_devolucao}
                        onChange={(e) => setFormData({ ...formData, data_prevista_devolucao: e.target.value })}
                        className="w-full px-3 py-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                      />
                    </div>

                    <div className="md:col-span-2">
                      <label className="block text-sm font-medium text-gray-700 mb-2">
                        Observações
                      </label>
                      <textarea
                        rows={3}
                        value={formData.observacoes}
                        onChange={(e) => setFormData({ ...formData, observacoes: e.target.value })}
                        className="w-full px-3 py-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                        placeholder="Informações adicionais sobre o empréstimo..."
                      />
                    </div>
                  </div>
                </div>

                <div className="bg-gray-50 px-4 py-3 sm:px-6 sm:flex sm:flex-row-reverse">
                  <button
                    type="submit"
                    className="w-full inline-flex justify-center items-center rounded-md border border-transparent shadow-sm px-4 py-2 bg-blue-600 text-base font-medium text-white hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500 sm:ml-3 sm:w-auto sm:text-sm"
                  >
                    <Save className="h-4 w-4 mr-2" />
                    {editingLoan ? 'Atualizar' : 'Cadastrar'}
                  </button>
                  <button
                    type="button"
                    onClick={resetForm}
                    className="mt-3 w-full inline-flex justify-center rounded-md border border-gray-300 shadow-sm px-4 py-2 bg-white text-base font-medium text-gray-700 hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500 sm:mt-0 sm:ml-3 sm:w-auto sm:text-sm"
                  >
                    Cancelar
                  </button>
                </div>
              </form>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default AdminLoans;
