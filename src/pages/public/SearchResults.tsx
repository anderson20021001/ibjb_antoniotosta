import React, { useState, useEffect } from 'react';
import { useLocation, Link } from 'react-router-dom';
import { Search, Filter, X, BookOpen, ArrowLeft, ArrowRight } from 'lucide-react';
import axios from 'axios';
import BookCard from '../../components/common/BookCard';
import LoadingSpinner from '../../components/common/LoadingSpinner';

interface Book {
  id: number;
  titulo: string;
  autor: string;
  categoria_nome: string;
  categoria_cor: string;
  imagem_capa?: string;
  ano_publicacao?: number;
  disponivel: number;
  quantidade: number;
  localizacao?: string;
}

interface Category {
  id: number;
  nome: string;
  cor: string;
  total_livros: number;
}

interface Pagination {
  page: number;
  limit: number;
  total: number;
  pages: number;
}

const SearchResults: React.FC = () => {
  const location = useLocation();
  const [books, setBooks] = useState<Book[]>([]);
  const [categories, setCategories] = useState<Category[]>([]);
  const [loading, setLoading] = useState(true);
  const [showFilters, setShowFilters] = useState(false);
  const [pagination, setPagination] = useState<Pagination>({
    page: 1,
    limit: 12,
    total: 0,
    pages: 0
  });

  const searchParams = new URLSearchParams(location.search);
  const query = searchParams.get('q') || '';
  const categoria = searchParams.get('categoria') || '';
  const autor = searchParams.get('autor') || '';
  const currentPage = parseInt(searchParams.get('page') || '1');

  useEffect(() => {
    fetchCategories();
  }, []);

  useEffect(() => {
    fetchBooks();
  }, [location.search]);

  const fetchCategories = async () => {
    try {
      const response = await axios.get('http://localhost:3001/api/categories');
      setCategories(response.data);
    } catch (error) {
      console.error('Erro ao carregar categorias:', error);
    }
  };

  const fetchBooks = async () => {
    try {
      setLoading(true);
      const params = new URLSearchParams();
      
      if (query) params.append('search', query);
      if (categoria) params.append('categoria', categoria);
      if (autor) params.append('autor', autor);
      params.append('page', currentPage.toString());
      params.append('limit', '12');

      const response = await axios.get(`http://localhost:3001/api/books?${params}`);
      setBooks(response.data.livros);
      setPagination(response.data.pagination);
    } catch (error) {
      console.error('Erro ao buscar livros:', error);
    } finally {
      setLoading(false);
    }
  };

  const updateSearch = (newParams: Record<string, string>) => {
    const params = new URLSearchParams(location.search);
    
    Object.entries(newParams).forEach(([key, value]) => {
      if (value) {
        params.set(key, value);
      } else {
        params.delete(key);
      }
    });

    // Reset para página 1 quando há mudança nos filtros
    if (newParams.q !== undefined || newParams.categoria !== undefined || newParams.autor !== undefined) {
      params.set('page', '1');
    }

    const newSearch = params.toString();
    window.history.pushState({}, '', `${location.pathname}${newSearch ? `?${newSearch}` : ''}`);
    
    // Trigger manual search since we're not using navigate
    setTimeout(() => fetchBooks(), 0);
  };

  const clearFilters = () => {
    window.history.pushState({}, '', '/buscar');
    setTimeout(() => fetchBooks(), 0);
  };

  const goToPage = (page: number) => {
    updateSearch({ page: page.toString() });
  };

  const hasActiveFilters = query || categoria || autor;

  return (
    <div className="min-h-screen bg-gray-50 py-8">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Header */}
        <div className="mb-8">
          <div className="flex items-center justify-between mb-4">
            <div>
              <h1 className="text-3xl font-bold text-gray-900">
                {hasActiveFilters ? 'Resultados da Busca' : 'Catálogo Completo'}
              </h1>
              <p className="text-gray-600 mt-1">
                {loading ? 'Buscando...' : `${pagination.total} livro${pagination.total !== 1 ? 's' : ''} encontrado${pagination.total !== 1 ? 's' : ''}`}
              </p>
            </div>
            
            <button
              onClick={() => setShowFilters(!showFilters)}
              className="lg:hidden flex items-center space-x-2 px-4 py-2 bg-white border border-gray-300 rounded-lg hover:bg-gray-50 transition-colors"
            >
              <Filter className="h-4 w-4" />
              <span>Filtros</span>
            </button>
          </div>

          {/* Filtros ativos */}
          {hasActiveFilters && (
            <div className="flex flex-wrap items-center gap-2 mb-4">
              <span className="text-sm font-medium text-gray-700">Filtros ativos:</span>
              
              {query && (
                <div className="flex items-center bg-blue-100 text-blue-800 px-3 py-1 rounded-full text-sm">
                  <span>Busca: "{query}"</span>
                  <button
                    onClick={() => updateSearch({ q: '' })}
                    className="ml-2 hover:bg-blue-200 rounded-full p-1"
                  >
                    <X className="h-3 w-3" />
                  </button>
                </div>
              )}
              
              {categoria && (
                <div className="flex items-center bg-green-100 text-green-800 px-3 py-1 rounded-full text-sm">
                  <span>Categoria: {categoria}</span>
                  <button
                    onClick={() => updateSearch({ categoria: '' })}
                    className="ml-2 hover:bg-green-200 rounded-full p-1"
                  >
                    <X className="h-3 w-3" />
                  </button>
                </div>
              )}
              
              {autor && (
                <div className="flex items-center bg-purple-100 text-purple-800 px-3 py-1 rounded-full text-sm">
                  <span>Autor: {autor}</span>
                  <button
                    onClick={() => updateSearch({ autor: '' })}
                    className="ml-2 hover:bg-purple-200 rounded-full p-1"
                  >
                    <X className="h-3 w-3" />
                  </button>
                </div>
              )}
              
              <button
                onClick={clearFilters}
                className="text-red-600 hover:text-red-700 text-sm font-medium"
              >
                Limpar todos
              </button>
            </div>
          )}
        </div>

        <div className="lg:flex lg:space-x-8">
          {/* Sidebar com filtros */}
          <aside className={`lg:w-1/4 ${showFilters ? 'block' : 'hidden lg:block'}`}>
            <div className="bg-white rounded-lg shadow-md p-6 space-y-6 sticky top-24">
              <div>
                <h3 className="text-lg font-semibold text-gray-900 mb-4">Buscar</h3>
                <div className="relative">
                  <input
                    type="text"
                    placeholder="Título, autor..."
                    defaultValue={query}
                    onKeyPress={(e) => {
                      if (e.key === 'Enter') {
                        updateSearch({ q: e.currentTarget.value });
                      }
                    }}
                    className="w-full px-4 py-2 pl-10 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  />
                  <Search className="absolute left-3 top-2.5 h-5 w-5 text-gray-400" />
                </div>
              </div>

              <div>
                <h3 className="text-lg font-semibold text-gray-900 mb-4">Categorias</h3>
                <div className="space-y-2">
                  <button
                    onClick={() => updateSearch({ categoria: '' })}
                    className={`w-full text-left px-3 py-2 rounded-md transition-colors ${
                      !categoria ? 'bg-blue-100 text-blue-800' : 'hover:bg-gray-100'
                    }`}
                  >
                    Todas as categorias
                  </button>
                  {categories.map((cat) => (
                    <button
                      key={cat.id}
                      onClick={() => updateSearch({ categoria: cat.nome })}
                      className={`w-full text-left px-3 py-2 rounded-md transition-colors flex items-center justify-between ${
                        categoria === cat.nome ? 'text-white' : 'hover:bg-gray-100'
                      }`}
                      style={{
                        backgroundColor: categoria === cat.nome ? cat.cor : undefined
                      }}
                    >
                      <span>{cat.nome}</span>
                      <span className="text-xs bg-black bg-opacity-20 px-2 py-1 rounded-full">
                        {cat.total_livros}
                      </span>
                    </button>
                  ))}
                </div>
              </div>

              <div>
                <h3 className="text-lg font-semibold text-gray-900 mb-4">Autor</h3>
                <input
                  type="text"
                  placeholder="Nome do autor"
                  defaultValue={autor}
                  onKeyPress={(e) => {
                    if (e.key === 'Enter') {
                      updateSearch({ autor: e.currentTarget.value });
                    }
                  }}
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                />
              </div>
            </div>
          </aside>

          {/* Resultados */}
          <main className="lg:w-3/4">
            {loading ? (
              <LoadingSpinner message="Buscando livros..." />
            ) : books.length > 0 ? (
              <>
                <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-6 mb-8">
                  {books.map((book) => (
                    <BookCard key={book.id} {...book} />
                  ))}
                </div>

                {/* Paginação */}
                {pagination.pages > 1 && (
                  <div className="flex items-center justify-center space-x-2 mt-8">
                    <button
                      onClick={() => goToPage(currentPage - 1)}
                      disabled={currentPage === 1}
                      className="flex items-center px-3 py-2 text-sm font-medium text-gray-500 bg-white border border-gray-300 rounded-lg hover:bg-gray-50 disabled:opacity-50 disabled:cursor-not-allowed"
                    >
                      <ArrowLeft className="h-4 w-4 mr-1" />
                      Anterior
                    </button>

                    <div className="flex space-x-1">
                      {Array.from({ length: Math.min(5, pagination.pages) }, (_, i) => {
                        let pageNum;
                        if (pagination.pages <= 5) {
                          pageNum = i + 1;
                        } else if (currentPage <= 3) {
                          pageNum = i + 1;
                        } else if (currentPage >= pagination.pages - 2) {
                          pageNum = pagination.pages - 4 + i;
                        } else {
                          pageNum = currentPage - 2 + i;
                        }

                        return (
                          <button
                            key={pageNum}
                            onClick={() => goToPage(pageNum)}
                            className={`px-3 py-2 text-sm font-medium rounded-lg ${
                              currentPage === pageNum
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
                      onClick={() => goToPage(currentPage + 1)}
                      disabled={currentPage === pagination.pages}
                      className="flex items-center px-3 py-2 text-sm font-medium text-gray-500 bg-white border border-gray-300 rounded-lg hover:bg-gray-50 disabled:opacity-50 disabled:cursor-not-allowed"
                    >
                      Próxima
                      <ArrowRight className="h-4 w-4 ml-1" />
                    </button>
                  </div>
                )}
              </>
            ) : (
              <div className="text-center py-16">
                <BookOpen className="h-16 w-16 text-gray-400 mx-auto mb-4" />
                <h3 className="text-xl font-semibold text-gray-600 mb-2">
                  Nenhum livro encontrado
                </h3>
                <p className="text-gray-500 mb-6">
                  Tente ajustar os filtros ou usar termos de busca diferentes.
                </p>
                <Link
                  to="/"
                  className="inline-flex items-center space-x-2 text-blue-600 hover:text-blue-700 font-medium"
                >
                  <ArrowLeft className="h-4 w-4" />
                  <span>Voltar ao início</span>
                </Link>
              </div>
            )}
          </main>
        </div>
      </div>
    </div>
  );
};

export default SearchResults;