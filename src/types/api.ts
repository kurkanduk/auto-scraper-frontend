// API Types and Interfaces

export type ListingSource = 'mobile.de' | 'otomoto' | 'bazos' | 'auto-scout';

export type ListingStatus = 'new' | 'processed' | 'contacted' | 'rejected';

export type SellerType = 'private' | 'dealer' | 'unknown';

export type ContactStatus = 'sent' | 'delivered' | 'failed' | 'read';

export interface MessagePool {
  id: number;
  content: string;
  source: ListingSource;
  isActive: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface CreateMessageDto {
  content: string;
  source: ListingSource;
  isActive?: boolean;
}

export interface UpdateMessageDto {
  content?: string;
  source?: ListingSource;
  isActive?: boolean;
}

export interface Listing {
  id: number;
  externalId: string;
  source: ListingSource;
  url: string;
  title: string;
  description?: string;
  price?: number;
  currency?: string;
  make?: string;
  model?: string;
  year?: number;
  mileage?: number;
  fuelType?: string;
  transmission?: string;
  location?: string;
  sellerName?: string;
  sellerPhone?: string;
  sellerType: SellerType;
  status: ListingStatus;
  rejectionReason?: string;
  contactedAt?: string;
  createdAt: string;
  updatedAt: string;
}

export interface ContactLog {
  id: number;
  listingId: number;
  phoneNumber: string;
  message: string;
  status: ContactStatus;
  errorMessage?: string;
  sentAt: string;
  deliveredAt?: string;
  readAt?: string;
}

export interface HealthResponse {
  status: string;
  timestamp: string;
  service: string;
}

export interface ScrapingStatus {
  scraping: {
    totalListings: number;
    newListings: number;
    processedListings: number;
    rejectedListings: number;
    bySource: {
      [key: string]: number;
    };
  };
  filtering: {
    rules: {
      minPrice?: number;
      maxPrice?: number;
      minYear?: number;
      maxMileage?: number;
    };
  };
  timestamp: string;
}

export interface WhatsAppStatus {
  ready: boolean;
  info?: {
    wid?: string;
    pushname?: string;
    platform?: string;
  };
  queueSize?: number;
  messagesSentThisHour?: number;
  isAuthenticating?: boolean;
  hasQrCode?: boolean;
  developmentMode?: boolean;
}

export interface WhatsAppQRCode {
  message: string;
  qrCode?: string;
  isAuthenticating?: boolean;
  ready: boolean;
  info?: {
    wid?: string;
    pushname?: string;
    platform?: string;
  };
}

export interface CronJobStatus {
  name: string;
  running: boolean;
}

export interface ScraperTestResponse {
  message: string;
  totalFound: number;
  limitedTo: number;
  listings: any[];
  timestamp: string;
}

export interface FilterTestResponse {
  input: {
    title: string;
    price?: number;
    year?: number;
    mileage?: number;
    sellerType?: string;
    sellerPhone?: string;
  };
  result: {
    passes: boolean;
    rejectionReason?: string;
  };
}
