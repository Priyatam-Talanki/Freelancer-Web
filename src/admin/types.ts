export type AdminSectionId =
  | 'overview'
  | 'project-development'
  | 'clients'
  | 'client-codes'
  | 'leads'
  | 'projects'
  | 'tasks'
  | 'finance-overview'
  | 'payments'
  | 'payment-verification'
  | 'payment-settings'
  | 'wallet'
  | 'ledger'
  | 'invoices'
  | 'reports'
  | 'cms-home'
  | 'services'
  | 'portfolio'
  | 'cms-testimonials'
  | 'cms-blog'
  | 'cms-seo'
  | 'analytics-business'
  | 'analytics-clients'
  | 'analytics-projects'
  | 'settings-business'
  | 'settings-team'
  | 'settings-integrations'
  | 'settings-notifications'
  | 'settings-security';

export type ClientStatus = 'Lead' | 'Active' | 'Completed' | 'Inactive';

export interface AdminClient {
  id: string;
  name: string;
  email: string;
  phone: string;
  company: string;
  country: string;
  timezone: string;
  status: ClientStatus;
  notes: string;
  createdAt: string;
}

export interface AdminClientCode {
  id: string;
  code: string;
  clientId: string;
  clientName: string;
  clientEmail: string;
  clientPhone: string;
  projectId: string;
  notes: string;
  active: boolean;
  usedCount: number;
  lastUsedAt: string;
  createdAt: string;
}

export type LeadStage =
  | 'New'
  | 'Contacted'
  | 'Interested'
  | 'Meeting'
  | 'Quotation Sent'
  | 'Converted'
  | 'Lost';

export type LeadSource = 'Website' | 'Instagram' | 'Email' | 'Referral' | 'WhatsApp';

export interface AdminLead {
  id: string;
  name: string;
  business: string;
  email: string;
  phone: string;
  country: string;
  serviceInterested: string;
  estimatedBudget: string;
  requirements: string;
  source: LeadSource | string;
  stage: LeadStage;
  followUpDate: string;
  notes: string;
  createdAt: string;
}

export type ProjectStatus =
  | 'Enquiry'
  | 'Quotation'
  | 'Awaiting Advance'
  | 'Confirmed'
  | 'In Progress'
  | 'Under Review'
  | 'Completed'
  | 'Cancelled';

export type StageStatus =
  | 'Completed'
  | 'Active'
  | 'Upcoming'
  | 'On Hold'
  | 'Requires Client Action';

export interface ProjectStage {
  id: string;
  order: number;
  name: string;
  description: string;
  status: StageStatus;
  startDate: string;
  expectedEndDate: string;
  actualEndDate: string;
  internalNotes?: string;
  clientUpdate: string;
  approvalRequired: boolean;
  approvalStatus: 'none' | 'pending' | 'approved' | 'changes_requested';
  approvalNote?: string;
  approvedBy?: string;
  approvedAt?: string;
  weight: number;
}

export interface ProjectMilestone {
  id: string;
  title: string;
  description?: string;
  stageId?: string;
  dueDate: string;
  targetDate?: string;
  completionDate?: string;
  status?: 'Upcoming' | 'In Progress' | 'Completed' | 'On Hold';
  approvalRequired?: boolean;
  internalNotes?: string;
  clientNotes?: string;
  completed: boolean;
}

export interface EmiInstallmentRow {
  installmentNumber: number;
  dueDate: string;
  openingPrincipal: number;
  interestComponent: number;
  principalComponent: number;
  totalInstallment: number;
  remainingPrincipal: number;
  paidAmount: number;
  invoiceId?: string;
  status: 'Upcoming' | 'Due' | 'Pending Verification' | 'Paid' | 'Overdue' | 'Partially Paid';
}

export interface EarlyRepaymentRequest {
  id: string;
  type: 'partial' | 'full_settlement' | 'early_closure';
  amount: number;
  note?: string;
  status: 'Pending' | 'Approved' | 'Rejected';
  requestedAt: string;
  resolvedAt?: string;
}

export interface ProjectEmiConfig {
  enabled: boolean;
  eligibleAmount: number;
  minAdvance: number;
  monthlyInterestRate: number;
  installmentsCount: number;
  firstInstallmentDate: string;
  monthlyDueDay: number;
  terms: string;
  acceptedByClient?: boolean;
  acceptedAt?: string;
  principal?: number;
  monthlyEmi?: number;
  totalInterest?: number;
  totalRepayment?: number;
  totalProjectCostWithInterest?: number;
  schedule?: EmiInstallmentRow[];
  earlyRepaymentRequests?: EarlyRepaymentRequest[];
}

export interface ProjectTask {
  id: string;
  title: string;
  dueDate: string;
  done: boolean;
}

export interface ProjectDeliveryLink {
  label: string;
  url: string;
}

export interface ProjectDocument {
  id: string;
  name: string;
  category?: string;
  uploadedBy?: 'admin' | 'client';
  clientVisible?: boolean;
  dataUrl?: string;
  uploadedAt: string;
}

export interface AdminProject {
  id: string;
  projectCode?: string;
  clientId: string;
  title: string;
  category: string;
  description: string;
  clientDescription?: string;
  scope?: string;
  quotationAmount: number;
  approvedChangeOrders: number;
  credits: number;
  advanceRequired?: number;
  paymentTerms?: string;
  assignedTeam?: string;
  internalNotes?: string;
  currency: string;
  startDate: string;
  deliveryDate: string;
  status: ProjectStatus;
  currentStageName?: string;
  progress: number;
  paymentMode?: 'full' | 'advance_balance' | 'emi';
  emi?: ProjectEmiConfig | null;
  stages?: ProjectStage[];
  milestones: ProjectMilestone[];
  tasks: ProjectTask[];
  deliveryLinks: ProjectDeliveryLink[];
  documents: ProjectDocument[];
  createdAt: string;
}

export interface AdminInvoice {
  id: string;
  invoiceNumber: string;
  clientId: string;
  projectId: string;
  installmentNumber?: number;
  invoiceDate: string;
  dueDate: string;
  totalQuotation: number;
  advanceAmount: number;
  previousPayments: number;
  amountDue: number;
  paidAmount: number;
  remainingBalance: number;
  currency: string;
  description: string;
  status: 'Unpaid' | 'Partially Paid' | 'Pending Verification' | 'Paid' | 'Overdue' | 'Cancelled';
  createdAt: string;
}

export type SubmissionStatus =
  | 'Pending Verification'
  | 'Under Review'
  | 'Approved'
  | 'Rejected'
  | 'Requires Resubmission';

export interface PaymentSubmission {
  id: string;
  submissionCode: string;
  clientId: string;
  projectId: string;
  invoiceId: string;
  installmentNumber?: number;
  expectedAmount: number;
  currency: string;
  screenshotName: string;
  screenshotData: string;
  screenshotType: string;
  ocrExtracted: {
    amount: number | null;
    utr: string | null;
    date: string | null;
    time: string | null;
    payerName: string | null;
    payerUpiId: string | null;
    payeeName: string | null;
    paymentStatus: string | null;
  };
  utr: string;
  submittedAmount: number;
  status: SubmissionStatus;
  rejectionReason: string;
  isDuplicateUtr?: boolean;
  verifiedBy: string;
  verifiedAt: string;
  createdAt: string;
}

export interface PaymentSettings {
  recipientName: string;
  upiId: string;
  qrImageUrl: string;
  bankDisplayInfo: string;
  instructions: string;
  updatedAt?: string;
}

export interface WalletLedgerEntry {
  id: string;
  type: 'credit' | 'debit';
  category: string;
  clientId: string;
  projectId: string;
  paymentId: string;
  amount: number;
  currency: string;
  description: string;
  recordedBy: string;
  createdAt: string;
}

export interface WalletSummary {
  currentBalance: number;
  totalCredits: number;
  totalDebits: number;
  projectAllocations: Record<string, number>;
}

export interface ClientNotification {
  id: string;
  clientId: string;
  clientEmail: string;
  projectId: string;
  title: string;
  message: string;
  type: string;
  read: boolean;
  createdAt: string;
}

export type PaymentMethod =
  | 'UPI'
  | 'Bank Transfer'
  | 'NEFT/IMPS'
  | 'Cash'
  | 'International Bank Transfer'
  | 'Other';

export type PaymentStatus = 'Pending Verification' | 'Verified' | 'Rejected' | 'Refunded';
export type PaymentKind = 'advance' | 'milestone' | 'final' | 'retainer' | 'refund';

export interface AdminPayment {
  id: string;
  transactionId: string;
  clientId: string;
  projectId: string;
  manualClientName?: string;
  manualProjectTitle?: string;
  payerName?: string;
  amount: number;
  currency: string;
  date: string;
  method: PaymentMethod | string;
  reference: string;
  receiptName?: string;
  receiptData?: string;
  paymentKind: PaymentKind;
  status: PaymentStatus;
  submittedBy: 'admin' | 'client';
  gatewayProvider: 'manual' | 'razorpay' | 'cashfree';
  notes: string;
  verifiedAt?: string;
  verifiedBy?: string;
  createdAt: string;
}

export type ExpenseCategory =
  | 'Hosting'
  | 'Domains'
  | 'Software Subscriptions'
  | 'AI Tools'
  | 'API Costs'
  | 'Cloud Services'
  | 'Third-Party Services'
  | 'Other';

export interface AdminExpense {
  id: string;
  category: ExpenseCategory | string;
  projectId: string;
  amount: number;
  currency: string;
  vendor: string;
  date: string;
  method: string;
  recurring: boolean;
  recurringInterval: string;
  receiptName?: string;
  receiptData?: string;
  notes: string;
  createdAt: string;
}

export interface BankStatementRow {
  id: string;
  date: string;
  description: string;
  reference: string;
  amount: number;
  type: 'credit' | 'debit';
  matchedRecordType: 'payment' | 'expense' | null;
  matchedRecordId: string | null;
  reconciled: boolean;
  uploadedAt: string;
}

export interface AdminService {
  id: string;
  name: string;
  category: string;
  description: string;
  price: number;
  currency: string;
  deliveryEstimate: string;
  available: boolean;
  featured: boolean;
  customQuotation: boolean;
}

export interface AdminPortfolioItem {
  id: string;
  title: string;
  category: string;
  description: string;
  clientName: string;
  demoUrl: string;
  screenshotUrl: string;
  technologies: string[];
  featured: boolean;
  published: boolean;
  createdAt: string;
}

export interface AdminMessage {
  id: string;
  clientId: string;
  projectId: string;
  sender: string;
  channel: string;
  subject: string;
  body: string;
  isInternalNote: boolean;
  createdAt: string;
}

export interface CmsTestimonial {
  id: string;
  author: string;
  role: string;
  quote: string;
}

export interface CmsFaq {
  id: string;
  question: string;
  answer: string;
}

export interface CmsBlogPost {
  id: string;
  title: string;
  slug: string;
  excerpt: string;
  published: boolean;
  createdAt: string;
}

export interface CmsContent {
  heroTitle: string;
  heroSubtitle: string;
  aboutHeading: string;
  aboutBody: string;
  contactPhone: string;
  contactEmail: string;
  whatsappNumber: string;
  instagramUrl: string;
  linkedinUrl: string;
  githubUrl: string;
  seoTitle: string;
  seoDescription: string;
  testimonials: CmsTestimonial[];
  faqs: CmsFaq[];
  blogPosts: CmsBlogPost[];
}

export interface AdminCmsState {
  status: 'draft' | 'published';
  updatedAt: string;
  draft: CmsContent;
  published: CmsContent;
}

export interface TeamMember {
  id: string;
  name: string;
  email: string;
  role: 'Owner' | 'Developer' | 'Designer' | 'Accountant';
  active: boolean;
}

export interface AdminSettings {
  studioName: string;
  logoText: string;
  businessAddress: string;
  contactPhone: string;
  contactEmail: string;
  defaultCurrency: string;
  taxRatePercent: number;
  invoicePrefix: string;
  twoFactorEnabled: boolean;
  teamMembers: TeamMember[];
  integrations: {
    paymentGateway: { provider: string; enabled: boolean; mode: string };
    emailProvider: { provider: string; enabled: boolean };
    analytics: { provider: string; enabled: boolean };
    storage: { provider: string; enabled: boolean };
  };
  notifications: {
    newLeadAlert: boolean;
    paymentProofAlert: boolean;
    deadlineReminderDays: number;
  };
}

export interface AuditLogEntry {
  id: string;
  timestamp: string;
  actor: string;
  action: string;
  entity: string;
  details: string;
}

export interface LoginHistoryEntry {
  id: string;
  email: string;
  ip: string;
  success: boolean;
  timestamp: string;
}

export interface ProjectFinancialLedger {
  projectId: string;
  projectTitle: string;
  clientId: string;
  clientName: string;
  category: string;
  status: ProjectStatus;
  currency: string;
  originalQuotation: number;
  approvedChangeOrders: number;
  credits: number;
  invoicedTotal: number;
  advancePayments: number;
  milestonePayments: number;
  finalPayments: number;
  verifiedReceived: number;
  pendingVerification: number;
  refunds: number;
  netCollected: number;
  outstandingBalance: number;
  operationalExpenses: number;
  grossMargin: number;
  marginPercent: number;
}

export interface BusinessSummary {
  currency: string;
  totalRevenueCollected: number;
  grossVerifiedPayments: number;
  totalRefunded: number;
  pendingPaymentVerification: number;
  outstandingReceivables: number;
  advancePaymentsTotal: number;
  finalPaymentsTotal: number;
  totalExpenses: number;
  totalProjectExpenses: number;
  generalStudioExpenses: number;
  monthlyRevenue: number;
  annualRevenue: number;
  monthlyExpenses: number;
  monthlyProfit: number;
  netCashMovement: number;
  activeProjects: number;
  completedProjects: number;
  totalProjects: number;
  totalClients: number;
  totalLeads: number;
  newEnquiries: number;
  convertedLeads: number;
  conversionRate: number;
}

export interface BusinessAnalytics {
  monthlySeries: { month: string; revenue: number; expenses: number; profit: number }[];
  clientsByCountry: { country: string; count: number }[];
  serviceProfitability: {
    category: string;
    projects: number;
    revenue: number;
    expenses: number;
    profit: number;
  }[];
  leadPipeline: { stage: string; count: number }[];
  expensesByCategory: { category: string; amount: number }[];
}

export interface AdminBootstrapData {
  summary: BusinessSummary;
  projectLedgers: ProjectFinancialLedger[];
  analytics: BusinessAnalytics;
  walletSummary: WalletSummary;
  clients: AdminClient[];
  clientCodes: AdminClientCode[];
  leads: AdminLead[];
  projects: AdminProject[];
  invoices: AdminInvoice[];
  payments: AdminPayment[];
  paymentSubmissions: PaymentSubmission[];
  paymentSettings: PaymentSettings;
  walletLedger: WalletLedgerEntry[];
  notifications: ClientNotification[];
  expenses: AdminExpense[];
  bankStatements: BankStatementRow[];
  services: AdminService[];
  portfolio: AdminPortfolioItem[];
  messages: AdminMessage[];
  cms: AdminCmsState;
  settings: AdminSettings;
  auditLogs: AuditLogEntry[];
  loginHistory: LoginHistoryEntry[];
}
