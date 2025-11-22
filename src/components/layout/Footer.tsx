import React from 'react';
import { BookOpen, Heart, Church } from 'lucide-react';

const Footer: React.FC = () => {
  return (
    <footer className="bg-gray-900 text-white">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="grid md:grid-cols-3 gap-8">
          {/* Logo e descrição */}
          <div className="space-y-4">
            <div className="flex items-center space-x-2">
              <BookOpen className="h-8 w-8 text-yellow-400" />
              <div>
                <h3 className="text-xl font-bold">Biblioteca IBJB</h3>
                <p className="text-sm text-gray-300">Igreja Batista Jardim Botânico</p>
              </div>
            </div>
            <p className="text-gray-300 text-sm leading-relaxed">
              Promovendo o conhecimento e a cultura cristã através de um acervo 
              diversificado e de qualidade para toda a igreja.
            </p>
          </div>

          {/* Links úteis */}
          <div className="space-y-4">
            <h4 className="text-lg font-semibold text-yellow-400">Links Úteis</h4>
            <ul className="space-y-2 text-sm">
              <li>
                <a href="/" className="text-gray-300 hover:text-white transition-colors duration-200">
                  Catálogo de Livros
                </a>
              </li>
              <li>
                <span className="text-gray-300">Horário de Funcionamento:</span>
              </li>
              <li className="text-gray-400 text-xs ml-4">
                Domingos: 8h às 12h e 18h às 21h
              </li>
              <li className="text-gray-400 text-xs ml-4">
                Quartas: 19h às 21h
              </li>
            </ul>
          </div>

          {/* Informações da igreja */}
          <div className="space-y-4">
            <h4 className="text-lg font-semibold text-yellow-400">Nossa Igreja</h4>
            <div className="space-y-2 text-sm text-gray-300">
              <div className="flex items-center space-x-2">
                <Church className="h-4 w-4 text-yellow-400 flex-shrink-0" />
                <span>Igreja Batista Jardim Botânico</span>
              </div>
              <p className="text-xs text-gray-400 leading-relaxed">
                Uma comunidade comprometida com o ensino da Palavra de Deus, 
                o crescimento espiritual e o serviço ao próximo.
              </p>
            </div>
          </div>
        </div>

        <div className="border-t border-gray-700 mt-8 pt-6">
          <div className="flex flex-col md:flex-row justify-between items-center space-y-2 md:space-y-0">
            <p className="text-sm text-gray-400">
              © 2025 Biblioteca IBJB. Sistema de gerenciamento desenvolvido com tecnologia moderna.
            </p>
            <div className="flex items-center space-x-1 text-sm text-gray-400">
              <span>Feito com</span>
              <Heart className="h-4 w-4 text-red-400" />
              <span>para a comunidade</span>
            </div>
          </div>
        </div>
      </div>
    </footer>
  );
};

export default Footer;