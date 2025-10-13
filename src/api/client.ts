import axios from 'axios';
import type {
  MessagePool,
  CreateMessageDto,
  UpdateMessageDto,
  Listing,
  ContactLog,
  HealthResponse,
  ScrapingStatus,
  WhatsAppStatus,
  WhatsAppQRCode,
  CronJobStatus,
  ScraperTestResponse,
  FilterTestResponse,
  ListingSource,
} from '../types/api';

// Create axios instance
const api = axios.create({
  baseURL: 'http://localhost:3000',
  timeout: 30000,
  headers: {
    'Content-Type': 'application/json',
  },
});

// Response interceptor for error handling
api.interceptors.response.use(
  (response) => response,
  (error) => {
    console.error('API Error:', error);
    return Promise.reject(error);
  }
);

// Root routes
export const getHello = () => api.get<string>('/');
export const getHealth = () => api.get<HealthResponse>('/health');

// Message Pool routes
export const getAllMessages = (source?: ListingSource) =>
  api.get<MessagePool[]>('/message-pool', { params: { source } });

export const getMessagesBySource = (source: ListingSource) =>
  api.get<MessagePool[]>(`/message-pool/source/${source}`);

export const getMessageById = (id: number) =>
  api.get<MessagePool>(`/message-pool/${id}`);

export const createMessage = (data: CreateMessageDto) =>
  api.post<MessagePool>('/message-pool', data);

export const updateMessage = (id: number, data: UpdateMessageDto) =>
  api.put<MessagePool>(`/message-pool/${id}`, data);

export const deleteMessage = (id: number) =>
  api.delete<{ success: boolean }>(`/message-pool/${id}`);

// Scraping routes
export const getScrapingStatus = () =>
  api.get<ScrapingStatus>('/scraping/status');

export const manualSendMessages = (limit?: number) =>
  api.post('/scraping/send', null, { params: { limit } });

export const getRecentListings = (limit: number | 'all' = 10) =>
  api.get<{ listings: Listing[]; count: number }>('/scraping/listings', {
    params: { limit },
  });

export const getContactLogs = (limit: number = 10) =>
  api.get<{ contacts: ContactLog[]; count: number }>('/scraping/contacts', {
    params: { limit },
  });

export const stopCronJob = (name: string) =>
  api.post<{ message: string }>(`/scraping/stop/${name}`);

export const startCronJob = (name: string) =>
  api.post<{ message: string }>(`/scraping/start/${name}`);

export const getCronJobStatus = (name: string) =>
  api.post<CronJobStatus>(`/scraping/status/${name}`);

export const sendTestMessage = () =>
  api.get<{ success: boolean; message: string }>('/scraping/test-message');

export const getWhatsAppQRCode = () =>
  api.get<WhatsAppQRCode>('/scraping/whatsapp/qr-code');

export const getWhatsAppStatus = () =>
  api.get<WhatsAppStatus>('/scraping/whatsapp/status');

export const testListingFilter = (params: {
  title: string;
  price?: number;
  year?: number;
  mileage?: number;
  sellerType?: string;
}) => api.get<FilterTestResponse>('/scraping/test-filter', { params });

export const testMobileDeScraper = (limit: number = 3) =>
  api.get<ScraperTestResponse>('/scraping/test-mobile-de', {
    params: { limit },
  });

export const testBazosScraper = (limit: number = 5) =>
  api.get<ScraperTestResponse>('/scraping/test-bazos', { params: { limit } });

export const testOtomotoScraper = (limit: number = 5) =>
  api.get<ScraperTestResponse>('/scraping/test-otomoto', { params: { limit } });

export const testAutoscoutScraper = (limit: number = 1) =>
  api.get<ScraperTestResponse>('/scraping/test-autoscout', {
    params: { limit },
  });

export const manualScrape = (source?: ListingSource) => {
  const config = source ? { params: { source } } : {};
  return api.post<{ success: boolean; message: string; source: string; timestamp: string }>(
    '/scraping/manual',
    {},
    config
  );
};

export const manualSending = (source?: string) => {
  const config = source ? { params: { source } } : {};
  return api.post<{ success: boolean; message: string; source: string; timestamp: string }>(
    '/scraping/manual-sending',
    {},
    config
  );
};

export const testMessagePools = () =>
  api.get<any>('/scraping/test-message-pools');

export default api;
