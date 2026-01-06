
import React from 'react';
import { Bookmark, FileText, Share2, Printer, Calendar, FileBadge, Hash, Database, Tag, Layers, Lock } from 'lucide-react';
import { Article, SubscriptionTier } from '../types';

interface ArticleCardProps {
  article: Article;
  searchQuery?: string;
  isBookmarked: boolean;
  onToggleBookmark: (id: string) => void;
  userTier: SubscriptionTier;
  onUpgrade: () => void;
}

const ArticleCard: React.FC<ArticleCardProps> = ({ article, searchQuery, isBookmarked, onToggleBookmark, userTier, onUpgrade }) => {
  const isFree = userTier === SubscriptionTier.FREE;

  const highlightText = (text: string | undefined, highlight: string) => {
    if (!text) return null;
    if (!highlight.trim()) return text;
    const parts = text.split(new RegExp(`(${highlight})`, 'gi'));
    return (
      <span>
        {parts.map((part, i) => 
          part.toLowerCase() === highlight.toLowerCase() 
            ? <mark key={i} className="bg-yellow-200 text-slate-900 rounded-sm px-0.5">{part}</mark> 
            : part
        )}
      </span>
    );
  };

  const handlePrint = () => {
    if (isFree) {
      onUpgrade();
      return;
    }

    const printWindow = window.open('', '_blank');
    if (!printWindow) return;

    const html = `
      <html>
        <head>
          <title>Brief: Art. ${article.article_number}</title>
          <style>
            body { font-family: sans-serif; padding: 40px; color: #1e293b; }
            .header { border-bottom: 3px solid #0f172a; margin-bottom: 20px; padding-bottom: 20px; }
            .meta { color: #64748b; font-size: 12px; text-transform: uppercase; font-weight: bold; }
            .content { white-space: pre-wrap; margin-top: 20px; line-height: 1.6; }
          </style>
        </head>
        <body>
          <div class="header">
            <p class="meta">${article.law_name} - Law Ref: ${article.law_number || 'N/A'}</p>
            <h1>Article ${article.article_number}: ${article.title}</h1>
            ${article.doc_type_category ? `<p class="meta">Category: ${article.doc_type_category}</p>` : ''}
            <p class="meta">Doc Type: ${article.doc_type_name || 'N/A'} (#${article.doc_type_number || 'N/A'}) | Published: ${article.published_at || 'N/A'}</p>
          </div>
          <div class="content">${article.content}</div>
        </body>
      </html>
    `;
    printWindow.document.write(html);
    printWindow.document.close();
    printWindow.focus();
    setTimeout(() => printWindow.print(), 500);
  };

  return (
    <div className="bg-white rounded-[2.5rem] border border-slate-200 shadow-sm hover:shadow-xl transition-all p-10 mb-8 group">
      <div className="flex flex-col md:flex-row justify-between items-start gap-6 mb-8">
        <div className="flex-1">
          <div className="flex flex-wrap gap-2 mb-4">
            <span className="flex items-center px-3 py-1 bg-blue-50 text-blue-600 text-[10px] font-black uppercase tracking-widest rounded-full border border-blue-100">
              <Database className="h-3 w-3 mr-1.5" /> 
              {highlightText(article.law_name, searchQuery || '')}
            </span>
            {article.doc_type_category && (
              <span className="flex items-center px-3 py-1 bg-blue-100/50 text-blue-700 text-[10px] font-black uppercase tracking-widest rounded-full border border-blue-200">
                <Layers className="h-3 w-3 mr-1.5" /> 
                {highlightText(article.doc_type_category, searchQuery || '')}
              </span>
            )}
            {article.law_number && (
              <span className="flex items-center px-3 py-1 bg-slate-50 text-slate-500 text-[10px] font-black uppercase tracking-widest rounded-full border border-slate-100">
                <Hash className="h-3 w-3 mr-1.5" /> 
                Law: {highlightText(article.law_number, searchQuery || '')}
              </span>
            )}
            {article.doc_type_name && (
              <span className="flex items-center px-3 py-1 bg-slate-900 text-white text-[10px] font-black uppercase tracking-widest rounded-full">
                <FileBadge className="h-3 w-3 mr-1.5" /> 
                {highlightText(article.doc_type_name, searchQuery || '')}
              </span>
            )}
            {article.article_number && (
               <span className="flex items-center px-3 py-1 bg-slate-100 text-slate-600 text-[10px] font-black uppercase tracking-widest rounded-full border border-slate-200">
                Art #{highlightText(article.article_number, searchQuery || '')}
               </span>
            )}
          </div>
          
          <h3 className="text-3xl font-black text-slate-900 leading-tight mb-2">
            {highlightText(article.title, searchQuery || '')}
          </h3>
          
          <div className="flex flex-col gap-1 mb-4">
            {article.article_header && (
              <div className="flex items-center text-blue-600 font-bold uppercase tracking-widest text-[11px]">
                <Tag className="h-3 w-3 mr-2" />
                {highlightText(article.article_header, searchQuery || '')}
              </div>
            )}
            {(article.doc_type_header || article.doc_type_number) && (
              <p className="text-slate-400 font-bold uppercase tracking-widest text-[10px]">
                {highlightText(article.doc_type_header, searchQuery || '')} 
                {article.doc_type_number && (
                  <span className="ml-1">
                    (Ref: {highlightText(article.doc_type_number, searchQuery || '')})
                  </span>
                )}
              </p>
            )}
          </div>

          <div className="flex items-center gap-4 text-slate-400">
            <div className="flex items-center text-[10px] font-black uppercase tracking-widest">
              <Calendar className="h-3 w-3 mr-1.5 text-slate-300" />
              Published: {highlightText(article.published_at, searchQuery || '') || 'Pending'}
            </div>
          </div>
        </div>

        <div className="flex space-x-3 shrink-0">
          <button 
            onClick={() => onToggleBookmark(article.id)}
            className={`p-4 rounded-2xl border-2 transition-all ${isBookmarked ? 'bg-blue-600 border-blue-600 text-white' : 'bg-white border-slate-100 text-slate-400 hover:border-blue-600 hover:text-blue-600'}`}
          >
            <Bookmark className={`h-5 w-5 ${isBookmarked ? 'fill-current' : ''}`} />
          </button>
          <button 
            onClick={handlePrint} 
            className={`p-4 rounded-2xl bg-white border-2 transition-all flex items-center gap-2 ${isFree ? 'border-amber-100 text-amber-500 hover:bg-amber-50' : 'border-slate-100 text-slate-400 hover:border-slate-900 hover:text-slate-900'}`}
          >
            <Printer className="h-5 w-5" />
            {isFree && <Lock className="h-3 w-3" />}
          </button>
        </div>
      </div>
      
      <div className="text-slate-700 leading-relaxed whitespace-pre-wrap font-medium text-base mb-8 border-l-4 border-slate-100 pl-8 py-2">
        {highlightText(article.content, searchQuery || '')}
      </div>

      <div className="flex flex-wrap gap-2 pt-6 border-t border-slate-50">
        {article.tags.map(tag => (
          <span key={tag} className="text-[10px] font-black uppercase tracking-widest text-slate-400 hover:text-blue-600 cursor-pointer transition-colors">
            #{highlightText(tag, searchQuery || '')}
          </span>
        ))}
      </div>
    </div>
  );
};

export default ArticleCard;
