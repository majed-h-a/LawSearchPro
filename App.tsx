
import React, { useState, useEffect, useMemo } from 'react';
import { Search as SearchIcon, Gavel, Shield, Hash, LogIn, ArrowLeft, Database, FilterX, Calendar, Layers, FileText, Building2, Phone, MapPin, Lock, LayoutDashboard, SlidersHorizontal, Sparkles, BookOpen, Bookmark, Tag, FileBadge, Home, ChevronRight, Check, Mail, Send, Globe, Users, Calculator, MessageSquare, Linkedin, UserPlus, UserCheck, Smartphone, AlignLeft, Loader2, AlertCircle, RefreshCw, UserCheck2, Building, ShieldCheck, Zap, Scale, Award, Briefcase, Filter, ChevronDown, ChevronUp, FileType, Eye, EyeOff, Star, Crown, Wifi, WifiOff } from 'lucide-react';
import Navbar from './components/Navbar';
import ArticleCard from './components/ArticleCard';
import AdminDashboard from './components/AdminDashboard';
import TaxCalculator from './components/TaxCalculator';
import Compliance from './components/Compliance';
import Pricing from './components/Pricing';
import Profile from './components/Profile';
import { supabase, checkSupabaseConnection } from './supabase';
import { getLegalInsight } from './services/geminiService';
import { Article, Law, SubscriptionTier, PricingPlan, UserProfile, DocumentType, ContactInfo, Payment, TaxRates } from './types';

// Exhaustive mapping for UserProfile from Database CamelCase
const mapUserFromDB = (dbUser: any): UserProfile => ({
  id: dbUser.id,
  firstName: dbUser.firstName || '',
  middleName: dbUser.middleName || '',
  lastName: dbUser.lastName || '',
  email: dbUser.email || '',
  mobileNumber: dbUser.mobileNumber || '',
  landline: dbUser.landline || '',
  address: dbUser.address || '',
  entityName: dbUser.entityName || '',
  industry: dbUser.industry || 'Legal Services',
  passcode: dbUser.passcode || '',
  taxNumber: dbUser.taxNumber || '',
  statement: dbUser.statement || '',
  subscriptionTier: (dbUser.subscriptionTier as SubscriptionTier) || SubscriptionTier.FREE,
  paymentHistory: dbUser.paymentHistory || []
});

// Exhaustive mapping for UserProfile to Database CamelCase
const mapUserToDB = (user: any) => ({
  firstName: user.firstName,
  middleName: user.middleName || null,
  lastName: user.lastName,
  email: user.email,
  mobileNumber: user.mobileNumber,
  landline: user.landline || null,
  address: user.address,
  entityName: user.entityName,
  industry: user.industry,
  passcode: user.passcode,
  taxNumber: user.taxNumber,
  statement: user.statement || null,
  subscriptionTier: user.subscriptionTier,
  paymentHistory: user.paymentHistory || []
});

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

const INITIAL_TAX_RATES: TaxRates = {
  salaryPersonalAllowance: 12000,
  salaryWifeAllowance: 3000,
  salaryChildAllowance: 1500,
  salaryBrackets: [
    { from: 0, to: 15000, rate: 0 },
    { from: 15001, to: 30000, rate: 10 },
    { from: 30001, to: 60000, rate: 15 },
    { from: 60001, to: 120000, rate: 20 },
    { from: 120001, to: 250000, rate: 25 },
    { from: 250001, to: null, rate: 30 },
  ],
  propertyPersonalAllowance: 5000,
  propertyRate: 1.5,
  propertyMaintenanceRate: 5,
  propertyMunicipalRate: 1.2,
  propertyBrackets: [
    { from: 0, to: 100000, rate: 0.5 },
    { from: 100001, to: 250000, rate: 1.0 },
    { from: 250001, to: 500000, rate: 1.5 },
    { from: 500001, to: 1000000, rate: 2.0 },
    { from: 1000001, to: 5000000, rate: 2.5 },
    { from: 5000001, to: null, rate: 3.0 },
  ],
  contractRate: 0.5,
  nssfRate: 8.0,
  nssfSicknessMaternityRate: 3.0,
  nssfRetirementRate: 8.5,
  nssfFamilyAllowanceRate: 6.0,
  nssfWifeAllowance: 1500,
  nssfChildAllowance: 500,
  nssfMaxSicknessMaternity: 30000,
  nssfMaxFamilyAllowance: 25000,
  corporateRatePartnership: 15.0,
  corporateRateHolding: 5.0,
  corporateRateOffshore: 0.0,
  solePropPersonalAllowance: 18000,
  solePropWifeAllowance: 6000,
  solePropChildAllowance: 3000,
  solePropBrackets: [
    { from: 0, to: 30000, rate: 0 },
    { from: 30001, to: 60000, rate: 10 },
    { from: 60001, to: 120000, rate: 15 },
    { from: 120001, to: 250000, rate: 20 },
    { from: 250001, to: 500000, rate: 25 },
    { from: 500001, to: null, rate: 30 },
  ]
};

const INITIAL_CONTACT: ContactInfo = {
  email: 'support@lawsearchpro.legal',
  phone: '+1 (800) LEGAL-INTEL',
  whatsapp: '+1 (800) 998-2231',
  linkedin: 'linkedin.com/company/lawsearchpro',
  address: '128 Constitution Ave, Washington, DC'
};

const App: React.FC = () => {
  const [isLoading, setIsLoading] = useState(true);
  const [dbError, setDbError] = useState<string | null>(null);
  const [view, setView] = useState<'landing' | 'auth' | 'admin-auth' | 'app'>('landing');
  const [authMode, setAuthMode] = useState<'login' | 'signup'>('login');
  const [currentPage, setCurrentPage] = useState('search');
  const [isAdminAuthenticated, setIsAdminAuthenticated] = useState(false);
  const [connectionState, setConnectionState] = useState(checkSupabaseConnection());
  
  // Data States
  const [adminPasscode, setAdminPasscode] = useState('2025');
  const [articles, setArticles] = useState<Article[]>([]);
  const [laws, setLaws] = useState<Law[]>([]);
  const [docTypes, setDocTypes] = useState<DocumentType[]>([]);
  const [users, setUsers] = useState<UserProfile[]>([]);
  const [pricingPlans, setPricingPlans] = useState<PricingPlan[]>([]);
  const [contactInfo, setContactInfo] = useState<ContactInfo>(INITIAL_CONTACT);
  const [taxRates, setTaxRates] = useState<TaxRates>(INITIAL_TAX_RATES);

  // UI Search States
  const [searchQuery, setSearchQuery] = useState('');
  const [showDeepFilters, setShowDeepFilters] = useState(false);
  const [fieldFilters, setFieldFilters] = useState({
    lawName: '', lawNumber: '', docTypeName: '', docTypeNumber: '', articleNumber: '', articleReference: ''
  });

  const [bookmarks, setBookmarks] = useState<string[]>([]);
  const [currentUser, setCurrentUser] = useState<UserProfile | null>(null);

  // AI States
  const [aiInsight, setAiInsight] = useState<string | null>(null);
  const [isGeneratingInsight, setIsGeneratingInsight] = useState(false);

  // Auth local states
  const [uEmail, setUEmail] = useState('');
  const [uPass, setUPass] = useState('');
  const [showPass, setShowPass] = useState(false);
  const [signupForm, setSignupForm] = useState({
    firstName: '',
    middleName: '',
    lastName: '',
    entityName: '',
    industry: 'Legal Services',
    taxNumber: '',
    mobileNumber: '',
    landline: '',
    address: '',
    statement: '',
    subscriptionTier: SubscriptionTier.FREE
  });
  const [adminPassAttempt, setAdminPassAttempt] = useState('');

  // Initial Data Fetch
  useEffect(() => {
    const fetchData = async () => {
      const conn = checkSupabaseConnection();
      setConnectionState(conn);

      if (!conn.isConnected) {
        setDbError("Supabase Configuration Missing: Registry features are currently in demo mode.");
        setIsLoading(false);
        return;
      }

      try {
        const [
          lawsRes,
          docTypesRes,
          articlesRes,
          usersRes,
          pricingRes,
          configRes
        ] = await Promise.allSettled([
          supabase.from('laws').select('*'),
          supabase.from('doc_types').select('*'),
          supabase.from('articles').select('*'),
          supabase.from('practitioners').select('*'),
          supabase.from('pricing_plans').select('*').order('id', { ascending: true }),
          supabase.from('system_settings').select('*')
        ]);

        const logError = (name: string, result: any) => {
          if (result.status === 'rejected') {
            console.error(`Fetch failed for ${name}:`, result.reason);
          } else if (result.value.error) {
            console.error(`Database error for ${name}:`, result.value.error);
            return result.value.error;
          }
          return null;
        };

        const errors = [
          logError('laws', lawsRes),
          logError('docTypes', docTypesRes),
          logError('articles', articlesRes),
          logError('users', usersRes),
          logError('pricing', pricingRes),
          logError('config', configRes)
        ].filter(Boolean);

        if (errors.length > 0) {
          const tableMissing = errors.some((e: any) => e.code === '42P01');
          if (tableMissing) {
            setDbError("Database Schema Missing: Please execute the SQL Schema in the Admin -> DB Setup tab.");
          } else {
            setDbError(`Registry Error: ${errors[0].message}`);
          }
        }

        if (lawsRes.status === 'fulfilled' && lawsRes.value.data) setLaws(lawsRes.value.data);
        if (docTypesRes.status === 'fulfilled' && docTypesRes.value.data) setDocTypes(docTypesRes.value.data);
        if (articlesRes.status === 'fulfilled' && articlesRes.value.data) setArticles(articlesRes.value.data);
        if (usersRes.status === 'fulfilled' && usersRes.value.data) setUsers(usersRes.value.data.map(mapUserFromDB));
        if (pricingRes.status === 'fulfilled' && pricingRes.value.data) setPricingPlans(pricingRes.value.data);

        if (configRes.status === 'fulfilled' && configRes.value.data) {
          const configData = configRes.value.data;
          const contact = configData.find(c => c.key === 'contact_info')?.value;
          if (contact) setContactInfo(contact);
          
          const tax = configData.find(c => c.key === 'tax_rates')?.value;
          if (tax) setTaxRates(prev => ({ ...prev, ...tax }));
          
          const pass = configData.find(c => c.key === 'admin_passcode')?.value;
          if (pass) setAdminPasscode(pass);
        }
      } catch (err) {
        console.error("Critical connection failure:", err);
        setDbError("Network Exception: Verify Supabase status.");
      } finally {
        setIsLoading(false);
      }
    };
    fetchData();
  }, []);

  const filteredArticles = useMemo(() => {
    return articles.filter(a => {
      const q = searchQuery.toLowerCase().trim();
      const matchGlobal = !q || [
        a.title, a.content, a.law_name, a.law_number, a.article_number, 
        a.doc_type_name, a.doc_type_number, a.article_reference, a.doc_type_category,
        ...(a.tags || [])
      ].some(f => f?.toLowerCase().includes(q));

      const matchLawName = !fieldFilters.lawName || a.law_name?.toLowerCase().includes(fieldFilters.lawName.toLowerCase());
      const matchArticleRef = !fieldFilters.articleReference || a.article_reference?.toLowerCase().includes(fieldFilters.articleReference.toLowerCase());

      return matchGlobal && matchLawName && matchArticleRef;
    });
  }, [articles, searchQuery, fieldFilters]);

  const clearFilters = () => {
    setSearchQuery('');
    setFieldFilters({
      lawName: '', lawNumber: '', docTypeName: '', docTypeNumber: '', articleNumber: '', articleReference: ''
    });
  };

  const handleGenerateInsight = async () => {
    if (!currentUser || currentUser.subscriptionTier === SubscriptionTier.FREE) {
      alert("AI Insights require a PRO or ENTERPRISE subscription.");
      setCurrentPage('pricing');
      return;
    }
    if (!searchQuery.trim() || filteredArticles.length === 0) return;
    setIsGeneratingInsight(true);
    setAiInsight(null);
    try {
      const topResults = filteredArticles.slice(0, 5);
      const insight = await getLegalInsight(searchQuery, topResults);
      setAiInsight(insight);
    } catch (err) {
      setAiInsight("AI analysis encountered a routing error. Please retry.");
    } finally {
      setIsGeneratingInsight(false);
    }
  };

  const handleSelectPlan = async (tier: SubscriptionTier) => {
    if (!currentUser) {
      setView('auth');
      return;
    }
    await handleUpdateUser(currentUser.id, { subscriptionTier: tier });
    alert(`Statutory tier updated to ${tier}. Access levels refreshed.`);
    setCurrentPage('search');
  };

  const handleUpdateLaw = async (id: string, updates: Partial<Law>) => {
    const { error } = await supabase.from('laws').update(updates).eq('id', id);
    if (!error) setLaws(prev => prev.map(l => l.id === id ? { ...l, ...updates } : l));
  };

  const handleAddLaw = async (law: Omit<Law, 'id' | 'created_at'>) => {
    const { data, error } = await supabase.from('laws').insert([law]).select();
    if (data) setLaws(prev => [...data, ...prev]);
  };

  const handleDeleteLaw = async (id: string) => {
    if (!confirm("Permanently delete this law record?")) return;
    const { error } = await supabase.from('laws').delete().eq('id', id);
    if (!error) setLaws(prev => prev.filter(l => l.id !== id));
  };

  const handleUpdateUser = async (id: string, updates: Partial<UserProfile>) => {
    const dbUpdates: any = {};
    if (updates.firstName !== undefined) dbUpdates.firstName = updates.firstName;
    if (updates.middleName !== undefined) dbUpdates.middleName = updates.middleName;
    if (updates.lastName !== undefined) dbUpdates.lastName = updates.lastName;
    if (updates.entityName !== undefined) dbUpdates.entityName = updates.entityName;
    if (updates.industry !== undefined) dbUpdates.industry = updates.industry;
    if (updates.email !== undefined) dbUpdates.email = updates.email;
    if (updates.mobileNumber !== undefined) dbUpdates.mobileNumber = updates.mobileNumber;
    if (updates.landline !== undefined) dbUpdates.landline = updates.landline;
    if (updates.address !== undefined) dbUpdates.address = updates.address;
    if (updates.passcode !== undefined) dbUpdates.passcode = updates.passcode;
    if (updates.taxNumber !== undefined) dbUpdates.taxNumber = updates.taxNumber;
    if (updates.statement !== undefined) dbUpdates.statement = updates.statement;
    if (updates.subscriptionTier !== undefined) dbUpdates.subscriptionTier = updates.subscriptionTier;

    const { error } = await supabase.from('practitioners').update(dbUpdates).eq('id', id);
    if (!error) {
      setUsers(prev => prev.map(u => u.id === id ? { ...u, ...updates } : u));
      if (currentUser?.id === id) setCurrentUser(prev => prev ? { ...prev, ...updates } : null);
    } else {
      console.error("Profile update failed:", error);
      alert(`Critical Database Error: ${error.message}`);
    }
  };

  const handleUpdatePricingPlan = async (id: string, updates: Partial<PricingPlan>) => {
    const { error } = await supabase.from('pricing_plans').update(updates).eq('id', id);
    if (!error) {
      setPricingPlans(prev => prev.map(plan => plan.id === id ? { ...plan, ...updates } : plan));
    }
  };

  const handleUpdateConfig = async (key: string, value: any) => {
    await supabase.from('system_settings').upsert({ key, value });
  };

  const handleLogin = (e: React.FormEvent) => {
    e.preventDefault();
    const user = users.find(u => u.email === uEmail && u.passcode === uPass);
    if (user) {
      setCurrentUser(user);
      setView('app');
      setCurrentPage('search');
    } else {
      alert("Invalid Credentials. Please verify practitioner identity.");
    }
  };

  const handleSignup = async (e: React.FormEvent | null, adminProvidedUser?: Omit<UserProfile, 'id' | 'paymentHistory'>) => {
    if (e) e.preventDefault();
    
    if (!connectionState.isConnected) {
      alert("Registry Not Connected: You must configure Supabase environment variables to enable database storage.");
      return;
    }

    const sourceData = adminProvidedUser || { 
      ...signupForm, 
      email: uEmail, 
      passcode: uPass, 
      paymentHistory: [] 
    };

    const dbUser = mapUserToDB(sourceData);

    try {
      const { data, error } = await supabase.from('practitioners').insert([dbUser]).select();

      if (error) {
        console.error("Registry submission error:", error);
        alert(`Statutory validation failed: ${error.message}. Ensure your database tables are initialized via the Admin Setup.`);
        return;
      }

      if (data && data.length > 0) {
        const mappedUser = mapUserFromDB(data[0]);
        setUsers(prev => [mappedUser, ...prev]);
        
        if (!adminProvidedUser) {
          setCurrentUser(mappedUser);
          setView('app');
          alert("Registration Complete. Practitioner identity verified.");
        } else {
          alert("Practitioner added to regulatory database.");
        }
      }
    } catch (err: any) {
      console.error("Registry Exception:", err);
      alert(`Critical Error during registry onboarding: ${err.message}`);
    }
  };

  const handleResetDB = async () => {
    if (!confirm("Irreversible: Purge all cloud records?")) return;
    try {
      await Promise.allSettled([
        supabase.from('laws').delete().neq('id', '0'),
        supabase.from('articles').delete().neq('id', '0'),
        supabase.from('practitioners').delete().neq('id', '0')
      ]);
      window.location.reload();
    } catch (e) {
      alert("Error purging database.");
    }
  };

  if (isLoading) return (
    <div className="min-h-screen bg-slate-950 flex flex-col items-center justify-center text-white">
      <Loader2 className="h-12 w-12 text-blue-500 animate-spin mb-4" />
      <p className="text-[10px] font-black uppercase tracking-[0.3em] animate-pulse">Establishing Secure Relay...</p>
    </div>
  );

  return (
    <div className="min-h-screen bg-slate-50">
      {dbError && (
        <div className="bg-amber-500 text-white text-[10px] font-black uppercase tracking-widest py-3 px-6 flex items-center justify-center gap-3 fixed top-0 w-full z-[100] shadow-lg">
          <AlertCircle className="h-4 w-4" /> <span>{dbError}</span>
        </div>
      )}

      {/* Connection Indicator Pill */}
      <div className="fixed bottom-8 right-8 z-[60] animate-in slide-in-from-right-10 duration-500">
        <div className={`px-4 py-2 rounded-full border shadow-xl flex items-center gap-2 backdrop-blur-md ${connectionState.isConnected ? 'bg-green-500/10 border-green-500/30 text-green-600' : 'bg-red-500/10 border-red-500/30 text-red-600'}`}>
          {connectionState.isConnected ? <Wifi className="h-3 w-3" /> : <WifiOff className="h-3 w-3" />}
          <span className="text-[9px] font-black uppercase tracking-widest">
            {connectionState.isConnected ? 'Registry Online' : 'Local Sandbox Mode'}
          </span>
        </div>
      </div>
      
      {view === 'landing' && (
        <div className="bg-slate-950 text-white overflow-x-hidden">
          <header className="fixed top-0 w-full z-50 bg-slate-950/80 backdrop-blur-md border-b border-slate-900 px-8 py-6 flex items-center justify-center">
            <div className="flex items-center gap-4">
              <div className="bg-blue-600 p-2.5 rounded-xl shadow-lg"><Gavel className="h-6 w-6" /></div>
              <span className="text-xl font-black tracking-tight">LawSearch<span className="text-blue-500">Pro</span></span>
            </div>
          </header>

          <section className="min-h-screen flex flex-col items-center justify-center p-4 relative pt-32">
            <div className="absolute top-1/4 left-1/4 w-96 h-96 bg-blue-600/10 rounded-full blur-[120px] animate-pulse" />
            <div className="text-center mb-16 relative z-10">
              <div className="bg-blue-600 p-5 rounded-3xl inline-block mb-8 shadow-2xl animate-in zoom-in duration-700">
                <Gavel className="h-16 w-16 text-white" />
              </div>
              <h1 className="text-7xl md:text-9xl font-black tracking-tighter mb-4 text-white leading-none">
                LawSearch<span className="text-blue-500">Pro</span>
              </h1>
              <p className="text-slate-400 text-xl font-bold uppercase tracking-[0.3em] max-w-2xl mx-auto">Elite Legal Intelligence & Registry Architecture</p>
            </div>
            <div className="grid md:grid-cols-2 gap-10 w-full max-w-5xl relative z-10 mb-24">
              <button onClick={() => currentUser ? (setView('app'), setCurrentPage('search')) : setView('auth')} className="bg-slate-900 border-2 border-slate-800 hover:border-blue-500 p-12 rounded-[4rem] transition-all text-center group shadow-2xl">
                <Building2 className="h-16 w-16 text-blue-500 mb-6 mx-auto group-hover:scale-110" />
                <h2 className="text-4xl font-black mb-4">Practitioner Node</h2>
                <p className="text-slate-400">{currentUser ? `Manage ${currentUser.entityName}` : 'Secure entry for firm representatives.'}</p>
              </button>
              <button onClick={() => isAdminAuthenticated ? (setView('app'), setCurrentPage('admin')) : setView('admin-auth')} className="bg-slate-900 border-2 border-slate-800 hover:border-red-500 p-12 rounded-[4rem] transition-all text-center group shadow-2xl">
                <Shield className="h-16 w-16 text-red-500 mb-6 mx-auto group-hover:scale-110" />
                <h2 className="text-4xl font-black mb-4">Security Admin</h2>
                <p className="text-slate-400">Database orchestration & terminal access.</p>
              </button>
            </div>

            {/* Subscription Section */}
            <div className="w-full max-w-6xl relative z-10 py-32 border-t border-slate-900">
              <div className="text-center mb-20">
                <h2 className="text-5xl md:text-6xl font-black mb-6 tracking-tight text-white">Subscription Scheme</h2>
                <div className="w-24 h-1.5 bg-blue-600 mx-auto rounded-full mb-10"></div>
                <p className="text-xl text-slate-400 max-w-2xl mx-auto font-medium">Select your institutional scaling protocol</p>
              </div>

              <div className="grid md:grid-cols-3 gap-8">
                {[
                  { tier: 'Standard', price: '$0', icon: Shield, features: ['Standard search'], color: 'slate-400' },
                  { tier: 'Pro', price: '$99', icon: Zap, features: ['Standard search', 'Tax calculation', 'Print articles'], color: 'blue-500', popular: true },
                  { tier: 'Enterprise', price: 'Custom', icon: Building, features: ['Standard search', 'Tax calculation', 'Print articles'], color: 'slate-200' },
                ].map((plan, idx) => (
                  <div key={idx} className={`bg-slate-900/40 border p-12 rounded-[4rem] transition-all group flex flex-col ${plan.popular ? 'border-blue-600 shadow-[0_0_50px_-12px_rgba(37,99,235,0.4)] scale-105 z-20' : 'border-slate-800'}`}>
                    {plan.popular && <div className="absolute -top-6 left-1/2 -translate-x-1/2 bg-blue-600 text-white px-8 py-2 rounded-full text-[10px] font-black uppercase tracking-widest shadow-xl flex items-center gap-2"><Star className="h-3 w-3 fill-current" /> High Recommended</div>}
                    <div className="mb-10 text-center">
                      <div className="bg-slate-800 p-5 rounded-3xl w-fit mx-auto mb-6 group-hover:scale-110 transition-transform">
                        <plan.icon className={`h-10 w-10 text-${plan.color}`} />
                      </div>
                      <h3 className="text-3xl font-black mb-2">{plan.tier} Node</h3>
                      <div className="flex items-baseline justify-center gap-1">
                        <span className="text-5xl font-black">{plan.price}</span>
                        {plan.price !== 'Custom' && <span className="text-slate-500 font-bold uppercase text-[10px]">/mo</span>}
                      </div>
                    </div>
                    <ul className="space-y-4 mb-12 flex-1">
                      {plan.features.map((f, i) => (
                        <li key={i} className="flex items-center gap-3 text-slate-400 text-sm font-medium">
                          <Check className="h-4 w-4 text-blue-500 shrink-0" /> {f}
                        </li>
                      ))}
                    </ul>
                    <button onClick={() => setView('auth')} className={`w-full py-5 rounded-3xl font-black uppercase tracking-widest text-xs transition-all ${plan.popular ? 'bg-blue-600 text-white hover:bg-blue-700' : 'bg-slate-800 text-slate-300 hover:bg-slate-700'}`}>Initialize Node</button>
                  </div>
                ))}
              </div>
            </div>

            {/* Who We Are Section */}
            <div className="w-full max-w-6xl relative z-10 py-32 border-t border-slate-900">
              <div className="text-center mb-16">
                <h2 className="text-5xl md:text-6xl font-black mb-6 tracking-tight text-white font-[Playfair Display]">Who We Are</h2>
                <div className="w-24 h-1.5 bg-blue-600 mx-auto rounded-full mb-10"></div>
                <p className="text-xl text-slate-300 max-w-3xl mx-auto leading-relaxed font-medium">
                  LawSearchPro is the premier digital orchestration for modern jurisprudence. We provide high-stakes legal practitioners with a sovereign intelligence relay, combining deep statutory indexing with institutional-grade security protocols.
                </p>
              </div>

              <div className="grid md:grid-cols-3 gap-8">
                <div className="bg-slate-900/50 border border-slate-800 p-10 rounded-[3rem] hover:bg-slate-900 transition-all group">
                  <div className="bg-blue-600/10 p-4 rounded-2xl w-fit mb-6 group-hover:scale-110 transition-transform">
                    <Scale className="h-8 w-8 text-blue-500" />
                  </div>
                  <h3 className="text-2xl font-black mb-4 text-white">Universal Precision</h3>
                  <p className="text-slate-400 font-medium">Access curated statutory records with real-time verification. Our registry architecture ensures that every article, decree, and regulation is indexed with absolute jurisdictional accuracy.</p>
                </div>

                <div className="bg-slate-900/50 border border-slate-800 p-10 rounded-[3rem] hover:bg-slate-900 transition-all group">
                  <div className="bg-blue-600/10 p-4 rounded-2xl w-fit mb-6 group-hover:scale-110 transition-transform">
                    <ShieldCheck className="h-8 w-8 text-blue-500" />
                  </div>
                  <h3 className="text-2xl font-black mb-4 text-white">Sovereign Security</h3>
                  <p className="text-slate-400 font-medium">Professional identities are protected by end-to-end encrypted practitioner nodes. We uphold attorney-client privilege through zero-knowledge query architecture and private database isolation.</p>
                </div>

                <div className="bg-slate-900/50 border border-slate-800 p-10 rounded-[3rem] hover:bg-slate-900 transition-all group">
                  <div className="bg-blue-600/10 p-4 rounded-2xl w-fit mb-6 group-hover:scale-110 transition-transform">
                    <Zap className="h-8 w-8 text-blue-500" />
                  </div>
                  <h3 className="text-2xl font-black mb-4 text-white">AI-Driven Insights</h3>
                  <p className="text-slate-400 font-medium">Harness elite computational intelligence to synthesize complex legal landscapes. Our AI analysis engine generates professional summaries of statutory provisions instantly.</p>
                </div>
              </div>
            </div>
          </section>

          <footer className="py-20 border-t border-slate-900 text-center relative z-10 bg-slate-950">
            <div className="flex items-center justify-center gap-4 mb-8">
              <div className="bg-blue-600 p-2 rounded-lg"><Gavel className="h-5 w-5" /></div>
              <span className="text-xl font-black tracking-tight">LawSearch<span className="text-blue-500">Pro</span></span>
            </div>
            <p className="text-slate-500 text-[10px] font-black uppercase tracking-[0.3em]">© 2025 Sovereign Legal Intelligence Platform</p>
          </footer>
        </div>
      )}

      {view === 'auth' && (
        <div className="bg-slate-50 min-h-screen flex flex-col items-center justify-center p-4 py-20">
           <button onClick={() => setView('landing')} className="mb-12 flex items-center text-slate-500 hover:text-blue-600 font-black uppercase text-[10px] tracking-widest transition-colors group">
              <ArrowLeft className="h-4 w-4 mr-2 group-hover:-translate-x-1" /> Hub Terminal
           </button>
           
           <div className="bg-white w-full max-w-5xl rounded-[4rem] shadow-2xl border border-slate-100 overflow-hidden">
             {authMode === 'login' ? (
               <div className="md:flex">
                 <div className="bg-slate-900 md:w-1/3 p-12 text-white flex flex-col justify-between">
                    <div><Gavel className="h-10 w-10 text-blue-500 mb-8" /><h2 className="text-3xl font-black tracking-tight mb-4 leading-tight">Practitioner Terminal</h2></div>
                    <div className="flex items-center gap-3 text-[10px] font-black uppercase text-slate-500"><Lock className="h-4 w-4" /> End-to-End Encrypted</div>
                 </div>
                 <div className="flex-1 p-12 md:p-20">
                   <form onSubmit={handleLogin} className="max-w-sm mx-auto space-y-8">
                     <h3 className="text-2xl font-black text-slate-900">Welcome Back</h3>
                     <div className="space-y-4">
                        <div className="space-y-1">
                          <label className="text-[9px] font-black uppercase text-slate-400 ml-4">Corporate Email</label>
                          <input type="email" placeholder="practitioner@firm.legal" value={uEmail} onChange={e => setUEmail(e.target.value)} className="w-full px-6 py-4 bg-slate-50 border-2 border-slate-100 rounded-2xl font-bold focus:border-blue-600 outline-none" required />
                        </div>
                        <div className="space-y-1">
                          <label className="text-[9px] font-black uppercase text-slate-400 ml-4">Registry Passcode</label>
                          <div className="relative">
                            <input type={showPass ? "text" : "password"} placeholder="••••••••" value={uPass} onChange={e => setUPass(e.target.value)} className="w-full px-6 py-4 pr-14 bg-slate-50 border-2 border-slate-100 rounded-2xl font-bold focus:border-blue-600 outline-none" required />
                            <button type="button" onClick={() => setShowPass(!showPass)} className="absolute right-4 top-1/2 -translate-y-1/2 text-slate-400 hover:text-blue-600">
                               {showPass ? <EyeOff className="h-5 w-5" /> : <Eye className="h-5 w-5" />}
                            </button>
                          </div>
                        </div>
                     </div>
                     <button className="w-full bg-slate-900 text-white py-6 rounded-[2rem] font-black uppercase tracking-[0.2em] text-xs shadow-xl shadow-slate-900/20 hover:bg-slate-800">Establish Session</button>
                     <p className="text-center text-[10px] text-slate-400 font-black uppercase tracking-widest cursor-pointer hover:text-blue-600 transition-colors" onClick={() => setAuthMode('signup')}>Register new firm entity?</p>
                   </form>
                 </div>
               </div>
             ) : (
               <div className="flex flex-col">
                 <div className="bg-slate-950 p-12 text-white flex items-center justify-between border-b border-slate-800">
                    <div>
                      <h2 className="text-3xl font-black tracking-tight">Firm Entity Registration</h2>
                      <p className="text-slate-400 text-[10px] font-black uppercase tracking-widest mt-1">Authorized Registry Onboarding Protocol</p>
                    </div>
                    <ShieldCheck className="h-10 w-10 text-blue-500" />
                 </div>
                 <form onSubmit={(e) => handleSignup(e)} className="p-12 md:p-16 space-y-12 bg-slate-50/20">
                   <div className="grid md:grid-cols-3 gap-x-8 gap-y-10">
                     <div className="md:col-span-3"><h4 className="text-[11px] font-black uppercase text-slate-400 border-b border-slate-200 pb-2 mb-4 flex items-center gap-2"><UserPlus className="h-4 w-4" /> Identity & Credentials</h4></div>
                     <div className="space-y-2">
                        <label className="text-[9px] font-black uppercase tracking-widest text-slate-400 ml-4">First Name</label>
                        <input type="text" placeholder="Representative" value={signupForm.firstName} onChange={e => setSignupForm({...signupForm, firstName: e.target.value})} className="w-full px-6 py-4 bg-white border-2 border-slate-100 rounded-2xl font-bold focus:border-blue-600 outline-none shadow-sm" required />
                     </div>
                     <div className="space-y-2">
                        <label className="text-[9px] font-black uppercase tracking-widest text-slate-400 ml-4">Middle Name</label>
                        <input type="text" placeholder="Optional" value={signupForm.middleName} onChange={e => setSignupForm({...signupForm, middleName: e.target.value})} className="w-full px-6 py-4 bg-white border-2 border-slate-100 rounded-2xl font-bold focus:border-blue-600 outline-none shadow-sm" />
                     </div>
                     <div className="space-y-2">
                        <label className="text-[9px] font-black uppercase tracking-widest text-slate-400 ml-4">Last Name</label>
                        <input type="text" placeholder="Surname" value={signupForm.lastName} onChange={e => setSignupForm({...signupForm, lastName: e.target.value})} className="w-full px-6 py-4 bg-white border-2 border-slate-100 rounded-2xl font-bold focus:border-blue-600 outline-none shadow-sm" required />
                     </div>
                     <div className="md:col-span-3 mt-4"><h4 className="text-[11px] font-black uppercase text-slate-400 border-b border-slate-200 pb-2 mb-4 flex items-center gap-2"><Building className="h-4 w-4" /> Firm Parameters</h4></div>
                     <div className="space-y-2">
                        <label className="text-[9px] font-black uppercase tracking-widest text-slate-400 ml-4">Firm Entity Name</label>
                        <input type="text" placeholder="Sterling Legal Associates" value={signupForm.entityName} onChange={e => setSignupForm({...signupForm, entityName: e.target.value})} className="w-full px-6 py-4 bg-white border-2 border-slate-100 rounded-2xl font-bold focus:border-blue-600 outline-none shadow-sm" required />
                     </div>
                     <div className="space-y-2">
                        <label className="text-[9px] font-black uppercase tracking-widest text-slate-400 ml-4">Business Industry</label>
                        <select value={signupForm.industry} onChange={e => setSignupForm({...signupForm, industry: e.target.value})} className="w-full px-6 py-[1.125rem] bg-white border-2 border-slate-100 rounded-2xl font-bold focus:border-blue-600 outline-none shadow-sm">
                          {INDUSTRIES.map(ind => <option key={ind} value={ind}>{ind}</option>)}
                        </select>
                     </div>
                     <div className="space-y-2">
                        <label className="text-[9px] font-black uppercase tracking-widest text-slate-400 ml-4">Corporate Tax ID</label>
                        <input type="text" placeholder="Statutory Registration #" value={signupForm.taxNumber} onChange={e => setSignupForm({...signupForm, taxNumber: e.target.value})} className="w-full px-6 py-4 bg-white border-2 border-slate-100 rounded-2xl font-bold focus:border-blue-600 outline-none shadow-sm" required />
                     </div>
                     <div className="md:col-span-3 mt-4"><h4 className="text-[11px] font-black uppercase text-slate-400 border-b border-slate-200 pb-2 mb-4 flex items-center gap-2"><Mail className="h-4 w-4" /> Communication Nodes</h4></div>
                     <div className="space-y-2">
                        <label className="text-[9px] font-black uppercase tracking-widest text-slate-400 ml-4">Official Email</label>
                        <input type="email" placeholder="practitioner@firm.legal" value={uEmail} onChange={e => setUEmail(e.target.value)} className="w-full px-6 py-4 bg-white border-2 border-slate-100 rounded-2xl font-bold focus:border-blue-600 outline-none shadow-sm" required />
                     </div>
                     <div className="space-y-2">
                        <label className="text-[9px] font-black uppercase tracking-widest text-slate-400 ml-4">Primary Mobile</label>
                        <input type="text" placeholder="+1 (000) 000-0000" value={signupForm.mobileNumber} onChange={e => setSignupForm({...signupForm, mobileNumber: e.target.value})} className="w-full px-6 py-4 bg-white border-2 border-slate-100 rounded-2xl font-bold focus:border-blue-600 outline-none shadow-sm" required />
                     </div>
                     <div className="space-y-2">
                        <label className="text-[9px] font-black uppercase tracking-widest text-slate-400 ml-4">Office Landline</label>
                        <input type="text" placeholder="Optional" value={signupForm.landline} onChange={e => setSignupForm({...signupForm, landline: e.target.value})} className="w-full px-6 py-4 bg-white border-2 border-slate-100 rounded-2xl font-bold focus:border-blue-600 outline-none shadow-sm" />
                     </div>
                     <div className="space-y-2 md:col-span-2">
                        <label className="text-[9px] font-black uppercase tracking-widest text-slate-400 ml-4">Registered Office Address</label>
                        <input type="text" placeholder="Full Registered Headquarters Address" value={signupForm.address} onChange={e => setSignupForm({...signupForm, address: e.target.value})} className="w-full px-6 py-4 bg-white border-2 border-slate-100 rounded-2xl font-bold focus:border-blue-600 outline-none shadow-sm" required />
                     </div>
                     <div className="space-y-2">
                        <label className="text-[9px] font-black uppercase tracking-widest text-slate-400 ml-4">Secure Registry Passcode</label>
                        <div className="relative">
                          <input type={showPass ? "text" : "password"} placeholder="Min. 8 characters" value={uPass} onChange={e => setUPass(e.target.value)} className="w-full px-6 py-4 pr-14 bg-white border-2 border-slate-100 rounded-2xl font-bold focus:border-blue-600 outline-none shadow-sm" required />
                          <button type="button" onClick={() => setShowPass(!showPass)} className="absolute right-4 top-1/2 -translate-y-1/2 text-slate-400 hover:text-blue-600">
                             {showPass ? <EyeOff className="h-5 w-5" /> : <Eye className="h-5 w-5" />}
                          </button>
                        </div>
                     </div>
                     <div className="md:col-span-3 space-y-2">
                        <label className="text-[9px] font-black uppercase tracking-widest text-slate-400 ml-4">Professional Focus Statement</label>
                        <textarea placeholder="Share details regarding your professional practice and jurisdictional expertise..." value={signupForm.statement} onChange={e => setSignupForm({...signupForm, statement: e.target.value})} rows={3} className="w-full px-6 py-4 bg-white border-2 border-slate-100 rounded-2xl font-medium focus:border-blue-600 outline-none shadow-sm" />
                     </div>
                   </div>
                   <div className="flex justify-between items-center border-t border-slate-200 pt-10">
                     <button type="button" onClick={() => setAuthMode('login')} className="text-[10px] font-black uppercase text-slate-400 flex items-center gap-2 hover:text-blue-600 transition-colors">
                        <ArrowLeft className="h-4 w-4" /> Already have a session hub?
                     </button>
                     <button className="bg-blue-600 text-white px-12 py-6 rounded-[2.5rem] font-black uppercase tracking-[0.2em] text-xs shadow-2xl shadow-blue-600/30 hover:bg-blue-700 transition-all flex items-center gap-3">
                        <ShieldCheck className="h-5 w-5" /> Authorize Registration
                     </button>
                   </div>
                 </form>
               </div>
             )}
           </div>
        </div>
      )}

      {view === 'admin-auth' && (
        <div className="bg-slate-950 min-h-screen flex flex-col items-center justify-center p-4">
          <button onClick={() => setView('landing')} className="mb-8 flex items-center text-slate-400 font-black uppercase text-[10px] tracking-widest group"><ArrowLeft className="h-4 w-4 mr-2 group-hover:-translate-x-1" /> Hub Terminal</button>
          <div className="bg-white w-full max-md:p-12 p-20 rounded-[4rem] shadow-2xl text-center max-w-lg">
            <Lock className="h-16 w-16 text-red-500 mx-auto mb-10" />
            <h2 className="text-3xl font-black mb-4">Security Terminal</h2>
            <p className="text-slate-400 text-xs font-black uppercase tracking-widest mb-10">Authorized Access Only</p>
            <input type="password" value={adminPassAttempt} onChange={e => setAdminPassAttempt(e.target.value)} className="w-full px-6 py-6 border-2 rounded-3xl text-center text-5xl font-black tracking-[0.3em] mb-8 outline-none focus:border-red-500 transition-all bg-slate-50" placeholder="••••" />
            <button onClick={() => adminPassAttempt === adminPasscode ? (setIsAdminAuthenticated(true), setView('app'), setCurrentPage('admin')) : alert("Identity Denied.")} className="w-full bg-slate-900 text-white py-6 rounded-3xl font-black uppercase tracking-widest text-xs hover:bg-slate-800 transition-all shadow-xl shadow-slate-900/20">Verify Administrator Identity</button>
          </div>
        </div>
      )}

      {view === 'app' && (
        <>
          <Navbar onNavigate={(p) => p === 'landing' ? setView('landing') : setCurrentPage(p)} currentPage={currentPage} isLoggedIn={!!currentUser} />
          <div className="pt-8">
            {currentPage === 'search' && (
              <div className="max-w-7xl mx-auto px-4 py-12">
                <div className="mb-8 flex items-center">
                  <button onClick={() => setView('landing')} className="flex items-center text-slate-500 hover:text-blue-600 font-black uppercase text-[10px] tracking-widest group transition-colors">
                    <ArrowLeft className="h-4 w-4 mr-2 group-hover:-translate-x-1" /> Hub Console
                  </button>
                </div>
                <div className="flex flex-col md:flex-row gap-4 mb-12">
                   <div className="relative flex-1">
                     <SearchIcon className="absolute left-10 top-1/2 -translate-y-1/2 h-7 w-7 text-slate-400" />
                     <input type="text" value={searchQuery} onChange={e => { setSearchQuery(e.target.value); if(aiInsight) setAiInsight(null); }} placeholder="Universal Deep Registry Search..." className="w-full pl-24 pr-10 py-10 bg-white rounded-[3.5rem] shadow-2xl text-2xl font-medium outline-none border-4 border-transparent focus:border-blue-100 transition-all" />
                   </div>
                   <button onClick={() => setShowDeepFilters(!showDeepFilters)} className={`px-10 py-6 rounded-[3.5rem] font-black uppercase text-xs flex items-center gap-3 transition-all shadow-xl ${showDeepFilters ? 'bg-blue-600 text-white' : 'bg-white text-slate-600 border-2 border-slate-100'}`}>
                     <Filter className="h-5 w-5" /> Filter {showDeepFilters ? <ChevronUp className="h-4 w-4" /> : <ChevronDown className="h-4 w-4" />}
                   </button>
                </div>

                {showDeepFilters && (
                  <div className="mb-12 bg-white rounded-[3rem] p-10 border-2 border-blue-50 shadow-2xl grid grid-cols-1 md:grid-cols-3 gap-8 animate-in slide-in-from-top-4">
                    <div className="space-y-2">
                      <label className="text-[10px] font-black uppercase text-slate-400 ml-4">Law Identifier</label>
                      <input type="text" placeholder="e.g. Constitutional" value={fieldFilters.lawName} onChange={e => setFieldFilters({...fieldFilters, lawName: e.target.value})} className="w-full px-6 py-4 bg-slate-50 rounded-2xl font-bold focus:bg-white border border-transparent focus:border-blue-200 transition-all outline-none" />
                    </div>
                    <div className="space-y-2">
                      <label className="text-[10px] font-black uppercase text-slate-400 ml-4">Reference ID</label>
                      <input type="text" placeholder="e.g. REF-9921" value={fieldFilters.articleReference} onChange={e => setFieldFilters({...fieldFilters, articleReference: e.target.value})} className="w-full px-6 py-4 bg-slate-50 rounded-2xl font-bold focus:bg-white border border-transparent focus:border-blue-200 transition-all outline-none" />
                    </div>
                    <div className="flex items-end">
                      <button onClick={clearFilters} className="w-full py-4 px-6 font-black uppercase text-[10px] tracking-widest text-blue-600 bg-blue-50 rounded-2xl hover:bg-blue-100 transition-all flex items-center justify-center gap-2">
                        <RefreshCw className="h-3 w-3" /> Reset Deep Filters
                      </button>
                    </div>
                  </div>
                )}

                {filteredArticles.length > 0 && searchQuery.trim().length > 2 && (
                   <div className="mb-12 bg-slate-900 rounded-[3rem] p-10 text-white relative overflow-hidden border border-slate-800 shadow-2xl">
                      <div className="flex items-center justify-between mb-8">
                        <div className="flex items-center gap-4">
                          <div className="bg-blue-600/20 p-3 rounded-2xl">
                            <Sparkles className="h-6 w-6 text-blue-400" />
                          </div>
                          <div>
                            <h4 className="text-xl font-black">AI Legal Insight</h4>
                            <p className="text-slate-400 text-[10px] font-black uppercase tracking-widest">Synthesis of {filteredArticles.length} relevant articles</p>
                          </div>
                        </div>
                        <button 
                          onClick={handleGenerateInsight}
                          disabled={isGeneratingInsight}
                          className="px-8 py-3 bg-blue-600 hover:bg-blue-700 rounded-2xl font-black uppercase tracking-widest text-[10px] transition-all flex items-center gap-2"
                        >
                          {isGeneratingInsight ? <Loader2 className="h-4 w-4 animate-spin" /> : <Zap className="h-4 w-4" />}
                          Generate Analysis
                        </button>
                      </div>
                      {aiInsight ? (
                        <div className="bg-white/5 border border-white/10 p-8 rounded-[2rem] text-slate-200 leading-relaxed font-medium animate-in fade-in zoom-in-95">
                          {aiInsight}
                        </div>
                      ) : (
                        <div className="text-center py-8 text-slate-500 font-black uppercase tracking-widest text-[10px]">
                          Select "Generate Analysis" for AI-powered statutory interpretation
                        </div>
                      )}
                   </div>
                )}

                <div className="grid grid-cols-1 gap-8">
                  {filteredArticles.length > 0 ? (
                    filteredArticles.map(article => (
                      <ArticleCard 
                        key={article.id} 
                        article={article} 
                        searchQuery={searchQuery}
                        isBookmarked={bookmarks.includes(article.id)}
                        onToggleBookmark={(id) => setBookmarks(prev => prev.includes(id) ? prev.filter(b => b !== id) : [...prev, id])}
                        userTier={currentUser?.subscriptionTier || SubscriptionTier.FREE}
                        onUpgrade={() => setCurrentPage('pricing')}
                      />
                    ))
                  ) : (
                    <div className="bg-white rounded-[3.5rem] p-20 text-center border-2 border-slate-100">
                      <FilterX className="h-16 w-16 text-slate-200 mx-auto mb-6" />
                      <h3 className="text-2xl font-black text-slate-900 mb-2">No Statutory Matches</h3>
                      <p className="text-slate-400 font-medium">Verify your query or expand the deep search filters.</p>
                    </div>
                  )}
                </div>
              </div>
            )}

            {currentPage === 'admin' && isAdminAuthenticated && (
              <AdminDashboard 
                laws={laws}
                docTypes={docTypes}
                articles={articles}
                users={users}
                pricingPlans={pricingPlans}
                contactInfo={contactInfo}
                taxRates={taxRates}
                currentAdminPasscode={adminPasscode}
                onAddLaw={handleAddLaw}
                onUpdateLaw={handleUpdateLaw}
                onDeleteLaw={handleDeleteLaw}
                onAddDocType={async (dt) => {
                  const { data } = await supabase.from('doc_types').insert([dt]).select();
                  if (data) setDocTypes(prev => [...data, ...prev]);
                }}
                onUpdateDocType={async (id, updates) => {
                  const { error } = await supabase.from('doc_types').update(updates).eq('id', id);
                  if (!error) setDocTypes(prev => prev.map(dt => dt.id === id ? { ...dt, ...updates } : dt));
                }}
                onDeleteDocType={async (id) => {
                  const { error } = await supabase.from('doc_types').delete().eq('id', id);
                  if (!error) setDocTypes(prev => prev.filter(dt => dt.id !== id));
                }}
                onAddArticle={async (art) => {
                  const { data } = await supabase.from('articles').insert([art]).select();
                  if (data) setArticles(prev => [...data, ...prev]);
                }}
                onUpdateArticle={async (id, updates) => {
                  const { error } = await supabase.from('articles').update(updates).eq('id', id);
                  if (!error) setArticles(prev => prev.map(a => a.id === id ? { ...a, ...updates } : a));
                }}
                onDeleteArticle={async (id) => {
                  const { error } = await supabase.from('articles').delete().eq('id', id);
                  if (!error) setArticles(prev => prev.filter(a => a.id !== id));
                }}
                onAddUser={(u) => handleSignup(null, u)}
                onUpdateUser={handleUpdateUser}
                onUpdateAdminPasscode={(newPass) => {
                   setAdminPasscode(newPass);
                   handleUpdateConfig('admin_passcode', newPass);
                }}
                onUpdateTaxRates={(rates) => {
                   setTaxRates(rates);
                   handleUpdateConfig('tax_rates', rates);
                }}
                onUpdateContactInfo={(info) => {
                   setContactInfo(info);
                   handleUpdateConfig('contact_info', info);
                }}
                onUpdatePricingPlan={handleUpdatePricingPlan}
                onResetDB={handleResetDB}
                onGoHome={() => setView('landing')}
                onExitToSearch={() => setCurrentPage('search')}
              />
            )}

            {currentPage === 'tax' && (
              <TaxCalculator 
                taxRates={taxRates} 
                onBack={() => setCurrentPage('search')} 
              />
            )}
            {currentPage === 'compliance' && (
              <Compliance onBack={() => setCurrentPage('search')} />
            )}
            {currentPage === 'pricing' && (
              <Pricing 
                plans={pricingPlans} 
                onSelectPlan={handleSelectPlan}
                currentTier={currentUser?.subscriptionTier}
              />
            )}
            {currentPage === 'profile' && currentUser && (
              <Profile 
                user={currentUser}
                onLogout={() => { setCurrentUser(null); setView('landing'); }}
                onBack={() => setCurrentPage('search')}
                onGoHome={() => setView('landing')}
                onUpdateProfile={handleUpdateUser}
              />
            )}
          </div>
        </>
      )}
    </div>
  );
};

export default App;
