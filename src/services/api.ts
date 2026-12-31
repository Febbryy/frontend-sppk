import  type { ApiResponse } from '../types';

const API_BASE = import.meta.env.VITE_API_BASE_URL || 'http://localhost:3000/api/v1';

export async function apiRequest<T>(
  endpoint: string,
  options: RequestInit = {}
): Promise<T> {
  const token = localStorage.getItem('spk_token');
  const headers: HeadersInit = {
    'Content-Type': 'application/json',
    ...(options.headers || {}),
  };

  if (token) {
    (headers as Record<string, string>)['Authorization'] = `Bearer ${token}`;
  }

  const res = await fetch(`${API_BASE}${endpoint}`, {
    ...options,
    headers,
  });

  if (res.status === 204) {
    return undefined as T;
  }

  const json: ApiResponse<T> = await res.json().catch(() => ({
    success: false,
    error: { code: 'PARSE_ERROR', message: 'Gagal memparsing respons server' },
  }));

  if (!res.ok || !json.success) {
    if (res.status === 401 && !endpoint.startsWith('/auth/login')) {
      localStorage.removeItem('spk_token');
      localStorage.removeItem('spk_user');
      window.location.href = '/login';
    }
    const errObj = new Error(json.error?.message || `Terjadi kesalahan (HTTP ${res.status})`) as any;
    errObj.status = res.status;
    errObj.code = json.error?.code;
    errObj.details = json.error?.details;
    throw errObj;
  }

  return json.data;
}

export async function apiDownloadPdf(endpoint: string, metode: string = 'TOPSIS'): Promise<void> {
  const token = localStorage.getItem('spk_token');
  const separator = endpoint.includes('?') ? '&' : '?';
  const url = `${API_BASE}${endpoint}${separator}metode=${metode}`;

  const res = await fetch(url, {
    headers: {
      Authorization: `Bearer ${token || ''}`,
    },
  });

  if (!res.ok) {
    const json = await res.json().catch(() => ({}));
    throw new Error(json.error?.message || 'Gagal mengunduh laporan PDF');
  }

  const blob = await res.blob();
  const blobUrl = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = blobUrl;
  a.download = `Laporan_SPK_${metode}_${Date.now()}.pdf`;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  URL.revokeObjectURL(blobUrl);
}
