import React, { useState, useEffect } from 'react';
import { getBlogPosts } from '../services/dataService';
import { BlogPost } from '../types';
import { Calendar, User, ArrowRight, Tag, BookOpen } from 'lucide-react';
import { BRAND } from '../config/brand';

export const BlogPage: React.FC = () => {
  const [blogPosts, setBlogPosts] = useState<BlogPost[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchPosts = async () => {
      try {
        const data = await getBlogPosts();
        setBlogPosts(data);
      } finally {
        setLoading(false);
      }
    };
    fetchPosts();
  }, []);

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-gray-950 text-gray-900 dark:text-gray-100 animate-fade-in transition-colors duration-200">
      {/* Premium Hero Banner Section */}
      <div className="relative overflow-hidden bg-gradient-to-br from-blue-950 via-slate-900 to-blue-900 text-white py-20 md:py-28">
        {/* Background Image / Overlay pattern */}
        <div className="absolute inset-0 opacity-15 mix-blend-overlay">
          <img 
            src="https://images.unsplash.com/photo-1516321318423-f06f85e504b3?auto=format&fit=crop&w=1600&q=80" 
            alt="Digital notes and planning desk"
            className="w-full h-full object-cover"
            referrerPolicy="no-referrer"
          />
        </div>
        
        <div className="container mx-auto px-4 relative z-10 text-center">
          <div className="max-w-4xl mx-auto">
            <span className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full text-xs font-bold bg-blue-500/25 text-blue-100 border border-blue-400/30 uppercase tracking-widest mb-6">
              <BookOpen className="w-4 h-4 text-blue-300" />
              Blog de {BRAND.name}
            </span>
            <h1 className="text-4xl md:text-5xl font-black tracking-tight text-white mb-4">
              Novedades e Información
            </h1>
            <p className="text-base md:text-lg text-blue-100/90 leading-relaxed font-normal max-w-2xl mx-auto">
              Mantenete informado sobre las últimas tendencias del mercado, consejos de inversión y guías prácticas para potenciar tu hogar.
            </p>
          </div>
        </div>
      </div>

      {/* Featured Post (First one) */}
      <div className="container mx-auto px-4 py-12">
        {blogPosts.length > 0 && (
          <div className="mb-16 relative rounded-2xl overflow-hidden shadow-xl group cursor-pointer">
            <div className="h-[400px] md:h-[500px] relative">
              <img 
                src={blogPosts[0].imageUrl} 
                alt={blogPosts[0].title} 
                className="w-full h-full object-cover transform group-hover:scale-105 transition-transform duration-700"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-black/90 via-black/40 to-transparent"></div>
              
              <div className="absolute bottom-0 left-0 p-6 md:p-10 w-full md:w-2/3 text-white">
                <span className="bg-blue-700 text-white text-xs font-bold px-3 py-1 rounded-full uppercase mb-4 inline-block">
                  {blogPosts[0].category}
                </span>
                <h2 className="text-2xl md:text-4xl font-bold mb-4 leading-tight group-hover:text-blue-200 transition-colors">
                  {blogPosts[0].title}
                </h2>
                <p className="text-gray-300 text-lg mb-6 line-clamp-2">
                  {blogPosts[0].excerpt}
                </p>
                <div className="flex items-center text-sm text-gray-400 gap-6">
                  <div className="flex items-center">
                    <User className="w-4 h-4 mr-2" />
                    {blogPosts[0].author}
                  </div>
                  <div className="flex items-center">
                    <Calendar className="w-4 h-4 mr-2" />
                    {blogPosts[0].date}
                  </div>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* Latest Posts Grid */}
        <h3 className="text-2xl font-bold text-gray-900 dark:text-white mb-8 flex items-center">
          <span className="w-2 h-8 bg-blue-900 dark:bg-blue-800 mr-3 rounded-full"></span>
          Últimos Artículos
        </h3>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
          {blogPosts.slice(1).map(post => (
            <article key={post.id} className="bg-white dark:bg-gray-900 rounded-xl shadow-sm border border-gray-100 dark:border-gray-800 overflow-hidden flex flex-col hover:shadow-xl dark:hover:shadow-none transition-all duration-300 group cursor-pointer">
              <div className="h-48 overflow-hidden relative">
                <img 
                  src={post.imageUrl} 
                  alt={post.title} 
                  className="w-full h-full object-cover transform group-hover:scale-110 transition-transform duration-500"
                />
                <div className="absolute top-4 left-4">
                   <span className="bg-white/90 dark:bg-gray-900/95 backdrop-blur-sm text-blue-900 dark:text-blue-400 text-xs font-bold px-3 py-1 rounded-full uppercase shadow-sm">
                    {post.category}
                  </span>
                </div>
              </div>
              
              <div className="p-6 flex-grow flex flex-col">
                <div className="flex items-center text-gray-500 dark:text-gray-400 text-xs mb-3 gap-4">
                  <span className="flex items-center"><Calendar className="w-3 h-3 mr-1" /> {post.date}</span>
                  <span className="flex items-center"><User className="w-3 h-3 mr-1" /> {post.author}</span>
                </div>
                
                <h3 className="text-xl font-bold text-gray-900 dark:text-white mb-3 group-hover:text-blue-700 dark:group-hover:text-blue-400 transition-colors line-clamp-2">
                  {post.title}
                </h3>
                
                <p className="text-gray-600 dark:text-gray-400 text-sm mb-4 line-clamp-3 flex-grow">
                  {post.excerpt}
                </p>
                
                <div className="mt-auto pt-4 border-t border-gray-50 dark:border-gray-800/80">
                  <button className="text-blue-900 dark:text-blue-400 font-bold text-sm flex items-center hover:translate-x-1 transition-transform">
                    Leer más <ArrowRight className="w-4 h-4 ml-2" />
                  </button>
                </div>
              </div>
            </article>
          ))}
        </div>
      </div>
    </div>
  );
};