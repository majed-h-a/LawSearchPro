
import React from 'react';
import { ShieldCheck, Lock, Scale, FileText, Globe, AlertCircle, ArrowLeft, Home } from 'lucide-react';

interface ComplianceProps {
  onBack: () => void;
}

const Compliance: React.FC<ComplianceProps> = ({ onBack }) => {
  return (
    <div className="max-w-4xl mx-auto py-16 px-4 animate-in fade-in slide-in-from-bottom-4 duration-500">
      {/* Navigation Header */}
      <div className="mb-12 flex items-center justify-between">
        <button 
          onClick={onBack}
          className="flex items-center text-slate-500 hover:text-blue-600 font-black uppercase tracking-widest text-[10px] transition-colors group"
        >
          <ArrowLeft className="h-4 w-4 mr-2 group-hover:-translate-x-1 transition-transform" />
          Back to Global Hub
        </button>
        
        <div className="hidden md:flex items-center gap-2 text-blue-600 font-black uppercase text-[10px] tracking-widest">
          <ShieldCheck className="h-4 w-4" /> Compliance Verified
        </div>
      </div>

      <div className="text-center mb-16">
        <div className="bg-blue-600 p-4 rounded-3xl inline-block mb-6 shadow-xl shadow-blue-600/20">
          <ShieldCheck className="h-10 w-10 text-white" />
        </div>
        <h1 className="text-5xl font-black text-slate-900 mb-4 tracking-tight leading-none">Regulatory Compliance</h1>
        <p className="text-slate-500 text-sm uppercase tracking-[0.3em] font-black">Standard Operating Procedures & Legal Ethics</p>
      </div>

      <div className="grid gap-8">
        {[
          {
            title: "Data Integrity & Encryption",
            icon: Lock,
            content: "All legal research data and client registries are encrypted at rest using AES-256 standards. Our local synchronization module ensures that sensitive firm data remains on your professional hardware unless explicitly backed up to our secure cloud gateway."
          },
          {
            title: "Professional Privilege",
            icon: Scale,
            content: "LawSearchPro is designed to uphold attorney-client privilege. We do not index or store individual query parameters in a manner that associates them with specific case files, ensuring your research strategy remains confidential."
          },
          {
            title: "GDPR & Privacy Compliance",
            icon: Globe,
            content: "We strictly adhere to global data protection regulations. Users have full autonomy over their data, including the right to immediate local export and complete account erasure via the Administrator Dashboard."
          }
        ].map((section, i) => (
          <div key={i} className="bg-white p-10 rounded-[2.5rem] border border-slate-200 shadow-sm hover:shadow-xl transition-all">
            <div className="flex items-start">
              <div className="bg-slate-50 p-4 rounded-2xl mr-6">
                <section.icon className="h-6 w-6 text-blue-600" />
              </div>
              <div>
                <h3 className="text-xl font-black text-slate-900 mb-3 tracking-tight">{section.title}</h3>
                <p className="text-slate-600 leading-relaxed font-medium">{section.content}</p>
              </div>
            </div>
          </div>
        ))}

        <div className="mt-12 p-10 bg-slate-900 rounded-[3rem] text-white flex flex-col md:flex-row items-center justify-between gap-6">
          <div className="flex items-center">
            <div className="bg-blue-600/20 p-4 rounded-2xl mr-6">
              <AlertCircle className="h-8 w-8 text-blue-400" />
            </div>
            <div>
              <h4 className="font-black text-lg mb-1">Compliance Verification</h4>
              <p className="text-slate-400 text-xs font-bold uppercase tracking-widest">Last audited by Security Protocol v4.2 on Oct 2024</p>
            </div>
          </div>
          <button className="bg-blue-600 px-8 py-4 rounded-2xl text-[10px] font-black uppercase tracking-widest hover:bg-blue-500 transition-all shadow-xl shadow-blue-600/20">
            Download Audit Report
          </button>
        </div>
      </div>
    </div>
  );
};

export default Compliance;
