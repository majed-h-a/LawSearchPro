
export enum SubscriptionTier {
  FREE = 'FREE',
  PRO = 'PRO',
  ENTERPRISE = 'ENTERPRISE'
}

export interface TaxBracketConfig {
  from: number;
  to: number | null; // null represents Infinity
  rate: number;
}

export interface TaxRates {
  // Salary Params
  salaryPersonalAllowance: number;
  salaryWifeAllowance: number;
  salaryChildAllowance: number;
  salaryBrackets: TaxBracketConfig[];
  // Property Params
  propertyPersonalAllowance: number;
  propertyRate: number;
  propertyMaintenanceRate: number;
  propertyMunicipalRate: number;
  propertyBrackets: TaxBracketConfig[];
  // Contract Params
  contractRate: number;
  // NSSF Params
  nssfRate: number;
  nssfSicknessMaternityRate: number;
  nssfRetirementRate: number;
  nssfFamilyAllowanceRate: number;
  nssfWifeAllowance: number;
  nssfChildAllowance: number;
  nssfMaxSicknessMaternity: number;
  nssfMaxFamilyAllowance: number;
  // Corporate Params
  corporateRatePartnership: number; 
  corporateRateHolding: number;
  corporateRateOffshore: number;
  
  // Sole Proprietorship Specifics
  solePropPersonalAllowance: number;
  solePropWifeAllowance: number;
  solePropChildAllowance: number;
  solePropBrackets: TaxBracketConfig[];
}

export interface Law {
  id: string;
  name: string;
  law_number?: string;
  description?: string;
  created_at: string;
}

export interface DocumentType {
  id: string;
  name: string;
  doc_type_number?: string;
  created_at: string;
}

export interface Article {
  id: string;
  law_name: string;
  law_number?: string;
  article_number: string;
  article_header?: string;
  article_date?: string;
  article_reference?: string;
  title: string;
  content: string;
  tags: string[];
  created_at: string;
  // Metadata fields
  doc_type_category?: string;
  doc_type_name?: string;
  doc_type_number?: string;
  doc_type_header?: string;
  published_at?: string;
}

export interface PricingPlan {
  id: string;
  name: string;
  price: string;
  description?: string;
  features: string[];
  isPopular?: boolean;
  tier: SubscriptionTier;
}

export interface ContactInfo {
  email: string;
  phone: string;
  whatsapp?: string;
  linkedin?: string;
  address: string;
}

export interface ClientCredential {
  clientId: string;
  clientSecret: string;
  lastUsed?: string;
}

export interface Payment {
  id: string;
  date: string;
  description: string;
  amount: number;
  status: 'PAID' | 'PENDING' | 'FAILED';
  reference: string;
}

export interface UserProfile {
  id: string;
  firstName: string;
  middleName?: string;
  lastName: string;
  email: string;
  landline?: string;
  mobileNumber: string;
  address: string;
  entityName: string;
  industry: string;
  passcode: string;
  taxNumber: string;
  statement?: string;
  subscriptionTier: SubscriptionTier;
  stripe_customer_id?: string;
  credentials?: ClientCredential;
  paymentHistory: Payment[];
}

export interface Bookmark {
  id: string;
  user_id: string;
  article_id: string;
}

export interface AuditLog {
  id: string;
  user_id: string;
  action: string;
  timestamp: string;
}
