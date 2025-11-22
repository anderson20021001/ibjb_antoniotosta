import React, { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import { ArrowLeft, Calendar, MapPin, BookOpen, User, Building, Hash, ChevronRight } from 'lucide-react';
import axios from 'axios';
import LoadingSpinner from '../../components/common/LoadingSpinner';

interface BookDetails {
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
  isbn?: string;
  editora?: string;
  descricao?: string;
  criado_em: string;
}

const BookDetails: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const [book, setBook] = useState<BookDetails | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    fetchBook();
  }, [id]);

  const fetchBook = async () => {
    try {
      setLoading(true);
      const response = await axios.get(`http://localhost:3001/api/books/${id}`);
      setBook(response.data);
    } catch (error) {
      console.error('Erro ao carregar livro:', error);
      setError('Livro não encontrado');
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return <LoadingSpinner message="Carregando detalhes do livro..." />;
  }

  if (error || !book) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center space-y-4">
          <BookOpen className="h-16 w-16 text-gray-400 mx-auto" />
          <h2 className="text-2xl font-bold text-gray-600">Livro não encontrado</h2>
          <p className="text-gray-500">O livro que você está procurando não existe ou foi removido.</p>
          <Link
            to="/"
            className="inline-flex items-center space-x-2 text-blue-600 hover:text-blue-700 font-medium"
          >
            <ArrowLeft className="h-4 w-4" />
            <span>Voltar ao catálogo</span>
          </Link>
        </div>
      </div>
    );
  }

  const isAvailable = book.disponivel > 0;

  return (
    <div className="min-h-screen bg-gray-50 py-8">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Breadcrumb */}
        <nav className="flex items-center space-x-2 text-sm text-gray-600 mb-8">
          <Link to="/" className="hover:text-blue-600 transition-colors">Início</Link>
          <ChevronRight className="h-4 w-4" />
          <Link to="/buscar" className="hover:text-blue-600 transition-colors">Catálogo</Link>
          <ChevronRight className="h-4 w-4" />
          <span className="text-gray-400 truncate">{book.titulo}</span>
        </nav>

        {/* Botão voltar */}
        <button
          onClick={() => window.history.back()}
          className="flex items-center space-x-2 text-gray-600 hover:text-gray-800 mb-8 transition-colors"
        >
          <ArrowLeft className="h-5 w-5" />
          <span>Voltar</span>
        </button>

        <div className="bg-white rounded-lg shadow-lg overflow-hidden">
          <div className="md:flex">
            {/* Imagem do livro */}
            <div className="md:w-1/3 lg:w-1/4">
              <div className="relative h-96 md:h-full">
                {book.imagem_capa ? (
                  <img
                    src={`http://localhost:3001/uploads/${book.imagem_capa}`}
                    alt={book.titulo}
                    className="w-full h-full object-cover"
                    onError={(e) => {
                      e.currentTarget.src = 'https://images.pexels.com/photos/1029141/pexels-photo-1029141.jpeg?auto=compress&cs=tinysrgb&w=500&h=750&fit=crop';
                    }}
                  />
                ) : (
                  <div className="w-full h-full bg-gradient-to-br from-gray-200 to-gray-300 flex items-center justify-center">
                    <div className="text-gray-500 text-center">
                      <BookOpen className="w-20 h-20 mx-auto mb-4" />
                      <p>Capa não disponível</p>
                    </div>
                  </div>
                )}
                
                {/* Badge de categoria */}
                <div 
                  className="absolute top-4 left-4 px-3 py-1 rounded-full text-sm font-medium text-white shadow-lg"
                  style={{ backgroundColor: book.categoria_cor }}
                >
                  {book.categoria_nome}
                </div>
              </div>
            </div>

            {/* Informações do livro */}
            <div className="md:w-2/3 lg:w-3/4 p-8 space-y-6">
              {/* Título e autor */}
              <div className="space-y-3">
                <h1 className="text-3xl md:text-4xl font-bold text-gray-900 leading-tight">
                  {book.titulo}
                </h1>
                <div className="flex items-center text-xl text-gray-600">
                  <User className="h-5 w-5 mr-2" />
                  <span>{book.autor}</span>
                </div>
              </div>

              {/* Status de disponibilidade */}
              <div className={`inline-flex items-center px-4 py-2 rounded-full text-sm font-medium ${
                isAvailable ? 'bg-green-100 text-green-800' : 'bg-red-100 text-red-800'
              }`}>
                {isAvailable ? (
                  <>
                    <div className="w-2 h-2 bg-green-500 rounded-full mr-2 animate-pulse"></div>
                    {book.disponivel} de {book.quantidade} exemplar{book.quantidade > 1 ? 'es' : ''} disponível{book.disponivel > 1 ? 's' : ''}
                  </>
                ) : (
                  <>
                    <div className="w-2 h-2 bg-red-500 rounded-full mr-2"></div>
                    Todos os exemplares emprestados
                  </>
                )}
              </div>

              {/* Informações detalhadas */}
              <div className="grid md:grid-cols-2 gap-6">
                <div className="space-y-4">
                  {book.editora && (
                    <div className="flex items-center text-gray-600">
                      <Building className="h-5 w-5 mr-3 text-gray-400" />
                      <div>
                        <p className="text-sm font-medium text-gray-500">Editora</p>
                        <p>{book.editora}</p>
                      </div>
                    </div>
                  )}

                  {book.ano_publicacao && (
                    <div className="flex items-center text-gray-600">
                      <Calendar className="h-5 w-5 mr-3 text-gray-400" />
                      <div>
                        <p className="text-sm font-medium text-gray-500">Ano de Publicação</p>
                        <p>{book.ano_publicacao}</p>
                      </div>
                    </div>
                  )}

                  {book.isbn && (
                    <div className="flex items-center text-gray-600">
                      <Hash className="h-5 w-5 mr-3 text-gray-400" />
                      <div>
                        <p className="text-sm font-medium text-gray-500">ISBN</p>
                        <p className="font-mono text-sm">{book.isbn}</p>
                      </div>
                    </div>
                  )}
                </div>

                <div className="space-y-4">
                  {book.localizacao && (
                    <div className="flex items-center text-gray-600">
                      <MapPin className="h-5 w-5 mr-3 text-gray-400" />
                      <div>
                        <p className="text-sm font-medium text-gray-500">Localização</p>
                        <p>{book.localizacao}</p>
                      </div>
                    </div>
                  )}

                  <div className="flex items-center text-gray-600">
                    <BookOpen className="h-5 w-5 mr-3 text-gray-400" />
                    <div>
                      <p className="text-sm font-medium text-gray-500">Total de Exemplares</p>
                      <p>{book.quantidade}</p>
                    </div>
                  </div>
                </div>
              </div>

              {/* Descrição */}
              {book.descricao && (
                <div className="border-t pt-6">
                  <h3 className="text-xl font-semibold text-gray-900 mb-3">Sobre o Livro</h3>
                  <p className="text-gray-700 leading-relaxed whitespace-pre-line">
                    {book.descricao}
                  </p>
                </div>
              )}

              {/* Barra de progresso */}
              <div className="space-y-2">
                <div className="flex justify-between text-sm text-gray-600">
                  <span>Disponibilidade</span>
                  <span>{Math.round((book.disponivel / book.quantidade) * 100)}%</span>
                </div>
                <div className="w-full bg-gray-200 rounded-full h-3">
                  <div
                    className={`h-3 rounded-full transition-all duration-300 ${
                      isAvailable ? 'bg-green-500' : 'bg-red-500'
                    }`}
                    style={{ width: `${(book.disponivel / book.quantidade) * 100}%` }}
                  ></div>
                </div>
              </div>

              {/* Botões de ação */}
              <div className="flex flex-col sm:flex-row gap-4 pt-6">
                <Link
                  to={`/buscar?categoria=${book.categoria_nome}`}
                  className="flex-1 bg-blue-600 text-white px-6 py-3 rounded-lg hover:bg-blue-700 transition-colors text-center font-medium"
                >
                  Ver Mais da Categoria
                </Link>
                <Link
                  to={`/buscar?autor=${encodeURIComponent(book.autor)}`}
                  className="flex-1 bg-gray-600 text-white px-6 py-3 rounded-lg hover:bg-gray-700 transition-colors text-center font-medium"
                >
                  Mais do Autor
                </Link>
              </div>

              {/* Informação adicional para empréstimo */}
              <div className="bg-blue-50 border border-blue-200 rounded-lg p-4 mt-6">
                <h4 className="font-semibold text-blue-800 mb-2">Como retirar este livro</h4>
                <p className="text-blue-700 text-sm">
                  Para emprestar este livro, procure a bibliotecária durante o funcionamento da biblioteca. 
                  Nosso horário: Domingos (8h-12h / 18h-21h) e Quartas (19h-21h).
                </p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default BookDetails;