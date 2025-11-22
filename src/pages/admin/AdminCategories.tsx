import React, { useState, useEffect } from 'react';
import { Plus, Edit, Trash2, Palette, Tag, AlertCircle, Save, X } from 'lucide-react';
import axios from 'axios';
import LoadingSpinner from '../../components/common/LoadingSpinner';

interface Category {
  id: number;
  nome: string;
  cor: string;
  total_livros: number;
}

const AdminCategories: React.FC = () => {
  const [categories, setCategories] = useState<Category[]>([]);
  const [loading, setLoading] = useState(true);
  const [showModal, setShowModal] = useState(false);
  const [editingCategory, setEditingCategory] = useState<Category | null>(null);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  const [formData, setFormData] = useState({
    nome: '',
    cor: '#3B82F6'
  });

  const predefinedColors = [
    '#3B82F6', // Blue
    '#10B981', // Green
    '#F59E0B', // Yellow
    '#EF4444', // Red
    '#8B5CF6', // Purple
    '#F97316', // Orange
    '#06B6D4', // Cyan
    '#84CC16', // Lime
    '#EC4899', // Pink
    '#6B7280'  // Gray
  ];

  useEffect(() => {
    fetchCategories();
  }, []);

  const fetchCategories = async () => {
    try {
      setLoading(true);
      const response = await axios.get('http://localhost:3001/api/categories');
      setCategories(response.data);
    } catch (error) {
      console.error('Erro ao carregar categorias:', error);
      setError('Erro ao carregar categorias');
    } finally {
      setLoading(false);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setSuccess('');

    if (!formData.nome.trim()) {
      setError('Nome da categoria é obrigatório');
      return;
    }

    try {
      if (editingCategory) {
        await axios.put(`http://localhost:3001/api/categories/${editingCategory.id}`, formData);
        setSuccess('Categoria atualizada com sucesso!');
      } else {
        await axios.post('http://localhost:3001/api/categories', formData);
        setSuccess('Categoria criada com sucesso!');
      }

      resetForm();
      fetchCategories();
    } catch (error: any) {
      setError(error.response?.data?.error || 'Erro ao salvar categoria');
    }
  };

  const handleEdit = (category: Category) => {
    setEditingCategory(category);
    setFormData({
      nome: category.nome,
      cor: category.cor
    });
    setShowModal(true);
  };

  const handleDelete = async (category: Category) => {
    if (category.total_livros > 0) {
      setError(`Não é possível excluir a categoria "${category.nome}" pois ela possui ${category.total_livros} livro(s) cadastrado(s).`);
      return;
    }

    if (!window.confirm(`Confirma a exclusão da categoria "${category.nome}"?`)) return;

    try {
      await axios.delete(`http://localhost:3001/api/categories/${category.id}`);
      setSuccess('Categoria removida com sucesso!');
      fetchCategories();
    } catch (error: any) {
      setError(error.response?.data?.error || 'Erro ao remover categoria');
    }
  };

  const resetForm = () => {
    setFormData({ nome: '', cor: '#3B82F6' });
    setEditingCategory(null);
    setShowModal(false);
  };

  const clearMessages = () => {
    setError('');
    setSuccess('');
  };

  if (loading) {
    return <LoadingSpinner message="Carregando categorias..." />;
  }

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <div className="bg-white shadow-sm border-b border-gray-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
          <div className="flex items-center justify-between">
            <div>
              <h1 className="text-3xl font-bold text-gray-900">Gerenciar Categorias</h1>
              <p className="text-gray-600 mt-1">{categories.length} categorias cadastradas</p>
            </div>
            <button
              onClick={() => {
                clearMessages();
                setShowModal(true);
              }}
              className="flex items-center space-x-2 bg-blue-600 text-white px-4 py-2 rounded-lg hover:bg-blue-700 transition-colors"
            >
              <Plus className="h-4 w-4" />
              <span>Nova Categoria</span>
            </button>
          </div>
        </div>
      </div>

      {/* Mensagens */}
      {error && (
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4">
          <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded-lg flex items-center">
            <AlertCircle className="h-5 w-5 mr-2 flex-shrink-0" />
            <span>{error}</span>
            <button
              onClick={() => setError('')}
              className="ml-auto text-red-500 hover:text-red-700"
            >
              <X className="h-4 w-4" />
            </button>
          </div>
        </div>
      )}

      {success && (
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4">
          <div className="bg-green-50 border border-green-200 text-green-700 px-4 py-3 rounded-lg flex items-center">
            <span>{success}</span>
            <button
              onClick={() => setSuccess('')}
              className="ml-auto text-green-500 hover:text-green-700"
            >
              <X className="h-4 w-4" />
            </button>
          </div>
        </div>
      )}

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Grid de Categorias */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
          {categories.map((category) => (
            <div
              key={category.id}
              className="bg-white rounded-lg shadow-md hover:shadow-lg transition-all duration-300 overflow-hidden"
            >
              {/* Header da categoria com cor */}
              <div
                className="h-24 flex items-center justify-center relative"
                style={{ backgroundColor: category.cor }}
              >
                <Tag className="h-8 w-8 text-white" />
                <div className="absolute top-2 right-2 flex space-x-1">
                  <button
                    onClick={() => handleEdit(category)}
                    className="p-1.5 bg-white bg-opacity-20 rounded-lg hover:bg-opacity-30 transition-colors text-white"
                    title="Editar"
                  >
                    <Edit className="h-3 w-3" />
                  </button>
                  <button
                    onClick={() => handleDelete(category)}
                    className="p-1.5 bg-white bg-opacity-20 rounded-lg hover:bg-opacity-30 transition-colors text-white"
                    title="Excluir"
                  >
                    <Trash2 className="h-3 w-3" />
                  </button>
                </div>
              </div>

              {/* Conteúdo da categoria */}
              <div className="p-4">
                <div className="text-center">
                  <h3 className="text-lg font-semibold text-gray-900 mb-2 line-clamp-1">
                    {category.nome}
                  </h3>
                  <div className="flex items-center justify-center space-x-4 text-sm text-gray-600">
                    <div className="flex items-center space-x-1">
                      <div
                        className="w-3 h-3 rounded-full border border-gray-300"
                        style={{ backgroundColor: category.cor }}
                      ></div>
                      <span className="font-mono text-xs">{category.cor}</span>
                    </div>
                  </div>
                  <div className="mt-3 text-center">
                    <span className="inline-flex items-center px-3 py-1 rounded-full text-sm font-medium bg-gray-100 text-gray-800">
                      {category.total_livros} livro{category.total_livros !== 1 ? 's' : ''}
                    </span>
                  </div>
                </div>
              </div>
            </div>
          ))}
        </div>

        {categories.length === 0 && (
          <div className="text-center py-12">
            <Tag className="h-16 w-16 text-gray-400 mx-auto mb-4" />
            <h3 className="text-xl font-semibold text-gray-600 mb-2">
              Nenhuma categoria cadastrada
            </h3>
            <p className="text-gray-500 mb-6">
              Crie sua primeira categoria para organizar os livros da biblioteca.
            </p>
            <button
              onClick={() => setShowModal(true)}
              className="inline-flex items-center space-x-2 bg-blue-600 text-white px-6 py-3 rounded-lg hover:bg-blue-700 transition-colors"
            >
              <Plus className="h-4 w-4" />
              <span>Criar Primeira Categoria</span>
            </button>
          </div>
        )}
      </div>

      {/* Modal de Cadastro/Edição */}
      {showModal && (
        <div className="fixed inset-0 z-50 overflow-y-auto">
          <div className="flex items-center justify-center min-h-screen pt-4 px-4 pb-20 text-center sm:block sm:p-0">
            <div className="fixed inset-0 bg-gray-500 bg-opacity-75 transition-opacity"></div>

            <div className="inline-block align-bottom bg-white rounded-lg text-left overflow-hidden shadow-xl transform transition-all sm:my-8 sm:align-middle sm:max-w-md sm:w-full">
              <form onSubmit={handleSubmit}>
                <div className="bg-white px-4 pt-5 pb-4 sm:p-6 sm:pb-4">
                  <div className="flex items-center justify-between mb-4">
                    <h3 className="text-lg font-medium text-gray-900">
                      {editingCategory ? 'Editar Categoria' : 'Nova Categoria'}
                    </h3>
                    <button
                      type="button"
                      onClick={resetForm}
                      className="text-gray-400 hover:text-gray-600"
                    >
                      <X className="h-6 w-6" />
                    </button>
                  </div>

                  <div className="space-y-4">
                    {/* Nome da Categoria */}
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-2">
                        Nome da Categoria *
                      </label>
                      <input
                        type="text"
                        required
                        value={formData.nome}
                        onChange={(e) => setFormData({ ...formData, nome: e.target.value })}
                        className="w-full px-3 py-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                        placeholder="Ex: Teologia, Devocionais..."
                      />
                    </div>

                    {/* Cor da Categoria */}
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-2">
                        Cor da Categoria
                      </label>
                      
                      {/* Preview da cor selecionada */}
                      <div className="mb-3 p-4 rounded-lg text-center text-white font-medium"
                           style={{ backgroundColor: formData.cor }}>
                        {formData.nome || 'Categoria de Exemplo'}
                      </div>

                      {/* Cores predefinidas */}
                      <div className="grid grid-cols-5 gap-2 mb-3">
                        {predefinedColors.map((color) => (
                          <button
                            key={color}
                            type="button"
                            onClick={() => setFormData({ ...formData, cor: color })}
                            className={`w-full h-10 rounded-md border-2 transition-all ${
                              formData.cor === color
                                ? 'border-gray-800 scale-110'
                                : 'border-gray-300 hover:scale-105'
                            }`}
                            style={{ backgroundColor: color }}
                            title={color}
                          />
                        ))}
                      </div>

                      {/* Input de cor personalizada */}
                      <div className="flex items-center space-x-3">
                        <input
                          type="color"
                          value={formData.cor}
                          onChange={(e) => setFormData({ ...formData, cor: e.target.value })}
                          className="w-12 h-10 border border-gray-300 rounded-md cursor-pointer"
                        />
                        <input
                          type="text"
                          value={formData.cor}
                          onChange={(e) => setFormData({ ...formData, cor: e.target.value })}
                          className="flex-1 px-3 py-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-blue-500 focus:border-transparent font-mono text-sm"
                          placeholder="#3B82F6"
                          pattern="^#[0-9A-Fa-f]{6}$"
                        />
                      </div>
                    </div>
                  </div>
                </div>

                <div className="bg-gray-50 px-4 py-3 sm:px-6 sm:flex sm:flex-row-reverse">
                  <button
                    type="submit"
                    className="w-full inline-flex justify-center items-center rounded-md border border-transparent shadow-sm px-4 py-2 bg-blue-600 text-base font-medium text-white hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500 sm:ml-3 sm:w-auto sm:text-sm"
                  >
                    <Save className="h-4 w-4 mr-2" />
                    {editingCategory ? 'Atualizar' : 'Criar'}
                  </button>
                  <button
                    type="button"
                    onClick={resetForm}
                    className="mt-3 w-full inline-flex justify-center rounded-md border border-gray-300 shadow-sm px-4 py-2 bg-white text-base font-medium text-gray-700 hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500 sm:mt-0 sm:ml-3 sm:w-auto sm:text-sm"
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

export default AdminCategories;