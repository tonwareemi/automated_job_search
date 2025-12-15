export interface Business {
  name: string;
  email: string | null;
  phone: string | null;
  address: string | null;
  website: string | null;
  hasWebsite: boolean;
  emailSent?: boolean;
  emailSentAt?: string;
  emailStatus?: 'success' | 'failed' | 'pending';
  errorMessage?: string;
}

export interface SearchParams {
  query: string;
  location?: string;
  limit?: number;
}

export interface ReportData {
  searchQuery: string;
  timestamp: string;
  totalBusinessesFound: number;
  businessesWithEmailNoWebsite: number;
  emailsSent: number;
  emailsFailed: number;
  businesses: Business[];
}

