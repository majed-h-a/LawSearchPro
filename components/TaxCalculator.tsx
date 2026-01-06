import React, { useState, useEffect, useMemo } from 'react';
import { Calculator, Info, DollarSign, ArrowLeft, Home, Wallet, Building, FileText, ShieldCheck, ChevronRight, Building2, Layers, Table, Percent, ListFilter, TrendingUp, Users, Heart, Briefcase, Plus, Minus, FileSpreadsheet, ShieldAlert, Activity, Coffee, LifeBuoy } from 'lucide-react';
import { TaxRates, TaxBracketConfig } from '../types';

interface TaxCalculatorProps {
  onBack?: () => void;
  taxRates: TaxRates;
}

type TaxToolType = 'salary' | 'property' | 'contracts' | 'nssf' | 'corporate' | 'soleprop' | null;
type CorporateEntityType = 'partnership' | 'holding' | 'offshore';

interface CalculatedBracket {
  amount: number;
  rate: number;
  tax: number;
  range: string;
}

const TaxCalculator: React.FC<TaxCalculatorProps> = ({ onBack, taxRates }) => {
  const [selectedTool, setSelectedTool] = useState<TaxToolType>(null);
  
  // Salary State
  const [grossSalary, setGrossSalary] = useState<number>(50000);
  const [personalAllowance, setPersonalAllowance] = useState<number>(taxRates.salaryPersonalAllowance);
  const [hasWife, setHasWife] = useState<boolean>(false);
  const [childCount, setChildCount] = useState<number>(0);

  // Property State
  const [propertyValue, setPropertyValue] = useState<number>(250000);
  const [maintenanceRate, setMaintenanceRate] = useState<number>(taxRates.propertyMaintenanceRate);

  // Contracts State
  const [contractValue, setContractValue] = useState<number>(100000);

  // NSSF State
  const [monthlyIncome, setMonthlyIncome] = useState<number>(4000);
  const [nssfHasWife, setNssfHasWife] = useState<boolean>(false);
  const [nssfChildCount, setNssfChildCount] = useState<number>(0);

  // Corporate State
  const [grossRevenue, setGrossRevenue] = useState<number>(500000);
  const [corporateEntity, setCorporateEntity] = useState<CorporateEntityType>('partnership');

  // Sole Prop State
  const [spRevenue, setSpRevenue] = useState<number>(75000);
  const [spHasWife, setSpHasWife] = useState<boolean>(false);
  const [spChildCount, setSpChildCount] = useState<number>(0);

  useEffect(() => {
    setPersonalAllowance(taxRates.salaryPersonalAllowance);
    setMaintenanceRate(taxRates.propertyMaintenanceRate);
  }, [taxRates]);

  const calculateProgressiveTax = (taxable: number, brackets: TaxBracketConfig[]) => {
    let tax = 0;
    const details: CalculatedBracket[] = [];
    if (!brackets) return { total: 0, details: [] };
    
    for (const bracket of brackets) {
      if (taxable > bracket.from) {
        const upperLimit = bracket.to === null ? taxable : Math.min(taxable, bracket.to);
        const taxableInBracket = upperLimit - bracket.from;
        if (taxableInBracket > 0) {
          const bracketTax = taxableInBracket * (bracket.rate / 100);
          tax += bracketTax;
          details.push({
            amount: taxableInBracket,
            rate: bracket.rate,
            tax: bracketTax,
            range: bracket.to === null ? `${bracket.from.toLocaleString()}+` : `${bracket.from.toLocaleString()} - ${bracket.to.toLocaleString()}`
          });
        }
      }
    }
    return { total: tax, details };
  };

  const renderTaxTable = (details: CalculatedBracket[]) => (
    <div className="mt-8 overflow-hidden rounded-[2.5rem] border border-slate-100 bg-white shadow-sm">
      <div className="bg-slate-50 px-8 py-4 border-b border-slate-100 flex items-center justify-between">
        <h4 className="text-[10px] font-black uppercase tracking-widest text-slate-400 flex items-center gap-2"><Table className="h-3.5 w-3.5" /> Stacked Thresholds</h4>
      </div>
      <table className="w-full text-left text-[11px]">
        <tbody className="divide-y divide-slate-50">
          {details.map((d, i) => (
            <tr key={i} className="hover:bg-slate-50/50">
              <td className="px-8 py-3 font-bold text-slate-600">{d.range}</td>
              <td className="px-8 py-3 text-right font-black text-blue-600">{d.rate}%</td>
              <td className="px-8 py-3 text-right font-black text-slate-900">${d.tax.toLocaleString()}</td>
            </tr>
          </tbody>
      </table>
    </div>
  );

  const renderSelection = () => (
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8 animate-in fade-in slide-in-from-bottom-8 duration-700">
      {[
        { id: 'salary', label: 'Personal Income', icon: Wallet, desc: 'Individual statutory compliance with allowances and dynamic brackets.' },
        { id: 'property', label: 'Real Estate Tax', icon: Building, desc: 'Assess asset obligations with maintenance deductions and progressive brackets.' },
        { id: 'corporate', label: 'Corporate Profit', icon: Building2, desc: 'Advanced entity revenue analysis with specialized tax models for firms.' },
        { id: 'soleprop', label: 'Sole Proprietorship Tax', icon: Briefcase, desc: 'Self-employed practitioners with personal allowances and 6-tier brackets.' },
        { id: 'nssf', label: 'NSSF Contributions', icon: ShieldCheck, desc: 'Social security and national insurance fund obligations for practitioners.' },
        { id: 'contracts', label: 'Contract Duties', icon: FileSpreadsheet, desc: 'Stamp duty and regulatory fees for legal contract authentication.' },
      ].map((tool) => (
        <button key={tool.id} onClick={() => setSelectedTool(tool.id as TaxToolType)} className="group bg-white p-10 rounded-[3.5rem] border border-slate-200 shadow-sm hover:shadow-2xl hover:border-blue-500 transition-all text-left">
          <div className="bg-slate-50 p-5 rounded-3xl w-fit mb-6 group-hover:bg-blue-600 group-hover:text-white transition-colors"><tool.icon className="h-8 w-8 text-blue-600 group-hover:text-white" /></div>
          <h3 className="text-2xl font-black text-slate-900 mb-3 tracking-tight">{tool.label}</h3>
          <p className="text-slate-500 font-medium text-sm leading-relaxed mb-8">{tool.desc}</p>
          <div className="flex items-center gap-2 text-[10px] font-black uppercase tracking-widest text-blue-600">Initialize <ChevronRight className="h-3 w-3" /></div>
        </button>
      ))}
    </div>
  );

  const renderTool = () => {
    if (selectedTool === 'salary') {
      const totalDeductions = personalAllowance + (hasWife ? taxRates.salaryWifeAllowance : 0) + (childCount * taxRates.salaryChildAllowance);
      const taxableIncome = Math.max(0, grossSalary - totalDeductions);
      const { total: tax, details } = calculateProgressiveTax(taxableIncome, taxRates.salaryBrackets);
      
      return (
        <div className="bg-white rounded-[4rem] shadow-2xl overflow-hidden border border-slate-200 animate-in fade-in duration-500">
          <div className="bg-slate-900 p-12 text-white flex justify-between items-center">
            <div className="flex items-center gap-6">
              <div className="p-5 bg-blue-600 rounded-3xl shadow-xl"><Wallet className="h-10 w-10" /></div>
              <div><h2 className="text-4xl font-black tracking-tight">Personal Income Hub</h2></div>
            </div>
          </div>
          <div className="p-12 lg:p-16 grid lg:grid-cols-2 gap-16">
            <div className="space-y-10">
              <div className="space-y-3">
                <label className="text-[10px] font-black uppercase tracking-widest text-slate-400 ml-4">Annual Gross Salary</label>
                <div className="relative">
                  <DollarSign className="absolute left-6 top-1/2 -translate-y-1/2 h-6 w-6 text-slate-300" />
                  <input type="number" value={grossSalary} onChange={e => setGrossSalary(Number(e.target.value))} className="w-full pl-16 pr-8 py-6 bg-slate-50 border-2 border-slate-100 rounded-[2rem] font-black text-3xl outline-none focus:border-blue-600 transition-all" />
                </div>
              </div>
              <div className="grid gap-6">
                <div className="flex items-center justify-between bg-slate-50 p-6 rounded-3xl">
                  <div><p className="text-xs font-black text-slate-900 uppercase">Personal Relief</p></div>
                  <span className="font-black text-blue-600">${personalAllowance.toLocaleString()}</span>
                </div>
                <div className="flex items-center justify-between bg-slate-50 p-6 rounded-3xl">
                  <div className="flex items-center gap-4"><Heart className={`h-5 w-5 ${hasWife ? 'text-blue-600' : 'text-slate-300'}`} /><div><p className="text-xs font-black text-slate-900 uppercase">Wife Allowance</p></div></div>
                  <button onClick={() => setHasWife(!hasWife)} className={`w-14 h-8 rounded-full relative transition-all ${hasWife ? 'bg-blue-600' : 'bg-slate-300'}`}><div className={`absolute top-1 w-6 h-6 bg-white rounded-full transition-all shadow-md ${hasWife ? 'left-7' : 'left-1'}`} /></button>
                </div>
                <div className="flex items-center justify-between bg-slate-50 p-6 rounded-3xl">
                  <div className="flex items-center gap-4"><Users className={`h-5 w-5 ${childCount > 0 ? 'text-blue-600' : 'text-slate-300'}`} /><div><p className="text-xs font-black text-slate-900 uppercase">Child Allowance</p></div></div>
                  <div className="flex items-center gap-4">
                    <button onClick={() => setChildCount(Math.max(0, childCount - 1))} className="p-2 bg-white rounded-xl border border-slate-200 text-slate-400 hover:text-red-500"><Minus className="h-4 w-4" /></button>
                    <span className="font-black w-8 text-center">{childCount}</span>
                    <button onClick={() => setChildCount(childCount + 1)} className="p-2 bg-white rounded-xl border border-slate-200 text-slate-400 hover:text-blue-600"><Plus className="h-4 w-4" /></button>
                  </div>
                </div>
              </div>
            </div>
            <div className="flex flex-col">
              <div className="bg-slate-50 rounded-[3rem] p-12 border text-center mb-10"><span className="text-slate-400 text-[10px] font-black uppercase block mb-4 tracking-[0.2em]">Annual Tax Liability</span><span className="text-7xl font-black text-blue-600 tracking-tighter">${tax.toLocaleString()}</span></div>
              {renderTaxTable(details)}
            </div>
          </div>
        </div>
      );
    }

    if (selectedTool === 'soleprop') {
      const totalDeductions = taxRates.solePropPersonalAllowance + (spHasWife ? taxRates.solePropWifeAllowance : 0) + (spChildCount * taxRates.solePropChildAllowance);
      const taxableRevenue = Math.max(0, spRevenue - totalDeductions);
      const { total: tax, details } = calculateProgressiveTax(taxableRevenue, taxRates.solePropBrackets);

      return (
        <div className="bg-white rounded-[4rem] shadow-2xl overflow-hidden border border-slate-200 animate-in fade-in duration-500">
          <div className="bg-slate-900 p-12 text-white flex justify-between items-center">
            <div className="flex items-center gap-6">
              <div className="p-5 bg-blue-600 rounded-3xl shadow-xl"><Briefcase className="h-10 w-10" /></div>
              <div><h2 className="text-4xl font-black tracking-tight">Sole Proprietorship Tax</h2></div>
            </div>
          </div>
          <div className="p-12 lg:p-16 grid lg:grid-cols-2 gap-16">
            <div className="space-y-10">
              <div className="space-y-3">
                <label className="text-[10px] font-black uppercase tracking-widest text-slate-400 ml-4">Annual Gross Revenue</label>
                <div className="relative">
                  <DollarSign className="absolute left-6 top-1/2 -translate-y-1/2 h-6 w-6 text-slate-300" />
                  <input type="number" value={spRevenue} onChange={e => setSpRevenue(Number(e.target.value))} className="w-full pl-16 pr-8 py-6 bg-slate-50 border-2 border-slate-100 rounded-[2rem] font-black text-3xl outline-none focus:border-blue-600 transition-all" />
                </div>
              </div>
              <div className="grid gap-6">
                <div className="flex items-center justify-between bg-slate-50 p-6 rounded-3xl">
                  <div><p className="text-xs font-black text-slate-900 uppercase">Personal Allowance</p></div>
                  <span className="font-black text-blue-600">${taxRates.solePropPersonalAllowance.toLocaleString()}</span>
                </div>
                <div className="flex items-center justify-between bg-slate-50 p-6 rounded-3xl">
                  <div className="flex items-center gap-4"><Heart className={`h-5 w-5 ${spHasWife ? 'text-blue-600' : 'text-slate-300'}`} /><div><p className="text-xs font-black text-slate-900 uppercase">Wife Allowance</p></div></div>
                  <button onClick={() => setSpHasWife(!spHasWife)} className={`w-14 h-8 rounded-full relative transition-all ${spHasWife ? 'bg-blue-600' : 'bg-slate-300'}`}><div className={`absolute top-1 w-6 h-6 bg-white rounded-full transition-all shadow-md ${spHasWife ? 'left-7' : 'left-1'}`} /></button>
                </div>
                <div className="flex items-center justify-between bg-slate-50 p-6 rounded-3xl">
                  <div className="flex items-center gap-4"><Users className={`h-5 w-5 ${spChildCount > 0 ? 'text-blue-600' : 'text-slate-300'}`} /><div><p className="text-xs font-black text-slate-900 uppercase">Child Allowance</p></div></div>
                  <div className="flex items-center gap-4">
                    <button onClick={() => setSpChildCount(Math.max(0, spChildCount - 1))} className="p-2 bg-white rounded-xl border border-slate-200 text-slate-400 hover:text-red-500"><Minus className="h-4 w-4" /></button>
                    <span className="font-black w-8 text-center">{spChildCount}</span>
                    <button onClick={() => setSpChildCount(spChildCount + 1)} className="p-2 bg-white rounded-xl border border-slate-200 text-slate-400 hover:text-blue-600"><Plus className="h-4 w-4" /></button>
                  </div>
                </div>
              </div>
            </div>
            <div className="flex flex-col">
              <div className="bg-slate-50 rounded-[3rem] p-12 border text-center mb-10"><span className="text-slate-400 text-[10px] font-black uppercase block mb-4 tracking-[0.2em]">Estimated Tax Liability</span><span className="text-7xl font-black text-blue-600 tracking-tighter">${tax.toLocaleString()}</span></div>
              {renderTaxTable(details)}
            </div>
          </div>
        </div>
      );
    }

    if (selectedTool === 'property') {
      const maintenanceAmt = propertyValue * (maintenanceRate / 100);
      const additionalDeductionAmt = propertyValue * (taxRates.propertyMunicipalRate / 100);
      const taxableVal = Math.max(0, propertyValue - maintenanceAmt - taxRates.propertyPersonalAllowance - additionalDeductionAmt);
      const { total: propertyTax, details } = calculateProgressiveTax(taxableVal, taxRates.propertyBrackets);
      
      return (
        <div className="bg-white rounded-[4rem] shadow-2xl overflow-hidden border border-slate-200 animate-in fade-in duration-500">
          <div className="bg-slate-900 p-12 text-white flex justify-between items-center">
            <div className="flex items-center gap-6">
              <div className="p-5 bg-blue-600 rounded-3xl shadow-xl"><Building className="h-10 w-10" /></div>
              <div><h2 className="text-4xl font-black tracking-tight">Real Estate Portal</h2></div>
            </div>
          </div>
          <div className="p-12 lg:p-16 grid lg:grid-cols-2 gap-16">
            <div className="space-y-10">
              <div className="space-y-3">
                <label className="text-[10px] font-black uppercase tracking-widest text-slate-400 ml-4">Property Valuation</label>
                <div className="relative"><DollarSign className="absolute left-6 top-1/2 -translate-y-1/2 h-6 w-6 text-slate-300" /><input type="number" value={propertyValue} onChange={e => setPropertyValue(Number(e.target.value))} className="w-full pl-16 pr-8 py-6 bg-slate-50 border-2 border-slate-100 rounded-[2rem] font-black text-3xl outline-none focus:border-blue-600" /></div>
              </div>
              <div className="grid gap-6">
                <div className="bg-slate-50 p-6 rounded-3xl flex justify-between"><div><p className="text-xs font-black text-slate-900 uppercase">Personal Allowance</p></div><span className="font-black text-blue-600">-${taxRates.propertyPersonalAllowance.toLocaleString()}</span></div>
                <div className="bg-slate-50 p-6 rounded-3xl flex justify-between"><div><p className="text-xs font-black text-slate-900 uppercase">Maintenance Deduction</p></div><span className="font-black text-red-500">-${maintenanceAmt.toLocaleString()}</span></div>
                <div className="bg-slate-50 p-6 rounded-3xl flex justify-between"><div><p className="text-xs font-black text-slate-900 uppercase">Additional Deduction</p></div><span className="font-black text-red-500">-${additionalDeductionAmt.toLocaleString()}</span></div>
              </div>
            </div>
            <div className="flex flex-col"><div className="bg-slate-50 rounded-[3rem] p-12 border text-center mb-8"><span className="text-slate-400 text-[10px] font-black uppercase block mb-4">Total Obligation</span><span className="text-7xl font-black text-blue-600 tracking-tighter">${propertyTax.toLocaleString()}</span></div>{renderTaxTable(details)}</div>
          </div>
        </div>
      );
    }

    if (selectedTool === 'contracts') {
      const stampDuty = contractValue * (taxRates.contractRate / 100);
      return (
        <div className="bg-white rounded-[4rem] shadow-2xl overflow-hidden border border-slate-200 animate-in fade-in duration-500">
          <div className="bg-slate-900 p-12 text-white flex justify-between items-center"><div className="flex items-center gap-6"><div className="p-5 bg-blue-600 rounded-3xl shadow-xl"><FileSpreadsheet className="h-10 w-10" /></div><div><h2 className="text-4xl font-black tracking-tight">Contract Duties</h2></div></div></div>
          <div className="p-12 lg:p-16 space-y-12"><div className="max-w-xl mx-auto space-y-8"><div className="space-y-3"><label className="text-[10px] font-black uppercase tracking-widest text-slate-400 ml-4">Contract Value</label><div className="relative"><DollarSign className="absolute left-6 top-1/2 -translate-y-1/2 h-6 w-6 text-slate-300" /><input type="number" value={contractValue} onChange={e => setContractValue(Number(e.target.value))} className="w-full pl-16 pr-8 py-6 bg-slate-50 border-2 border-slate-100 rounded-[2rem] font-black text-3xl outline-none focus:border-blue-600" /></div></div><div className="bg-blue-50 p-10 rounded-[3rem] text-center border-2 border-blue-100"><span className="text-blue-400 text-[10px] font-black uppercase block mb-4">Estimated Duty</span><span className="text-6xl font-black text-blue-600">${stampDuty.toLocaleString()}</span></div></div></div>
        </div>
      );
    }

    if (selectedTool === 'nssf') {
      const incomeSM = Math.min(monthlyIncome, taxRates.nssfMaxSicknessMaternity);
      const incomeFamily = Math.min(monthlyIncome, taxRates.nssfMaxFamilyAllowance);
      
      const sickMatContrib = incomeSM * (taxRates.nssfSicknessMaternityRate / 100);
      const retirementContrib = monthlyIncome * (taxRates.nssfRetirementRate / 100);
      const familyContrib = incomeFamily * (taxRates.nssfFamilyAllowanceRate / 100);
      
      const totalAllowances = (nssfHasWife ? taxRates.nssfWifeAllowance : 0) + (nssfChildCount * taxRates.nssfChildAllowance);
      const totalNssf = sickMatContrib + retirementContrib + familyContrib;

      return (
        <div className="bg-white rounded-[4rem] shadow-2xl overflow-hidden border border-slate-100 animate-in fade-in duration-500">
          <div className="bg-slate-900 p-12 text-white flex justify-between items-center">
            <div className="flex items-center gap-6">
              <div className="p-5 bg-blue-600 rounded-3xl shadow-xl shadow-blue-600/30"><ShieldCheck className="h-10 w-10" /></div>
              <div>
                <h2 className="text-4xl font-black tracking-tight">NSSF Intelligence</h2>
                <p className="text-slate-400 text-[10px] font-black uppercase tracking-[0.2em] mt-1">Multi-dimensional Statutory Breakdown</p>
              </div>
            </div>
            <div className="text-right">
               <p className="text-[10px] font-black uppercase text-slate-500 mb-1">Combined Contribution</p>
               <p className="text-4xl font-black text-blue-400">${totalNssf.toLocaleString()}</p>
            </div>
          </div>
          <div className="p-12 lg:p-16 grid lg:grid-cols-2 gap-16">
            <div className="space-y-12">
              <div className="space-y-3">
                <label className="text-[10px] font-black uppercase tracking-widest text-slate-400 ml-4">Monthly Statutory Income</label>
                <div className="relative"><DollarSign className="absolute left-6 top-1/2 -translate-y-1/2 h-6 w-6 text-slate-300" /><input type="number" value={monthlyIncome} onChange={e => setMonthlyIncome(Number(e.target.value))} className="w-full pl-16 pr-8 py-6 bg-slate-50 border-2 border-slate-100 rounded-[2rem] font-black text-3xl outline-none focus:border-blue-600" /></div>
              </div>
              
              <div className="grid gap-6">
                 <h4 className="text-[10px] font-black uppercase tracking-widest text-slate-400 border-b pb-4">Social Benefit Parameters</h4>
                 <div className="flex items-center justify-between bg-slate-50 p-6 rounded-3xl">
                    <div className="flex items-center gap-4"><Heart className={`h-5 w-5 ${nssfHasWife ? 'text-blue-600' : 'text-slate-300'}`} /><div><p className="text-xs font-black text-slate-900 uppercase">Wife Status</p></div></div>
                    <button onClick={() => setNssfHasWife(!nssfHasWife)} className={`w-14 h-8 rounded-full relative transition-all ${nssfHasWife ? 'bg-blue-600' : 'bg-slate-300'}`}><div className={`absolute top-1 w-6 h-6 bg-white rounded-full transition-all shadow-md ${nssfHasWife ? 'left-7' : 'left-1'}`} /></button>
                 </div>
                 <div className="flex items-center justify-between bg-slate-50 p-6 rounded-3xl">
                    <div className="flex items-center gap-4"><Users className={`h-5 w-5 ${nssfChildCount > 0 ? 'text-blue-600' : 'text-slate-300'}`} /><div><p className="text-xs font-black text-slate-900 uppercase">Child Dependents</p></div></div>
                    <div className="flex items-center gap-4">
                      <button onClick={() => setNssfChildCount(Math.max(0, nssfChildCount - 1))} className="p-2 bg-white rounded-xl border border-slate-200 text-slate-400 hover:text-red-500"><Minus className="h-4 w-4" /></button>
                      <span className="font-black w-8 text-center">{nssfChildCount}</span>
                      <button onClick={() => setNssfChildCount(nssfChildCount + 1)} className="p-2 bg-white rounded-xl border border-slate-200 text-slate-400 hover:text-blue-600"><Plus className="h-4 w-4" /></button>
                    </div>
                 </div>
              </div>
            </div>
            
            <div className="space-y-8">
               <h4 className="text-[10px] font-black uppercase tracking-widest text-slate-400">Contribution Matrix</h4>
               <div className="grid gap-4">
                  {[
                    { label: 'Sickness & Maternity', rate: taxRates.nssfSicknessMaternityRate, value: sickMatContrib, max: taxRates.nssfMaxSicknessMaternity, icon: Activity },
                    { label: 'Retirement Protocol', rate: taxRates.nssfRetirementRate, value: retirementContrib, max: null, icon: LifeBuoy },
                    { label: 'Family Allowance Fund', rate: taxRates.nssfFamilyAllowanceRate, value: familyContrib, max: taxRates.nssfMaxFamilyAllowance, icon: Coffee },
                  ].map((row, i) => (
                    <div key={i} className="bg-white p-6 rounded-[2rem] border border-slate-100 shadow-sm flex items-center justify-between group hover:border-blue-200 transition-all">
                       <div className="flex items-center gap-4">
                          <div className="p-3 bg-slate-50 rounded-xl group-hover:bg-blue-50 transition-colors"><row.icon className="h-5 w-5 text-slate-400 group-hover:text-blue-600" /></div>
                          <div>
                            <p className="text-xs font-black text-slate-900 uppercase">{row.label}</p>
                            <p className="text-[10px] text-slate-400 font-bold">{row.rate}% {row.max ? `(Ceiling: $${row.max.toLocaleString()})` : '(No Ceiling)'}</p>
                          </div>
                       </div>
                       <p className="text-xl font-black text-slate-900">${row.value.toLocaleString()}</p>
                    </div>
                  ))}
               </div>
               
               {totalAllowances > 0 && (
                 <div className="bg-green-50 p-6 rounded-[2rem] border border-green-100 flex items-center justify-between">
                    <div className="flex items-center gap-4">
                       <div className="p-3 bg-white rounded-xl"><Heart className="h-5 w-5 text-green-600" /></div>
                       <div>
                         <p className="text-xs font-black text-green-900 uppercase">Estimated Social Benefits</p>
                         <p className="text-[10px] text-green-600 font-bold">Wife & Child Supplementary Credits</p>
                       </div>
                    </div>
                    <p className="text-xl font-black text-green-700">+${totalAllowances.toLocaleString()}</p>
                 </div>
               )}
            </div>
          </div>
        </div>
      );
    }

    if (selectedTool === 'corporate') {
      let taxable = Math.max(0, grossRevenue);
      let brackets = [{ from: 0, to: null, rate: 20 }];
      if (corporateEntity === 'partnership') { 
        taxable = Math.max(0, grossRevenue); 
        brackets = [{ from: 0, to: null, rate: taxRates.corporateRatePartnership }]; 
      }
      const { total: tax, details } = calculateProgressiveTax(taxable, brackets);
      return (
        <div className="bg-white rounded-[4rem] shadow-2xl overflow-hidden border border-slate-200 animate-in fade-in duration-500">
          <div className="bg-slate-900 p-12 text-white flex justify-between items-center"><div className="flex items-center gap-6"><div className="p-5 bg-blue-600 rounded-3xl shadow-xl"><Building2 className="h-10 w-10" /></div><div><h2 className="text-4xl font-black tracking-tight">Enterprise Margin</h2></div></div></div>
          <div className="p-12 lg:p-16 grid lg:grid-cols-2 gap-16"><div className="space-y-10"><h4 className="text-[10px] font-black uppercase tracking-widest text-slate-400">Entity & Revenue</h4><div className="grid grid-cols-3 gap-3">{[{ id: 'holding', label: 'Holding Co' }, { id: 'offshore', label: 'Offshore' }, { id: 'partnership', label: 'Partnership' }].map(ent => (<button key={ent.id} onClick={() => setCorporateEntity(ent.id as CorporateEntityType)} className={`py-4 px-6 rounded-2xl text-[10px] font-black uppercase tracking-widest border-2 transition-all ${corporateEntity === ent.id ? 'bg-blue-600 border-blue-600 text-white shadow-lg' : 'bg-slate-50 border-slate-100 text-slate-400 hover:text-blue-600'}`}>{ent.label}</button>))}</div><input type="number" value={grossRevenue} onChange={e => setGrossRevenue(Number(e.target.value))} className="w-full px-8 py-6 bg-slate-50 border-2 border-slate-100 rounded-[2rem] font-black text-2xl outline-none focus:border-blue-600" /></div><div className="flex flex-col"><div className="bg-slate-50 rounded-[3rem] p-12 border text-center mb-8"><span className="text-slate-400 text-[10px] font-black uppercase block mb-4">Estimated Liability</span><span className="text-7xl font-black text-blue-600 tracking-tighter">${tax.toLocaleString()}</span></div>{renderTaxTable(details)}</div></div>
        </div>
      );
    }
    return <div className="p-20 text-center bg-white rounded-[4rem]">Awaiting fiscal module...</div>;
  };

  return (
    <div className="max-w-7xl mx-auto py-12 px-4">
      <div className="mb-12 flex items-center justify-between">
        <button onClick={onBack} className="flex items-center text-slate-500 hover:text-blue-600 font-black uppercase text-[10px] transition-colors"><Home className="h-4 w-4 mr-2" /> Global Hub</button>
        {selectedTool && <button onClick={() => setSelectedTool(null)} className="flex items-center text-slate-500 hover:text-blue-600 font-black uppercase text-[10px] border-l pl-4 ml-4"><ArrowLeft className="h-4 w-4 mr-2" /> Tool Selection</button>}
      </div>
      {selectedTool ? renderTool() : renderSelection()}
    </div>
  );
};

export default TaxCalculator;