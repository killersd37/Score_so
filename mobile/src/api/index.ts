const BASE_URL = 'http://10.0.2.2:3000'; // Android emulator localhost
// const BASE_URL = 'http://localhost:3000'; // iOS simulator

interface ApiResponse<T> {
  data?: T;
  error?: string;
}

async function fetchApi<T>(
  endpoint: string,
  options: RequestInit = {}
): Promise<ApiResponse<T>> {
  try {
    const token = await getStoredToken();
    
    const response = await fetch(`${BASE_URL}${endpoint}`, {
      ...options,
      headers: {
        'Content-Type': 'application/json',
        ...(token ? { Authorization: `Bearer ${token}` } : {}),
        ...options.headers,
      },
    });

    if (!response.ok) {
      const errorData = await response.json().catch(() => ({}));
      return { error: errorData.message || `HTTP ${response.status}` };
    }

    const data = await response.json();
    return { data };
  } catch (error) {
    return { error: error instanceof Error ? error.message : 'Network error' };
  }
}

let storedToken: string | null = null;

async function getStoredToken(): Promise<string | null> {
  return storedToken;
}

export function setStoredToken(token: string | null): void {
  storedToken = token;
}

export const authApi = {
  register: (phoneNumber: string, fullName: string, password: string) =>
    fetchApi<{ user: any; access_token: string }>('/auth/register', {
      method: 'POST',
      body: JSON.stringify({ phoneNumber, fullName, password }),
    }),

  login: (phoneNumber: string, password: string) =>
    fetchApi<{ access_token: string; user: any }>('/auth/login', {
      method: 'POST',
      body: JSON.stringify({ phoneNumber, password }),
    }),

  verifyOtp: (phoneNumber: string, code: string) =>
    fetchApi<{ verified: boolean }>('/auth/verify-otp', {
      method: 'POST',
      body: JSON.stringify({ phoneNumber, code }),
    }),
};

export const scoringApi = {
  simulateMomo: () =>
    fetchApi<{ count: number; totalAmount: number }>('/scoring/simulate-momo', { method: 'POST' }),

  generateTransactions: (days?: number) =>
    fetchApi<{ count: number; totalAmount: number }>(
      days ? `/scoring/generate-transactions?days=${days}` : '/scoring/generate-transactions', 
      { method: 'POST' }
    ),

  calculateScore: () =>
    fetchApi<{
      id: string;
      value: number;
      amountEligible: number;
      regularityScore: number;
      seniorityScore: number;
      diversificationScore: number;
      amountScore: number;
      networkScore: number;
      features: any;
      createdAt: string;
    }>('/scoring/calculate', { method: 'POST' }),

  getLatestScore: () =>
    fetchApi<{
      id: string;
      value: number;
      amountEligible: number;
      regularityScore: number;
      seniorityScore: number;
      diversificationScore: number;
      amountScore: number;
      networkScore: number;
      features: any;
      createdAt: string;
    }>('/scoring/latest'),

  getScoreHistory: () =>
    fetchApi<any[]>('/scoring/history'),

  simulateLoan: (amount: number, termMonths: number) =>
    fetchApi<{
      monthlyPayment: number;
      totalRepayment: number;
      interest: number;
      eligible: boolean;
    }>('/scoring/simulate-loan', {
      method: 'POST',
      body: JSON.stringify({ amount, termMonths }),
    }),
};

export const loansApi = {
  requestLoan: (amount: number, termMonths: number, purpose?: string) =>
    fetchApi<{ id: string; status: string; monthlyPayment: number; totalRepayment: number }>('/loans/request', {
      method: 'POST',
      body: JSON.stringify({ amount, termMonths, purpose }),
    }),

  getMyRequests: () =>
    fetchApi<any[]>('/loans/my-requests'),

  getActiveLoans: () =>
    fetchApi<any[]>('/loans/active'),

  getLoanDetails: (id: string) =>
    fetchApi<any>(`/loans/${id}`),

  makeRepayment: (loanId: string, amount: number, paymentMethod?: string) =>
    fetchApi<{ success: boolean; message: string }>('/loans/repayment', {
      method: 'POST',
      body: JSON.stringify({ loanId, amount, paymentMethod }),
    }),

  getRepaymentHistory: () =>
    fetchApi<any[]>('/loans/repayments/history'),
};

export const userApi = {
  getProfile: () =>
    fetchApi<any>('/user/profile'),

  updateProfile: (data: { fullName?: string }) =>
    fetchApi<any>('/user/profile', {
      method: 'PUT',
      body: JSON.stringify(data),
    }),
};

export const healthCheck = () =>
  fetchApi<{ status: string }>('/health');