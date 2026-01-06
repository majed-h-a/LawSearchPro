
import React from 'react';
import { Check, Sparkles, Shield, Zap, Info, Building, Star, Crown } from 'lucide-react';
import { PricingPlan, SubscriptionTier } from '../types';

interface PricingProps {
  plans: PricingPlan[];
  onSelectPlan?: (tier: SubscriptionTier) => void;
  currentTier?: SubscriptionTier | null;
}

const Pricing: React.FC<PricingProps> = ({ plans, onSelectPlan, currentTier }) => {
  const getTierFromPlanName = (name: string): SubscriptionTier => {
    if (name.toUpperCase().includes('PRO')) return SubscriptionTier.PRO;
    if (name.toUpperCase().includes('ENTERPRISE')) return SubscriptionTier.ENTERPRISE;
    return SubscriptionTier.FREE;
  };

  return (
    <div className="max-w-7xl mx-auto py-20 px-4 animate-in fade-in slide-in-from-bottom-6 duration-700">
      <div className="text-center mb-20">
        <div className="bg-blue-600 p-4 rounded-3xl inline-block mb-6 shadow-xl shadow-blue-600/20">
          <Crown className="h-8 w-8 text-white" />
        </div>
        <h2 className="text-6xl font-black text-slate-900 mb-6 tracking-tight">Professional Subscription Scheme</h2>
        <p className="text-slate-500 text-lg font-medium max-w-2xl mx-auto leading-relaxed">
          LawSearchPro scaling protocols for practitioners. Upgrade your intelligence relay to unlock AI Analysis and Deep Registry Exports.
        </p>
      </div>

      <div className="grid md:grid-cols-3 gap-10 items-stretch">
        {plans.map((plan) => {
          const tier = getTierFromPlanName(plan.name);
          const isCurrent = currentTier === tier;
          const isPro = tier === SubscriptionTier.PRO;
          const isEnterprise = tier === SubscriptionTier.ENTERPRISE;
          const isStandard = tier === SubscriptionTier.FREE;

          const displayName = isStandard ? 'Standard access' : plan.name;

          return (
            <div 
              key={plan.id} 
              className={`relative bg-white rounded-[4rem] p-12 border-2 transition-all flex flex-col ${
                plan.isPopular ? 'border-blue-600 shadow-2xl scale-105 z-10' : 'border-slate-100'
              }`}
            >
              {plan.isPopular && (
                <div className="absolute -top-6 left-1/2 -translate-x-1/2 bg-blue-600 text-white px-8 py-2.5 rounded-full text-[10px] font-black uppercase tracking-widest shadow-xl flex items-center gap-2">
                  <Star className="h-3 w-3 fill-current" /> Recommended Tier
                </div>
              )}
              
              <div className="mb-10 text-center">
                <div className={`w-16 h-16 rounded-3xl mx-auto mb-6 flex items-center justify-center ${
                  isPro ? 'bg-blue-100 text-blue-600' : isEnterprise ? 'bg-slate-900 text-white' : 'bg-slate-100 text-slate-400'
                }`}>
                  {isPro ? <Zap className="h-8 w-8" /> : isEnterprise ? <Building className="h-8 w-8" /> : <Shield className="h-8 w-8" />}
                </div>
                <h3 className="text-3xl font-black text-slate-900 mb-2">{displayName}</h3>
                <div className="flex items-baseline justify-center">
                  <span className="text-5xl font-black text-slate-900">{plan.price}</span>
                  {plan.price !== 'Custom' && <span className="ml-2 text-slate-400 font-bold uppercase text-[10px] tracking-widest">/mo</span>}
                </div>
              </div>

              <div className="space-y-5 mb-12 flex-1">
                <p className="text-[10px] font-black uppercase tracking-widest text-slate-400 border-b pb-4 mb-6">Service Level Agreement</p>
                {(plan.features?.length > 0 ? plan.features : ['Standard search']).map((feature, i) => (
                  <div key={i} className="flex items-start text-sm font-bold text-slate-600">
                    <div className={`p-1.5 rounded-full mr-4 shrink-0 ${plan.isPopular ? 'bg-blue-100 text-blue-600' : 'bg-slate-100 text-slate-400'}`}>
                      <Check className="h-3 w-3" />
                    </div>
                    {feature}
                  </div>
                ))}
              </div>

              <button 
                onClick={() => !isCurrent && onSelectPlan?.(tier)}
                disabled={isCurrent}
                className={`w-full py-6 rounded-3xl font-black text-xs uppercase tracking-widest transition-all shadow-xl ${
                  isCurrent 
                  ? 'bg-slate-100 text-slate-400 cursor-default' 
                  : plan.isPopular 
                    ? 'bg-blue-600 text-white hover:bg-blue-700 shadow-blue-600/30' 
                    : 'bg-slate-900 text-white hover:bg-slate-800 shadow-slate-900/30'
                }`}
              >
                {isCurrent ? 'Current Registry Tier' : `Select ${displayName} Node`}
              </button>
            </div>
          );
        })}
      </div>
    </div>
  );
};

export default Pricing;
