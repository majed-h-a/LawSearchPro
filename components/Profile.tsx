import React, { useState, useEffect } from 'react';
import { User, Building2, Mail, Phone, MapPin, Hash, Shield, Clock, ArrowLeft, LogOut, CreditCard, Home, Edit3, Save, X, CheckCircle2, Lock, Smartphone, Eye, EyeOff, AlignLeft, Briefcase } from 'lucide-react';
import { UserProfile } from '../types';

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

interface ProfileProps {
  user: UserProfile;
  onLogout: () => void;
  onBack: () => void;
  onGoHome: () => void;
  onUpdateProfile: (id: string, updates: Partial<UserProfile>) => void;
}

const Profile: React.FC<ProfileProps> = ({ user, onLogout, onBack, onGoHome, onUpdateProfile }) => {
  const [isEditing, setIsEditing] = useState(false);
  const [showSuccess, setShowSuccess] = useState(false);
  const [showPasscodeView, setShowPasscodeView] = useState(false);
  const [showPasscodeEdit, setShowPasscodeEdit] = useState(false);
  
  const [formData, setFormData] = useState({
    firstName: user.firstName,
    middleName: user.middleName || '',
    lastName: user.lastName,
    entityName: user.entityName,
    industry: user.industry || 'Legal Services',
    taxNumber: user.taxNumber,
    email: user.email,
    mobileNumber: user.mobileNumber,
    landline: user.landline || '',
    address: user.address,
    passcode: user.passcode,
    statement: user.statement || '',
  });

  useEffect(() => {
    setFormData({
      firstName: user.firstName,
      middleName: user.middleName || '',
      lastName: user.lastName,
      entityName: user.entityName,
      industry: user.industry || 'Legal Services',
      taxNumber: user.taxNumber,
      email: user.email,
      mobileNumber: user.mobileNumber,
      landline: user.landline || '',
      address: user.address,
      passcode: user.passcode,
      statement: user.statement || '',
    });
  }, [user]);

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    onUpdateProfile(user.id, formData);
    setIsEditing(false);
    setShowSuccess(true);
    setTimeout(() => setShowSuccess(false), 3000);
  };

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
  };

  return (
    <div className="max-w-5xl mx-auto py-12 px-4 animate-in fade-in slide-in-from-bottom-4 duration-500">
      <div className="mb-8 flex items-center justify-between">
        <div className="flex items-center gap-6">
          <button onClick={onBack} className="flex items-center text-slate-500 hover:text-blue-600 font-black uppercase tracking-widest text-[10px] transition-colors group"><ArrowLeft className="h-4 w-4 mr-2 group-hover:-translate-x-1" /> Back to Research</button>
          <button onClick={onGoHome} className="flex items-center text-slate-500 hover:text-blue-600 font-black uppercase tracking-widest text-[10px] transition-colors"><Home className="h-4 w-4 mr-2" /> Global Hub</button>
        </div>
        <button onClick={onLogout} className="flex items-center text-red-500 hover:text-red-700 font-black uppercase tracking-widest text-[10px] transition-colors"><LogOut className="h-4 w-4 mr-2" /> Terminate Session</button>
      </div>

      <div className="bg-white rounded-[4rem] shadow-2xl overflow-hidden border border-slate-100">
        <div className="bg-slate-900 p-12 text-white relative">
          <div className="relative z-10 flex flex-col md:flex-row md:items-center justify-between gap-8">
            <div className="flex flex-col md:flex-row md:items-center gap-8">
              <div className="bg-blue-600 p-6 rounded-[2.5rem] shadow-2xl shadow-blue-600/40"><Shield className="h-12 w-12 text-white" /></div>
              <div>
                <div className="flex items-center gap-3 mb-2">
                  <h1 className="text-4xl font-black tracking-tight">{isEditing ? 'Account Update' : 'Account Management'}</h1>
                  <span className="px-4 py-1 bg-blue-500/20 text-blue-400 rounded-full text-[10px] font-black uppercase tracking-widest border border-blue-500/30">{user.subscriptionTier}</span>
                </div>
                <p className="text-slate-400 font-bold uppercase tracking-[0.2em] text-xs">Certified Practitioner: {user.entityName}</p>
              </div>
            </div>
            {!isEditing && <button onClick={() => setIsEditing(true)} className="bg-white/10 hover:bg-white/20 border border-white/10 px-6 py-3 rounded-2xl text-[10px] font-black uppercase tracking-widest transition-all flex items-center gap-2"><Edit3 className="h-4 w-4" /> Modify Registry</button>}
          </div>
        </div>

        <form onSubmit={handleSave} className="p-12 md:p-16 grid md:grid-cols-3 gap-12">
          <div className="md:col-span-2 space-y-12">
            <div>
              <h3 className="text-sm font-black uppercase tracking-widest text-slate-400 mb-8 border-b pb-4">Representative Identity</h3>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                {isEditing ? (
                  <>
                    <input type="text" name="firstName" value={formData.firstName} onChange={handleChange} placeholder="First Name" className="px-5 py-4 bg-slate-50 border-2 rounded-2xl font-bold" />
                    <input type="text" name="lastName" value={formData.lastName} onChange={handleChange} placeholder="Last Name" className="px-5 py-4 bg-slate-50 border-2 rounded-2xl font-bold" />
                  </>
                ) : (
                  <>
                    <div><p className="text-[10px] font-black uppercase text-slate-400">Full Practitioner Name</p><p className="font-bold text-slate-900">{user.firstName} {user.middleName} {user.lastName}</p></div>
                    <div><p className="text-[10px] font-black uppercase text-slate-400">Firm Entity</p><p className="font-bold text-slate-900">{user.entityName}</p></div>
                  </>
                )}
              </div>
            </div>
          </div>
          <div className="space-y-6">
            {isEditing && <button type="submit" className="w-full bg-blue-600 text-white py-4 rounded-2xl font-black uppercase tracking-widest shadow-xl flex items-center justify-center gap-2"><Save className="h-4 w-4" /> Save Registry Changes</button>}
          </div>
        </form>
      </div>
    </div>
  );
};

export default Profile;