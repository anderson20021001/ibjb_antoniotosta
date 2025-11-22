import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { Search, BookOpen, Users, Library, TrendingUp } from 'lucide-react';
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

const Home: React.FC = () => {
  const [books, setBooks] = useState<Book[]>([]);
  const [categories, setCategories] = useState<Category[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedCategory, setSelectedCategory] = useState<string>('');

  useEffect(() => {
    fetchData();
  }, [selectedCategory]);

  const fetchData = async () => {
    try {
      setLoading(true);
      const [booksResponse, categoriesResponse] = await Promise.all([
        axios.get(`http://localhost:3001/api/books?limit=8${selectedCategory ? `&categoria=${selectedCategory}` : ''}`),
        axios.get('http://localhost:3001/api/categories')
      ]);

      setBooks(booksResponse.data.livros);
      setCategories(categoriesResponse.data);

    } catch (error) {
      console.error('Erro ao carregar dados:', error);
    } finally {
      setLoading(false);
    }
  };

  const totalBooks = categories.reduce((total, cat) => total + cat.total_livros, 0);

  return (
    <div className="min-h-screen">

      {/* HERO SECTION */}
      <section
        className="text-white"
        style={{
          background: "linear-gradient(135deg, #c4d62a, #bcd404, #cddd55)"
        }}
      >
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-20">
          <div className="text-center space-y-8">

            <div className="space-y-4">
             <h1 className="text-4xl md:text-6xl font-bold leading-tight"
    style={{ color: "#4a4a00" }}
>
  Biblioteca Antônio Costa
  <span className="block"
        style={{ color: "#bcd404" }}
  >
    
  </span>
</h1>


              <p className="text-xl md:text-2xl text-gray-800 max-w-3xl mx-auto leading-relaxed">
                Explore nosso acervo de livros cristãos, teológicos e devocionais.  
                Uma biblioteca moderna a serviço da comunidade.
              </p>
            </div>

            <div className="flex flex-col sm:flex-row gap-4 justify-center items-center">

              <Link
                to="/buscar"
                className="flex items-center space-x-2 px-8 py-4 rounded-lg transition-all duration-300 font-semibold text-lg shadow-lg transform hover:scale-105"
                style={{
                  backgroundColor: "#c4d62a",
                  color: "#1a1a1a"
                }}
              >
                <Search className="h-5 w-5" />
                <span>Explorar Acervo</span>
              </Link>

              <div className="flex items-center space-x-6 text-gray-900 font-medium">
                <div className="flex items-center space-x-2">
                  <BookOpen className="h-5 w-5 text-gray-900" />
                  <span>{totalBooks} livros</span>
                </div>

                <div className="flex items-center space-x-2">
                  <Library className="h-5 w-5 text-gray-900" />
                  <span>{categories.length} categorias</span>
                </div>
              </div>

            </div>

          </div>
        </div>
      </section>

      {/* ESTATÍSTICAS */}
      <section className="py-16" style={{ backgroundColor: "#f0f6d3" }}>
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">

          <div className="grid md:grid-cols-4 gap-8">

            <div className="text-center space-y-3">
              <div className="w-16 h-16 rounded-full flex items-center justify-center mx-auto"
                style={{ backgroundColor: "#dae690" }}
              >
                <BookOpen className="h-8 w-8 text-gray-900" />
              </div>
              <h3 className="text-3xl font-bold text-gray-900">{totalBooks}</h3>
              <p className="text-gray-700">Livros Catalogados</p>
            </div>

            <div className="text-center space-y-3">
              <div className="w-16 h-16 rounded-full flex items-center justify-center mx-auto"
                style={{ backgroundColor: "#dae690" }}
              >
                <Library className="h-8 w-8 text-gray-900" />
              </div>
              <h3 className="text-3xl font-bold text-gray-900">{categories.length}</h3>
              <p className="text-gray-700">Categorias</p>
            </div>

            <div className="text-center space-y-3">
              <div className="w-16 h-16 rounded-full flex items-center justify-center mx-auto"
                style={{ backgroundColor: "#dae690" }}
              >
                <TrendingUp className="h-8 w-8 text-gray-900" />
              </div>
              <h3 className="text-3xl font-bold text-gray-900">100%</h3>
              <p className="text-gray-700">Digital</p>
            </div>

            <div className="text-center space-y-3">
              <div className="w-16 h-16 rounded-full flex items-center justify-center mx-auto"
                style={{ backgroundColor: "#dae690" }}
              >
                <Users className="h-8 w-8 text-gray-900" />
              </div>
              <h3 className="text-3xl font-bold text-gray-900">24/7</h3>
              <p className="text-gray-700">Acesso Online</p>
            </div>

          </div>

        </div>
      </section>

      {/* CATEGORIAS */}
      <section className="py-16" style={{ backgroundColor: "#f0f6d3" }}>
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">

          <div className="text-center space-y-4 mb-12">
            <h2 className="text-3xl md:text-4xl font-bold text-gray-900">Explore por Categoria</h2>
            <p className="text-xl text-gray-700">Encontre livros organizados por temas e áreas de interesse</p>
          </div>

          <div className="flex flex-wrap gap-3 justify-center mb-8">

            <button
              onClick={() => setSelectedCategory('')}
              className="px-6 py-3 rounded-full font-medium transition-all duration-200 border shadow-sm"
              style={{
                backgroundColor: !selectedCategory ? "#c4d62a" : "#ffffff",
                color: !selectedCategory ? "#1a1a1a" : "#333",
                borderColor: "#dae690"
              }}
            >
              Todas as Categorias
            </button>

            {categories.map((category) => (
              <button
                key={category.id}
                onClick={() => setSelectedCategory(category.nome)}
                className="px-6 py-3 rounded-full font-medium transition-all duration-200 flex items-center space-x-2 border shadow-sm"
                style={{
                  backgroundColor: selectedCategory === category.nome ? category.cor : "#ffffff",
                  color: selectedCategory === category.nome ? "#1a1a1a" : "#333",
                  borderColor: "#cddd55"
                }}
              >
                <span>{category.nome}</span>
                <span className="text-xs bg-black bg-opacity-20 px-2 py-1 rounded-full">
                  {category.total_livros}
                </span>
              </button>
            ))}

          </div>

        </div>
      </section>

      {/* LIVROS EM DESTAQUE */}
      <section className="py-16 bg-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">

          <div className="text-center space-y-4 mb-12">
            <h2 className="text-3xl md:text-4xl font-bold text-gray-900">
              {selectedCategory ? `Livros de ${selectedCategory}` : 'Livros em Destaque'}
            </h2>

            <p className="text-xl text-gray-600">
              {selectedCategory
                ? `Descubra nossa seleção de livros na categoria ${selectedCategory}`
                : 'Descubra nossa seleção especial de livros'
              }
            </p>
          </div>

          {loading ? (
            <LoadingSpinner message="Carregando livros..." />

          ) : books.length > 0 ? (
            <>
              <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-6 mb-12">
                {books.map((book) => (
                  <BookCard key={book.id} {...book} />
                ))}
              </div>

              <div className="text-center">
                <Link
                  to={`/buscar${selectedCategory ? `?categoria=${selectedCategory}` : ''}`}
                  className="inline-flex items-center space-x-2 px-8 py-4 rounded-lg shadow-lg font-semibold text-lg transition-all duration-300 transform hover:scale-105"
                  style={{
                    backgroundColor: "#c4d62a",
                    color: "#1a1a1a"
                  }}
                >
                  <Search className="h-5 w-5" />
                  <span>Ver Mais Livros</span>
                </Link>
              </div>
            </>
          ) : (

            <div className="text-center py-12">
              <BookOpen className="h-16 w-16 text-gray-400 mx-auto mb-4" />
              <h3 className="text-xl font-semibold text-gray-600 mb-2">Nenhum livro encontrado</h3>
              <p className="text-gray-500">
                {selectedCategory
                  ? `Não há livros disponíveis na categoria "${selectedCategory}" no momento.`
                  : 'Nosso acervo está sendo atualizado. Volte em breve!'
                }
              </p>
            </div>

          )}

        </div>
      </section>

    </div>
  );
};

export default Home;
