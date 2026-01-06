
import React, { useState } from 'react';
import { 
  Database, 
  FileText, 
  Users, 
  Trash2, 
  FileType, 
  CheckCircle2, 
  Shield, 
  Smartphone, 
  Home, 
  Settings, 
  Terminal, 
  Copy, 
  Calculator, 
  Save, 
  Download, 
  PlusCircle, 
  UserPlus,
  Search,
  Mail,
  Building,
  Wifi,
  WifiOff,
  UserCheck,
  Briefcase,
  UserCircle2,
  Building2,
  ShieldCheck,
  Heart,
  Baby,
  Globe,
  Wallet,
  Plus,
  ArrowRight,
  Scale,
  AlertCircle,
  Activity,
  Coffee,
  LifeBuoy,
  Eye,
  EyeOff,
  AlignLeft
} from 'lucide-react';
import { Law, Article, UserProfile, DocumentType, SubscriptionTier, TaxRates, PricingPlan, ContactInfo, TaxBracketConfig } from '../types';
import { checkSupabaseConnection } from '../supabase';

interface AdminDashboardProps {
  onAddUser: (user: Omit<UserProfile, 'id' | 'paymentHistory'>) => void;
  onUpdateUser: (id: string, updates: Partial<UserProfile>) => void;
  onDeleteUser?: (id: string) => void;
  onAddLaw: (law: Omit<Law, 'id' | 'created_at'>) => void;
  onUpdateLaw: (id: string, updates: Partial<Law>) => void;
  onDeleteLaw: (id: string) => void;
  onAddDocType: (docType: Omit<DocumentType, 'id' | 'created_at'>) => void;
  onUpdateDocType: (id: string, updates: Partial<DocumentType>) => void;
  onDeleteDocType: (id: string) => void;
  onAddArticle: (article: Omit<Article, 'id' | 'created_at'>) => void;
  onUpdateArticle: (id: string, updates: Partial<Article>) => void;
  onDeleteArticle: (id: string) => void;
  onUpdateTaxRates?: (rates: TaxRates) => void;
  onUpdateAdminPasscode: (newPass: string) => void;
  onUpdateContactInfo: (info: ContactInfo) => void;
  onUpdatePricingPlan: (id: string, updates: Partial<PricingPlan>) => void;
  onResetDB: () => void;
  onGoHome: () => void;
  onExitToSearch: () => void;
  laws: Law[];
  docTypes: DocumentType[];
  articles: Article[];
  users: UserProfile[];
  pricingPlans: PricingPlan[];
  contactInfo: ContactInfo;
  taxRates: TaxRates;
  currentAdminPasscode: string;
}

const INDUSTRIES = [
  'Legal Services',
  'Financial Services',
  'Real Estate',
  'Technology & Software',
  'Healthcare',
  'Construction & Engineering',
  'Manufacturing',
  'Retail & E-commerce',
  'Government & Public Sector',
  'Non-Profit',
  'Education',
  'Other'
];

const SQL_SCHEMA = `-- STATUTORY REGISTRY SCHEMA
CREATE TABLE IF NOT EXISTS laws (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  name TEXT NOT NULL,
  law_number TEXT,
  description TEXT,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS doc_types (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  name TEXT NOT NULL,
  doc_type_number TEXT,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS articles (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  law_name TEXT,
  law_number TEXT,
  article_number TEXT NOT NULL,
  article_header TEXT,
  article_date TEXT,
  article_reference TEXT,
  title TEXT NOT NULL,
  content TEXT NOT NULL,
  tags TEXT[] DEFAULT '{}',
  doc_type_category TEXT,
  doc_type_name TEXT,
  doc_type_number TEXT,
  doc_type_header TEXT,
  published_at TEXT,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS practitioners (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  "firstName" TEXT NOT NULL,
  "middleName" TEXT,
  "lastName" TEXT NOT NULL,
  email TEXT UNIQUE NOT NULL,
  "mobileNumber" TEXT,
  landline TEXT,
  address TEXT,
  "entityName" TEXT,
  industry TEXT,
  passcode TEXT NOT NULL,
  "taxNumber" TEXT,
  statement TEXT,
  "subscriptionTier" TEXT DEFAULT 'FREE',
  "paymentHistory" JSONB DEFAULT '[]',
  created_at TIMESTAMPTZ DEFAULT NOW()
);`;

const AdminDashboard: React.FC<AdminDashboardProps> = ({ 
  onAddLaw, onDeleteLaw, onAddDocType, onDeleteDocType, onAddArticle, onDeleteArticle, onAddUser, onUpdateUser, onDeleteUser, onUpdateTaxRates, onGoHome, onExitToSearch, onResetDB, laws, docTypes, articles, 
  users, taxRates, pricingPlans, contactInfo, currentAdminPasscode, onUpdateAdminPasscode, onUpdateContactInfo, onUpdatePricingPlan
}) => {
  const [activeTab, setActiveTab] = useState<'law' | 'docType' | 'article' | 'practitioners' | 'tax' | 'system' | 'db_setup'>('law');
  const [successMsg, setSuccessMsg] = useState('');
  const [connInfo] = useState(checkSupabaseConnection());
  const [showPass, setShowPass] = useState(false);
  
  // Local Form States
  const [newLaw, setNewLaw] = useState({ name: '', law_number: '', description: '' });
  const [newDocType, setNewDocType] = useState({ name: '', doc_type_number: '' });
  const [newArticle, setNewArticle] = useState({
    law_name: '', law_number: '', article_number: '', title: '', content: '', tags: '',
    doc_type_category: '', doc_type_name: '', doc_type_number: '', article_header: '', published_at: ''
  });
  const [newPrac, setNewPrac] = useState({
    firstName: '', middleName: '', lastName: '', email: '', mobileNumber: '',
    landline: '', address: '', entityName: '', industry: 'Legal Services',
    passcode: '', taxNumber: '', statement: '', subscriptionTier: SubscriptionTier.FREE
  });
  const [tempTaxRates, setTempTaxRates] = useState<TaxRates>(taxRates);

  const triggerSuccess = (msg: string) => {
    setSuccessMsg(msg);
    setTimeout(() => setSuccessMsg(''), 3000);
  };

  const handlePractitionerSubmit = (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    onAddUser(newPrac);
    setNewPrac({
      firstName: '', middleName: '', lastName: '', email: '', mobileNumber: '',
      landline: '', address: '', entityName: '', industry: 'Legal Services',
      passcode: '', taxNumber: '', statement: '', subscriptionTier: SubscriptionTier.FREE
    });
    triggerSuccess('Practitioner record authorized and indexed.');
  };

  const BracketEditor = ({ 
    brackets, 
    onChange, 
    title 
  }: { 
    brackets: TaxBracketConfig[], 
    onChange: (b: TaxBracketConfig[]) => void, 
    title: string 
  }) => (
    <div className="space-y-4">
      <div className="flex items-center justify-between mb-2">
        <label className="text-[10px] font-black uppercase text-slate-400 ml-4 flex items-center gap-2">
          {title} <ArrowRight className="h-3 w-3" /> Progressive Thresholds
        </label>
        <button 
          onClick={() => onChange([...brackets, { from: brackets.length > 0 ? (brackets[brackets.length-1].to || 0) + 1 : 0, to: null, rate: 0 }])}
          className="text-[10px] font-black uppercase text-blue-600 hover:text-blue-800 flex items-center gap-1 bg-blue-50 px-3 py-1.5 rounded-full transition-colors"
        >
          <Plus className="h-3 w-3" /> Add Tier
        </button>
      </div>
      <div className="grid gap-3">
        {brackets.map((b, idx) => (
          <div key={idx} className="flex items-center gap-4 bg-white p-4 rounded-2xl border border-slate-100 shadow-sm">
            <div className="flex-1 grid grid-cols-3 gap-4">
              <div className="space-y-1">
                <span className="text-[9px] font-black text-slate-400 uppercase ml-2">From ($)</span>
                <input 
                  type="number" 
                  value={b.from} 
                  onChange={e => {
                    const next = [...brackets];
                    next[idx].from = Number(e.target.value);
                    onChange(next);
                  }} 
                  className="w-full px-4 py-2 bg-slate-50 rounded-xl font-bold border-2 border-transparent focus:border-blue-600 outline-none text-sm"
                />
              </div>
              <div className="space-y-1">
                <span className="text-[9px] font-black text-slate-400 uppercase ml-2">To ($ or Inf)</span>
                <input 
                  type="text" 
                  placeholder="Inf"
                  value={b.to === null ? '' : b.to} 
                  onChange={e => {
                    const next = [...brackets];
                    const val = e.target.value;
                    next[idx].to = val === '' ? null : Number(val);
                    onChange(next);
                  }} 
                  className="w-full px-4 py-2 bg-slate-50 rounded-xl font-bold border-2 border-transparent focus:border-blue-600 outline-none text-sm"
                />
              </div>
              <div className="space-y-1">
                <span className="text-[9px] font-black text-slate-400 uppercase ml-2">Rate (%)</span>
                <input 
                  type="number" 
                  value={b.rate} 
                  onChange={e => {
                    const next = [...brackets];
                    next[idx].rate = Number(e.target.value);
                    onChange(next);
                  }} 
                  className="w-full px-4 py-2 bg-slate-50 rounded-xl font-bold border-2 border-transparent focus:border-blue-600 outline-none text-sm"
                />
              </div>
            </div>
            <button 
              onClick={() => onChange(brackets.filter((_, i) => i !== idx))}
              className="p-3 text-slate-300 hover:text-red-500 transition-colors bg-slate-50 rounded-xl"
            >
              <Trash2 className="h-4 w-4" />
            </button>
          </div>
        ))}
        {brackets.length === 0 && (
          <div className="text-center py-6 border-2 border-dashed border-slate-100 rounded-[2rem] text-slate-400 font-bold text-xs uppercase tracking-widest">
            No progressive tiers defined
          </div>
        )}
      </div>
    </div>
  );

  const tabs = [
    { id: 'law', label: '1. Laws', icon: Database },
    { id: 'docType', label: '2. Doc Types', icon: FileType },
    { id: 'article', label: '3. Articles', icon: FileText },
    { id: 'practitioners', label: '4. Practitioners', icon: Users },
    { id: 'tax', label: '5. Tax Protocol', icon: Calculator },
    { id: 'system', label: 'System', icon: Settings },
    { id: 'db_setup', label: 'DB Setup', icon: Terminal },
  ];

  return (
    <div className="max-w-7xl mx-auto py-12 px-4 animate-in fade-in duration-500">
      <div className="mb-8 flex items-center justify-between">
        <div className="flex items-center gap-6">
          <button onClick={onGoHome} className="flex items-center text-slate-500 hover:text-blue-600 font-black uppercase tracking-widest text-[10px] transition-colors"><Home className="h-4 w-4 mr-2" /> Hub</button>
          <button onClick={onExitToSearch} className="flex items-center text-slate-500 hover:text-blue-600 font-black uppercase tracking-widest text-[10px] transition-colors"><Search className="h-4 w-4 mr-2" /> Research</button>
        </div>
        <div className="bg-red-50 px-5 py-2.5 rounded-2xl border border-red-100 flex items-center gap-2 shadow-sm">
          <Shield className="h-4 w-4 text-red-600" />
          <span className="text-[10px] font-black uppercase tracking-widest text-red-600">Administrative Access</span>
        </div>
      </div>

      {successMsg && <div className="fixed top-24 left-1/2 -translate-x-1/2 z-[100] bg-green-500 text-white px-8 py-4 rounded-full font-black uppercase text-xs shadow-2xl flex items-center gap-3 animate-in slide-in-from-top-4"><CheckCircle2 className="h-4 w-4" /> {successMsg}</div>}

      <div className="bg-white rounded-[4rem] shadow-2xl overflow-hidden border border-slate-200">
        <div className="flex border-b bg-slate-50/50 overflow-x-auto no-scrollbar">
          {tabs.map(tab => (
            <button key={tab.id} onClick={() => setActiveTab(tab.id as any)} className={`flex-1 min-w-[160px] py-7 font-black text-[10px] uppercase tracking-[0.2em] flex items-center justify-center transition-all ${activeTab === tab.id ? 'bg-white text-blue-600 border-b-2 border-blue-600' : 'text-slate-400 hover:bg-slate-100 hover:text-slate-600'}`}>
              <tab.icon className="h-4 w-4 mr-3" /> {tab.label}
            </button>
          ))}
        </div>

        <div className="p-16">
          {activeTab === 'law' && (
            <div className="space-y-12 animate-in fade-in">
              <div className="bg-slate-50 p-10 rounded-[3rem] border-2 border-slate-100">
                <h4 className="text-xl font-black text-slate-900 mb-8 uppercase flex items-center gap-2"><PlusCircle className="h-6 w-6 text-blue-600" /> Index New Statutory Law</h4>
                <div className="grid md:grid-cols-2 gap-6">
                  <input type="text" placeholder="Law Name" value={newLaw.name} onChange={e => setNewLaw({...newLaw, name: e.target.value})} className="px-6 py-4 rounded-2xl border-2 focus:border-blue-600 outline-none font-bold" />
                  <input type="text" placeholder="Law Ref ID" value={newLaw.law_number} onChange={e => setNewLaw({...newLaw, law_number: e.target.value})} className="px-6 py-4 rounded-2xl border-2 focus:border-blue-600 outline-none font-bold" />
                  <textarea placeholder="Legal Context & Description" value={newLaw.description} onChange={e => setNewLaw({...newLaw, description: e.target.value})} className="md:col-span-2 px-6 py-4 rounded-2xl border-2 focus:border-blue-600 outline-none font-bold min-h-[100px]" />
                  <button onClick={() => { onAddLaw(newLaw); setNewLaw({name:'', law_number:'', description:''}); triggerSuccess('Law record indexed.'); }} className="md:col-span-2 bg-blue-600 text-white py-4 rounded-2xl font-black uppercase text-xs tracking-widest hover:bg-blue-700 transition-all">Synchronize Law Record</button>
                </div>
              </div>
              <div className="grid gap-4">
                {laws.map(l => (
                  <div key={l.id} className="bg-white p-8 rounded-[2rem] border border-slate-200 flex items-center justify-between group hover:border-blue-600 transition-all shadow-sm">
                    <div>
                      <p className="text-xs font-black text-blue-600 uppercase tracking-widest mb-1">{l.law_number || 'SYSTEM REF'}</p>
                      <h5 className="text-xl font-black text-slate-900">{l.name}</h5>
                    </div>
                    <button onClick={() => onDeleteLaw(l.id)} className="p-4 rounded-xl text-slate-300 hover:text-red-500 hover:bg-red-50 transition-all"><Trash2 className="h-5 w-5" /></button>
                  </div>
                ))}
              </div>
            </div>
          )}

          {activeTab === 'docType' && (
            <div className="space-y-12 animate-in fade-in">
              <div className="bg-slate-50 p-10 rounded-[3rem] border-2 border-slate-100">
                <h4 className="text-xl font-black text-slate-900 mb-8 uppercase flex items-center gap-2"><FileType className="h-6 w-6 text-blue-600" /> New Document Category</h4>
                <div className="grid md:grid-cols-2 gap-6">
                  <input type="text" placeholder="Category Name (e.g. Decree)" value={newDocType.name} onChange={e => setNewDocType({...newDocType, name: e.target.value})} className="px-6 py-4 rounded-2xl border-2 focus:border-blue-600 outline-none font-bold" />
                  <input type="text" placeholder="Category Ref ID" value={newDocType.doc_type_number} onChange={e => setNewDocType({...newDocType, doc_type_number: e.target.value})} className="px-6 py-4 rounded-2xl border-2 focus:border-blue-600 outline-none font-bold" />
                  <button onClick={() => { onAddDocType(newDocType); setNewDocType({name:'', doc_type_number:''}); triggerSuccess('Doc type indexed.'); }} className="md:col-span-2 bg-slate-900 text-white py-4 rounded-2xl font-black uppercase text-xs tracking-widest hover:bg-slate-800 transition-all">Commit Document Protocol</button>
                </div>
              </div>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                {docTypes.map(dt => (
                  <div key={dt.id} className="bg-white p-8 rounded-[2rem] border border-slate-200 flex items-center justify-between hover:bg-slate-50 transition-all shadow-sm">
                    <div>
                      <p className="text-xs font-black text-slate-400 uppercase tracking-widest mb-1">ID: {dt.doc_type_number || 'N/A'}</p>
                      <h5 className="text-lg font-black text-slate-900">{dt.name}</h5>
                    </div>
                    <button onClick={() => onDeleteDocType(dt.id)} className="p-3 rounded-lg text-slate-300 hover:text-red-500 transition-colors"><Trash2 className="h-5 w-5" /></button>
                  </div>
                ))}
              </div>
            </div>
          )}

          {activeTab === 'article' && (
            <div className="space-y-12 animate-in fade-in">
              <div className="bg-slate-50 p-10 rounded-[3rem] border-2 border-slate-100">
                <h4 className="text-xl font-black text-slate-900 mb-8 uppercase flex items-center gap-2"><PlusCircle className="h-6 w-6 text-blue-600" /> Publish Statutory Article</h4>
                <div className="grid md:grid-cols-3 gap-6">
                  <input type="text" placeholder="Article Title" value={newArticle.title} onChange={e => setNewArticle({...newArticle, title: e.target.value})} className="md:col-span-2 px-6 py-4 rounded-2xl border-2 font-bold outline-none focus:border-blue-600" />
                  <input type="text" placeholder="Art #" value={newArticle.article_number} onChange={e => setNewArticle({...newArticle, article_number: e.target.value})} className="px-6 py-4 rounded-2xl border-2 font-bold outline-none focus:border-blue-600" />
                  
                  <select value={newArticle.law_name} onChange={e => {
                    const selectedLaw = laws.find(l => l.name === e.target.value);
                    setNewArticle({...newArticle, law_name: e.target.value, law_number: selectedLaw?.law_number || ''});
                  }} className="px-6 py-4 rounded-2xl border-2 font-bold outline-none focus:border-blue-600">
                    <option value="">Select Parent Law</option>
                    {laws.map(l => <option key={l.id} value={l.name}>{l.name}</option>)}
                  </select>

                  <select value={newArticle.doc_type_name} onChange={e => {
                    const selectedDt = docTypes.find(dt => dt.name === e.target.value);
                    setNewArticle({...newArticle, doc_type_name: e.target.value, doc_type_number: selectedDt?.doc_type_number || ''});
                  }} className="px-6 py-4 rounded-2xl border-2 font-bold outline-none focus:border-blue-600">
                    <option value="">Select Doc Type</option>
                    {docTypes.map(dt => <option key={dt.id} value={dt.name}>{dt.name}</option>)}
                  </select>

                  <input type="text" placeholder="Tags (comma separated)" value={newArticle.tags} onChange={e => setNewArticle({...newArticle, tags: e.target.value})} className="px-6 py-4 rounded-2xl border-2 font-bold outline-none focus:border-blue-600" />
                  
                  <textarea placeholder="Statutory Verbatim Content" value={newArticle.content} onChange={e => setNewArticle({...newArticle, content: e.target.value})} className="md:col-span-3 px-6 py-6 rounded-2xl border-2 font-bold outline-none focus:border-blue-600 min-h-[200px]" />
                  
                  <button onClick={() => { 
                    if(!newArticle.title || !newArticle.content) { alert('Validation Error: Title and Content required.'); return; }
                    onAddArticle({...newArticle, tags: newArticle.tags.split(',').map(t => t.trim()).filter(Boolean)}); 
                    setNewArticle({law_name:'', law_number:'', article_number:'', title:'', content:'', tags:'', doc_type_category:'', doc_type_name:'', doc_type_number:'', article_header:'', published_at:''}); 
                    triggerSuccess('Article published.'); 
                  }} className="md:col-span-3 bg-blue-600 text-white py-6 rounded-2xl font-black uppercase text-xs tracking-widest shadow-2xl hover:bg-blue-700 transition-all">Publish to Sovereign Registry</button>
                </div>
              </div>
              <div className="space-y-6">
                {articles.map(a => (
                  <div key={a.id} className="bg-white p-8 rounded-[2rem] border border-slate-200 hover:border-blue-600 transition-all flex items-start justify-between shadow-sm">
                    <div>
                      <div className="flex gap-2 mb-2">
                        <span className="text-[9px] font-black uppercase text-blue-600 bg-blue-50 px-3 py-1 rounded-full border border-blue-100">{a.law_name}</span>
                        <span className="text-[9px] font-black uppercase text-slate-400 bg-slate-50 px-3 py-1 rounded-full border border-slate-100">Art #{a.article_number}</span>
                      </div>
                      <h5 className="text-lg font-black text-slate-900">{a.title}</h5>
                      <p className="text-slate-500 text-sm mt-2 line-clamp-2">{a.content}</p>
                    </div>
                    <button onClick={() => onDeleteArticle(a.id)} className="p-3 text-slate-300 hover:text-red-500 transition-colors"><Trash2 className="h-5 w-5" /></button>
                  </div>
                ))}
              </div>
            </div>
          )}

          {activeTab === 'tax' && (
            <div className="space-y-12 animate-in fade-in">
              <div className="bg-white p-12 lg:p-16 rounded-[4rem] border border-slate-100 shadow-xl">
                 <div className="flex items-center gap-6 mb-16">
                   <div className="p-6 bg-blue-600 rounded-[2.5rem] shadow-2xl shadow-blue-600/30">
                     <Calculator className="h-10 w-10 text-white" />
                   </div>
                   <div>
                     <h3 className="text-4xl font-black text-slate-900 tracking-tight leading-none">Tax Protocol Hub</h3>
                     <p className="text-slate-400 text-[10px] font-black uppercase tracking-[0.2em] mt-2">Sovereign Fiscal Configuration Engine</p>
                   </div>
                 </div>

                 <div className="grid grid-cols-1 gap-20">
                    {/* SECTION: SALARY */}
                    <div className="space-y-10">
                       <h5 className="text-xs font-black uppercase text-blue-600 border-b pb-4 tracking-[0.2em] flex items-center gap-3">
                         <Wallet className="h-5 w-5" /> Salary Protocol & Allowances
                       </h5>
                       <div className="grid md:grid-cols-2 gap-12">
                          <div className="space-y-8">
                             <div className="space-y-2">
                               <label className="text-[10px] font-black uppercase text-slate-400 ml-4">Personal Relief Allowance ($)</label>
                               <input type="number" value={tempTaxRates.salaryPersonalAllowance} onChange={e => setTempTaxRates({...tempTaxRates, salaryPersonalAllowance: Number(e.target.value)})} className="w-full px-6 py-4 bg-slate-50 rounded-2xl font-bold border-2 border-transparent focus:border-blue-600 outline-none transition-all shadow-inner" />
                             </div>
                             <div className="grid grid-cols-2 gap-6">
                               <div className="space-y-2">
                                 <label className="text-[10px] font-black uppercase text-slate-400 ml-4 flex items-center gap-2"><Heart className="h-3 w-3 text-red-500" /> Wife Allowance</label>
                                 <input type="number" value={tempTaxRates.salaryWifeAllowance} onChange={e => setTempTaxRates({...tempTaxRates, salaryWifeAllowance: Number(e.target.value)})} className="w-full px-6 py-4 bg-slate-50 rounded-2xl font-bold border-2 border-transparent focus:border-blue-600 outline-none" />
                               </div>
                               <div className="space-y-2">
                                 <label className="text-[10px] font-black uppercase text-slate-400 ml-4 flex items-center gap-2"><Baby className="h-3 w-3 text-blue-500" /> Child Allowance</label>
                                 <input type="number" value={tempTaxRates.salaryChildAllowance} onChange={e => setTempTaxRates({...tempTaxRates, salaryChildAllowance: Number(e.target.value)})} className="w-full px-6 py-4 bg-slate-50 rounded-2xl font-bold border-2 border-transparent focus:border-blue-600 outline-none" />
                               </div>
                             </div>
                          </div>
                          <BracketEditor 
                            title="Salary" 
                            brackets={tempTaxRates.salaryBrackets} 
                            onChange={(b) => setTempTaxRates({...tempTaxRates, salaryBrackets: b})} 
                          />
                       </div>
                    </div>

                    {/* SECTION: NSSF */}
                    <div className="space-y-10 pt-10 border-t border-slate-50">
                       <h5 className="text-xs font-black uppercase text-blue-600 border-b pb-4 tracking-[0.2em] flex items-center gap-3">
                         <ShieldCheck className="h-5 w-5" /> National Social Security (NSSF)
                       </h5>
                       <div className="grid md:grid-cols-3 gap-8">
                         <div className="space-y-2">
                           <label className="text-[10px] font-black uppercase text-slate-400 ml-4">Retirement Rate (%)</label>
                           <input type="number" value={tempTaxRates.nssfRetirementRate} onChange={e => setTempTaxRates({...tempTaxRates, nssfRetirementRate: Number(e.target.value)})} className="w-full px-6 py-4 bg-slate-50 rounded-2xl font-bold border-2 border-transparent focus:border-blue-600 outline-none" />
                         </div>
                         <div className="space-y-2">
                           <label className="text-[10px] font-black uppercase text-slate-400 ml-4">Sickness Rate (%)</label>
                           <input type="number" value={tempTaxRates.nssfSicknessMaternityRate} onChange={e => setTempTaxRates({...tempTaxRates, nssfSicknessMaternityRate: Number(e.target.value)})} className="w-full px-6 py-4 bg-slate-50 rounded-2xl font-bold border-2 border-transparent focus:border-blue-600 outline-none" />
                         </div>
                         <div className="space-y-2">
                           <label className="text-[10px] font-black uppercase text-slate-400 ml-4">Family Rate (%)</label>
                           <input type="number" value={tempTaxRates.nssfFamilyAllowanceRate} onChange={e => setTempTaxRates({...tempTaxRates, nssfFamilyAllowanceRate: Number(e.target.value)})} className="w-full px-6 py-4 bg-slate-50 rounded-2xl font-bold border-2 border-transparent focus:border-blue-600 outline-none" />
                         </div>
                         <div className="space-y-2">
                           <label className="text-[10px] font-black uppercase text-slate-400 ml-4">Wife Allowance ($)</label>
                           <input type="number" value={tempTaxRates.nssfWifeAllowance} onChange={e => setTempTaxRates({...tempTaxRates, nssfWifeAllowance: Number(e.target.value)})} className="w-full px-6 py-4 bg-slate-50 rounded-2xl font-bold border-2 border-transparent focus:border-blue-600 outline-none" />
                         </div>
                         <div className="space-y-2">
                           <label className="text-[10px] font-black uppercase text-slate-400 ml-4">Sickness Ceiling ($)</label>
                           <input type="number" value={tempTaxRates.nssfMaxSicknessMaternity} onChange={e => setTempTaxRates({...tempTaxRates, nssfMaxSicknessMaternity: Number(e.target.value)})} className="w-full px-6 py-4 bg-slate-50 rounded-2xl font-bold border-2 border-transparent focus:border-blue-600 outline-none" />
                         </div>
                         <div className="space-y-2">
                           <label className="text-[10px] font-black uppercase text-slate-400 ml-4">Family Ceiling ($)</label>
                           <input type="number" value={tempTaxRates.nssfMaxFamilyAllowance} onChange={e => setTempTaxRates({...tempTaxRates, nssfMaxFamilyAllowance: Number(e.target.value)})} className="w-full px-6 py-4 bg-slate-50 rounded-2xl font-bold border-2 border-transparent focus:border-blue-600 outline-none" />
                         </div>
                       </div>
                    </div>

                    {/* SECTION: PROPERTY */}
                    <div className="space-y-10 pt-10 border-t border-slate-50">
                       <h5 className="text-xs font-black uppercase text-blue-600 border-b pb-4 tracking-[0.2em] flex items-center gap-3">
                         <Building className="h-5 w-5" /> Property Architecture & Duties
                       </h5>
                       <div className="grid md:grid-cols-2 gap-12">
                         <div className="space-y-8">
                            <div className="grid grid-cols-2 gap-6">
                               <div className="space-y-2">
                                 <label className="text-[10px] font-black uppercase text-slate-400 ml-4">Prop. Allowance ($)</label>
                                 <input type="number" value={tempTaxRates.propertyPersonalAllowance} onChange={e => setTempTaxRates({...tempTaxRates, propertyPersonalAllowance: Number(e.target.value)})} className="w-full px-6 py-4 bg-slate-50 rounded-2xl font-bold border-2 border-transparent focus:border-blue-600 outline-none shadow-inner" />
                               </div>
                               <div className="space-y-2">
                                 <label className="text-[10px] font-black uppercase text-slate-400 ml-4">Maintenance (%)</label>
                                 <input type="number" value={tempTaxRates.propertyMaintenanceRate} onChange={e => setTempTaxRates({...tempTaxRates, propertyMaintenanceRate: Number(e.target.value)})} className="w-full px-6 py-4 bg-slate-50 rounded-2xl font-bold border-2 border-transparent focus:border-blue-600 outline-none" />
                               </div>
                            </div>
                            <div className="grid grid-cols-2 gap-6">
                               <div className="space-y-2">
                                 <label className="text-[10px] font-black uppercase text-slate-400 ml-4">Municipal Fee (%)</label>
                                 <input type="number" value={tempTaxRates.propertyMunicipalRate} onChange={e => setTempTaxRates({...tempTaxRates, propertyMunicipalRate: Number(e.target.value)})} className="w-full px-6 py-4 bg-slate-50 rounded-2xl font-bold border-2 border-transparent focus:border-blue-600 outline-none" />
                               </div>
                               <div className="space-y-2">
                                 <label className="text-[10px] font-black uppercase text-slate-400 ml-4 flex items-center gap-2"><Scale className="h-3 w-3" /> Contract Duty (%)</label>
                                 <input type="number" value={tempTaxRates.contractRate} onChange={e => setTempTaxRates({...tempTaxRates, contractRate: Number(e.target.value)})} className="w-full px-6 py-4 bg-slate-50 rounded-2xl font-bold border-2 border-transparent focus:border-blue-600 outline-none" />
                               </div>
                            </div>
                         </div>
                         <BracketEditor 
                            title="Property" 
                            brackets={tempTaxRates.propertyBrackets} 
                            onChange={(b) => setTempTaxRates({...tempTaxRates, propertyBrackets: b})} 
                         />
                       </div>
                    </div>

                    {/* SECTION: CORPORATE */}
                    <div className="space-y-10 pt-10 border-t border-slate-50">
                       <h5 className="text-xs font-black uppercase text-blue-600 border-b pb-4 tracking-[0.2em] flex items-center gap-3">
                         <Building2 className="h-5 w-5" /> Corporate Entity Parameters
                       </h5>
                       <div className="grid md:grid-cols-3 gap-8">
                         <div className="space-y-2">
                           <label className="text-[10px] font-black uppercase text-slate-400 ml-4">Partnership Rate (%)</label>
                           <input type="number" value={tempTaxRates.corporateRatePartnership} onChange={e => setTempTaxRates({...tempTaxRates, corporateRatePartnership: Number(e.target.value)})} className="w-full px-6 py-4 bg-slate-50 rounded-2xl font-bold border-2 border-transparent focus:border-blue-600 outline-none" />
                         </div>
                         <div className="space-y-2">
                           <label className="text-[10px] font-black uppercase text-slate-400 ml-4">Holding Co. Rate (%)</label>
                           <input type="number" value={tempTaxRates.corporateRateHolding} onChange={e => setTempTaxRates({...tempTaxRates, corporateRateHolding: Number(e.target.value)})} className="w-full px-6 py-4 bg-slate-50 rounded-2xl font-bold border-2 border-transparent focus:border-blue-600 outline-none" />
                         </div>
                         <div className="space-y-2">
                           <label className="text-[10px] font-black uppercase text-slate-400 ml-4 flex items-center gap-2"><Globe className="h-3 w-3" /> Offshore Protocol (%)</label>
                           <input type="number" value={tempTaxRates.corporateRateOffshore} onChange={e => setTempTaxRates({...tempTaxRates, corporateRateOffshore: Number(e.target.value)})} className="w-full px-6 py-4 bg-slate-50 rounded-2xl font-bold border-2 border-transparent focus:border-blue-600 outline-none" />
                         </div>
                       </div>
                    </div>

                    {/* SECTION: SOLE PROP */}
                    <div className="space-y-10 pt-10 border-t border-slate-50">
                       <h5 className="text-xs font-black uppercase text-blue-600 border-b pb-4 tracking-[0.2em] flex items-center gap-3">
                         <Briefcase className="h-5 w-5" /> Sole Proprietorship Safeguards
                       </h5>
                       <div className="grid md:grid-cols-2 gap-12">
                         <div className="space-y-8">
                            <div className="space-y-2">
                               <label className="text-[10px] font-black uppercase text-slate-400 ml-4">Individual Relief ($)</label>
                               <input type="number" value={tempTaxRates.solePropPersonalAllowance} onChange={e => setTempTaxRates({...tempTaxRates, solePropPersonalAllowance: Number(e.target.value)})} className="w-full px-6 py-4 bg-slate-50 rounded-2xl font-bold border-2 border-transparent focus:border-blue-600 outline-none shadow-inner" />
                            </div>
                            <div className="grid grid-cols-2 gap-6">
                               <div className="space-y-2">
                                 <label className="text-[10px] font-black uppercase text-slate-400 ml-4 flex items-center gap-2"><Heart className="h-3 w-3" /> Wife Relief</label>
                                 <input type="number" value={tempTaxRates.solePropWifeAllowance} onChange={e => setTempTaxRates({...tempTaxRates, solePropWifeAllowance: Number(e.target.value)})} className="w-full px-6 py-4 bg-slate-50 rounded-2xl font-bold border-2 border-transparent focus:border-blue-600 outline-none" />
                               </div>
                               <div className="space-y-2">
                                 <label className="text-[10px] font-black uppercase text-slate-400 ml-4 flex items-center gap-2"><Baby className="h-3 w-3" /> Child Relief</label>
                                 <input type="number" value={tempTaxRates.solePropChildAllowance} onChange={e => setTempTaxRates({...tempTaxRates, solePropChildAllowance: Number(e.target.value)})} className="w-full px-6 py-4 bg-slate-50 rounded-2xl font-bold border-2 border-transparent focus:border-blue-600 outline-none" />
                               </div>
                            </div>
                         </div>
                         <BracketEditor 
                            title="Sole Prop" 
                            brackets={tempTaxRates.solePropBrackets} 
                            onChange={(b) => setTempTaxRates({...tempTaxRates, solePropBrackets: b})} 
                         />
                       </div>
                    </div>

                    <div className="mt-12 flex justify-center">
                      <button 
                        onClick={() => { onUpdateTaxRates?.(tempTaxRates); triggerSuccess('Fiscal engine updated.'); }} 
                        className="w-full max-w-2xl bg-slate-900 text-white py-8 rounded-[2.5rem] font-black uppercase text-xs tracking-[0.3em] shadow-2xl hover:bg-slate-800 transition-all flex items-center justify-center gap-4 group"
                      >
                        <Save className="h-6 w-6 group-hover:scale-110 transition-transform" /> 
                        Synchronize Statutory Engine
                      </button>
                    </div>
                 </div>
              </div>
            </div>
          )}

          {activeTab === 'practitioners' && (
            <div className="space-y-12 animate-in fade-in">
              <div className="bg-slate-50 rounded-[3rem] border-2 border-slate-100 overflow-hidden">
                <div className="bg-slate-900 p-8 text-white flex items-center justify-between">
                  <div>
                    <h4 className="text-xl font-black uppercase tracking-tight leading-none">Manual Firm Onboarding</h4>
                    <p className="text-slate-400 text-[9px] font-black uppercase tracking-widest mt-2">Authorized Registry Node Deployment</p>
                  </div>
                  <ShieldCheck className="h-8 w-8 text-blue-500" />
                </div>
                <form onSubmit={handlePractitionerSubmit} className="p-10 space-y-12">
                  <div className="grid md:grid-cols-3 gap-x-8 gap-y-10">
                    <div className="md:col-span-3"><h4 className="text-[11px] font-black uppercase text-slate-400 border-b border-slate-200 pb-2 mb-4 flex items-center gap-2"><UserCircle2 className="h-4 w-4" /> Identity & Credentials</h4></div>
                    <div className="space-y-2">
                        <label className="text-[9px] font-black uppercase tracking-widest text-slate-400 ml-4">First Name</label>
                        <input type="text" placeholder="Representative" value={newPrac.firstName} onChange={e => setNewPrac({...newPrac, firstName: e.target.value})} className="w-full px-6 py-4 bg-white border-2 border-slate-100 rounded-2xl font-bold focus:border-blue-600 outline-none shadow-sm" required />
                    </div>
                    <div className="space-y-2">
                        <label className="text-[9px] font-black uppercase tracking-widest text-slate-400 ml-4">Middle Name</label>
                        <input type="text" placeholder="Optional" value={newPrac.middleName} onChange={e => setNewPrac({...newPrac, middleName: e.target.value})} className="w-full px-6 py-4 bg-white border-2 border-slate-100 rounded-2xl font-bold focus:border-blue-600 outline-none shadow-sm" />
                    </div>
                    <div className="space-y-2">
                        <label className="text-[9px] font-black uppercase tracking-widest text-slate-400 ml-4">Last Name</label>
                        <input type="text" placeholder="Surname" value={newPrac.lastName} onChange={e => setNewPrac({...newPrac, lastName: e.target.value})} className="w-full px-6 py-4 bg-white border-2 border-slate-100 rounded-2xl font-bold focus:border-blue-600 outline-none shadow-sm" required />
                    </div>

                    <div className="md:col-span-3 mt-4"><h4 className="text-[11px] font-black uppercase text-slate-400 border-b border-slate-200 pb-2 mb-4 flex items-center gap-2"><Building className="h-4 w-4" /> Firm Parameters</h4></div>
                    <div className="space-y-2">
                        <label className="text-[9px] font-black uppercase tracking-widest text-slate-400 ml-4">Firm Entity Name</label>
                        <input type="text" placeholder="Sterling Legal Associates" value={newPrac.entityName} onChange={e => setNewPrac({...newPrac, entityName: e.target.value})} className="w-full px-6 py-4 bg-white border-2 border-slate-100 rounded-2xl font-bold focus:border-blue-600 outline-none shadow-sm" required />
                    </div>
                    <div className="space-y-2">
                        <label className="text-[9px] font-black uppercase tracking-widest text-slate-400 ml-4">Business Industry</label>
                        <select value={newPrac.industry} onChange={e => setNewPrac({...newPrac, industry: e.target.value})} className="w-full px-6 py-[1.125rem] bg-white border-2 border-slate-100 rounded-2xl font-bold focus:border-blue-600 outline-none shadow-sm">
                          {INDUSTRIES.map(ind => <option key={ind} value={ind}>{ind}</option>)}
                        </select>
                    </div>
                    <div className="space-y-2">
                        <label className="text-[9px] font-black uppercase tracking-widest text-slate-400 ml-4">Corporate Tax ID</label>
                        <input type="text" placeholder="Statutory Registration #" value={newPrac.taxNumber} onChange={e => setNewPrac({...newPrac, taxNumber: e.target.value})} className="w-full px-6 py-4 bg-white border-2 border-slate-100 rounded-2xl font-bold focus:border-blue-600 outline-none shadow-sm" required />
                    </div>

                    <div className="md:col-span-3 mt-4"><h4 className="text-[11px] font-black uppercase text-slate-400 border-b border-slate-200 pb-2 mb-4 flex items-center gap-2"><Mail className="h-4 w-4" /> Communication Nodes</h4></div>
                    <div className="space-y-2">
                        <label className="text-[9px] font-black uppercase tracking-widest text-slate-400 ml-4">Official Email</label>
                        <input type="email" placeholder="practitioner@firm.legal" value={newPrac.email} onChange={e => setNewPrac({...newPrac, email: e.target.value})} className="w-full px-6 py-4 bg-white border-2 border-slate-100 rounded-2xl font-bold focus:border-blue-600 outline-none shadow-sm" required />
                    </div>
                    <div className="space-y-2">
                        <label className="text-[9px] font-black uppercase tracking-widest text-slate-400 ml-4">Primary Mobile</label>
                        <input type="text" placeholder="+1 (000) 000-0000" value={newPrac.mobileNumber} onChange={e => setNewPrac({...newPrac, mobileNumber: e.target.value})} className="w-full px-6 py-4 bg-white border-2 border-slate-100 rounded-2xl font-bold focus:border-blue-600 outline-none shadow-sm" required />
                    </div>
                    <div className="space-y-2">
                        <label className="text-[9px] font-black uppercase tracking-widest text-slate-400 ml-4">Office Landline</label>
                        <input type="text" placeholder="Optional" value={newPrac.landline} onChange={e => setNewPrac({...newPrac, landline: e.target.value})} className="w-full px-6 py-4 bg-white border-2 border-slate-100 rounded-2xl font-bold focus:border-blue-600 outline-none shadow-sm" />
                    </div>
                    <div className="space-y-2 md:col-span-2">
                        <label className="text-[9px] font-black uppercase tracking-widest text-slate-400 ml-4">Registered Office Address</label>
                        <input type="text" placeholder="Full Registered Headquarters Address" value={newPrac.address} onChange={e => setNewPrac({...newPrac, address: e.target.value})} className="w-full px-6 py-4 bg-white border-2 border-slate-100 rounded-2xl font-bold focus:border-blue-600 outline-none shadow-sm" required />
                    </div>
                    <div className="space-y-2">
                        <label className="text-[9px] font-black uppercase tracking-widest text-slate-400 ml-4">Secure Registry Passcode</label>
                        <div className="relative">
                          <input type={showPass ? "text" : "password"} placeholder="Min. 8 characters" value={newPrac.passcode} onChange={e => setNewPrac({...newPrac, passcode: e.target.value})} className="w-full px-6 py-4 pr-14 bg-white border-2 border-slate-100 rounded-2xl font-bold focus:border-blue-600 outline-none shadow-sm" required />
                          <button type="button" onClick={() => setShowPass(!showPass)} className="absolute right-4 top-1/2 -translate-y-1/2 text-slate-400 hover:text-blue-600">
                             {showPass ? <EyeOff className="h-5 w-5" /> : <Eye className="h-5 w-5" />}
                          </button>
                        </div>
                    </div>
                    <div className="md:col-span-3 space-y-2">
                        <label className="text-[9px] font-black uppercase tracking-widest text-slate-400 ml-4">Professional Focus Statement</label>
                        <textarea placeholder="Share details regarding your professional practice and jurisdictional expertise..." value={newPrac.statement} onChange={e => setNewPrac({...newPrac, statement: e.target.value})} rows={3} className="w-full px-6 py-4 bg-white border-2 border-slate-100 rounded-2xl font-medium focus:border-blue-600 outline-none shadow-sm" />
                    </div>
                  </div>
                  <button type="submit" className="w-full bg-blue-600 text-white py-6 rounded-[2rem] font-black uppercase tracking-[0.2em] text-xs shadow-2xl hover:bg-blue-700 transition-all flex items-center justify-center gap-3">
                    <ShieldCheck className="h-5 w-5" /> Authorize & Deploy Firm Node
                  </button>
                </form>
              </div>

              <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-8">
                {users.map(u => (
                  <div key={u.id} className="bg-white p-10 rounded-[3rem] border border-slate-200 hover:shadow-2xl transition-all relative group shadow-sm">
                    <div className="absolute top-6 right-6">
                      <span className={`px-4 py-1.5 rounded-full text-[9px] font-black uppercase tracking-widest ${u.subscriptionTier === SubscriptionTier.PRO ? 'bg-blue-600 text-white shadow-lg' : u.subscriptionTier === SubscriptionTier.ENTERPRISE ? 'bg-slate-900 text-white' : 'bg-slate-100 text-slate-400'}`}>{u.subscriptionTier}</span>
                    </div>
                    <div className="bg-slate-50 p-4 rounded-2xl w-fit mb-6 group-hover:bg-blue-50 transition-colors"><UserCheck className="h-8 w-8 text-blue-600" /></div>
                    <h5 className="text-2xl font-black text-slate-900 mb-1 leading-tight">{u.firstName} {u.lastName}</h5>
                    <p className="text-slate-400 text-[10px] font-black uppercase tracking-widest mb-6 leading-none">{u.entityName}</p>
                    <div className="space-y-3 pt-6 border-t border-slate-50">
                      <div className="flex items-center text-xs font-bold text-slate-500 gap-2 text-ellipsis overflow-hidden whitespace-nowrap"><Mail className="h-4 w-4 shrink-0" /> {u.email}</div>
                      <div className="flex items-center text-xs font-bold text-slate-500 gap-2"><Smartphone className="h-4 w-4 shrink-0" /> {u.mobileNumber || 'OFFLINE'}</div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {activeTab === 'db_setup' && (
            <div className="space-y-12 animate-in fade-in">
              <div className="flex items-center justify-between mb-8">
                <div>
                  <h3 className="text-3xl font-black text-slate-900 tracking-tight leading-none">Registry Initialization</h3>
                  <p className="text-slate-400 text-[10px] font-black uppercase tracking-widest mt-3">Execute SQL Schema in Cloud Terminal</p>
                </div>
                <button onClick={() => { navigator.clipboard.writeText(SQL_SCHEMA); triggerSuccess('Schema copied.'); }} className="bg-slate-900 text-white px-8 py-4 rounded-2xl font-black uppercase tracking-widest text-[10px] hover:bg-slate-800 transition-all flex items-center gap-2 shadow-xl shadow-slate-900/20"><Copy className="h-4 w-4" /> Copy SQL Schema</button>
              </div>

              <div className={`p-10 rounded-[3rem] border-2 mb-12 flex items-center gap-8 ${connInfo.isConnected ? 'bg-green-50 border-green-100' : 'bg-red-50 border-red-100'}`}>
                <div className={`p-5 rounded-3xl ${connInfo.isConnected ? 'bg-green-500' : 'bg-red-500'} text-white shadow-lg`}>
                  {connInfo.isConnected ? <Wifi className="h-8 w-8" /> : <WifiOff className="h-8 w-8" />}
                </div>
                <div>
                   <h4 className={`text-xl font-black uppercase mb-1 ${connInfo.isConnected ? 'text-green-900' : 'text-red-900'}`}>
                     Cloud Status: {connInfo.isConnected ? 'Synchronized' : 'Offline'}
                   </h4>
                </div>
              </div>

              <div className="bg-slate-950 rounded-[3rem] p-10 overflow-hidden relative border border-slate-800 shadow-2xl">
                <pre className="text-blue-400 font-mono text-sm leading-relaxed overflow-x-auto whitespace-pre-wrap max-h-[600px] no-scrollbar">
                  {SQL_SCHEMA}
                </pre>
              </div>
            </div>
          )}

          {activeTab === 'system' && (
            <div className="space-y-12 animate-in fade-in">
              <div className="bg-slate-950 p-16 rounded-[4rem] text-white border border-slate-800 shadow-2xl relative overflow-hidden">
                <div className="absolute top-0 right-0 w-96 h-96 bg-blue-600/10 rounded-full blur-[100px]" />
                <Terminal className="h-16 w-16 text-blue-500 mb-10 relative z-10" />
                <h4 className="text-4xl font-black mb-6 relative z-10 tracking-tight">System Control Console</h4>
                <div className="grid md:grid-cols-2 gap-8 relative z-10">
                   <button onClick={onResetDB} className="bg-red-500/10 text-red-500 border border-red-500/20 py-8 rounded-[2.5rem] font-black uppercase text-xs tracking-[0.2em] hover:bg-red-500 hover:text-white transition-all flex items-center justify-center gap-4 shadow-lg"><Trash2 className="h-6 w-6" /> Purge Records</button>
                   <button className="bg-white/5 border border-white/10 py-8 rounded-[2.5rem] font-black uppercase text-xs tracking-[0.2em] hover:bg-white/10 transition-all flex items-center justify-center gap-4"><Download className="h-6 w-6" /> Export Registry Snapshot</button>
                </div>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default AdminDashboard;
