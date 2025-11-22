import React from 'react';
import { Link } from 'react-router-dom';
import { Calendar, User, MapPin } from 'lucide-react';

interface BookCardProps {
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

const BookCard: React.FC<BookCardProps> = ({
  id,
  titulo,
  autor,
  categoria_nome,
  categoria_cor,
  imagem_capa,
  ano_publicacao,
  disponivel,
  quantidade,
  localizacao
}) => {
  const isAvailable = disponivel > 0;

  return (
    <div className="bg-white rounded-lg shadow-md hover:shadow-lg transition-all duration-300 overflow-hidden group">
      <Link to={`/livro/${id}`} className="block">
        <div className="relative h-64 overflow-hidden">
          {imagem_capa ? (
            <img
              src={`http://localhost:3001/uploads/${imagem_capa}`}
              alt={titulo}
              className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
              onError={(e) => {
                e.currentTarget.src = 'https://images.pexels.com/photos/1029141/pexels-photo-1029141.jpeg?auto=compress&cs=tinysrgb&w=400&h=600&fit=crop';
              }}
            />
          ) : (
            <div className="w-full h-full bg-gradient-to-br from-gray-100 to-gray-200 flex items-center justify-center">
              <div className="text-gray-400 text-center p-4">
                <svg className="w-16 h-16 mx-auto mb-2" fill="currentColor" viewBox="0 0 20 20">
                  <path d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
                </svg>
                <p className="text-sm">Capa não disponível</p>
              </div>
            </div>
          )}
          
          {/* Badge de categoria */}
          <div 
            className="absolute top-3 left-3 px-2 py-1 rounded-full text-xs font-medium text-white shadow-lg"
            style={{ backgroundColor: categoria_cor }}
          >
            {categoria_nome}
          </div>

          {/* Status de disponibilidade */}
          <div className={`absolute top-3 right-3 px-2 py-1 rounded-full text-xs font-medium shadow-lg ${
            isAvailable ? 'bg-green-500 text-white' : 'bg-red-500 text-white'
          }`}>
            {isAvailable ? `${disponivel} disponível${disponivel > 1 ? 's' : ''}` : 'Indisponível'}
          </div>
        </div>

        <div className="p-4 space-y-3">
          <div>
            <h3 className="font-bold text-lg text-gray-900 line-clamp-2 group-hover:text-blue-600 transition-colors duration-200">
              {titulo}
            </h3>
            <div className="flex items-center text-gray-600 mt-1">
              <User className="h-4 w-4 mr-1" />
              <p className="text-sm truncate">{autor}</p>
            </div>
          </div>

          <div className="flex items-center justify-between text-xs text-gray-500">
            {ano_publicacao && (
              <div className="flex items-center">
                <Calendar className="h-3 w-3 mr-1" />
                <span>{ano_publicacao}</span>
              </div>
            )}
            
            {localizacao && (
              <div className="flex items-center">
                <MapPin className="h-3 w-3 mr-1" />
                <span className="truncate max-w-20">{localizacao}</span>
              </div>
            )}
          </div>

          {/* Barra de disponibilidade */}
          <div className="w-full bg-gray-200 rounded-full h-2">
            <div
              className={`h-2 rounded-full transition-all duration-300 ${
                isAvailable ? 'bg-green-500' : 'bg-red-500'
              }`}
              style={{ width: `${(disponivel / quantidade) * 100}%` }}
            ></div>
          </div>
        </div>
      </Link>
    </div>
  );
};

export default BookCard;