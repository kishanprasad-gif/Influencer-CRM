
export enum CollaborationStatus {
  AGREED = 'Agreed to collaborate',
  CODE_SENT = 'Code sent',
  ORDER_PLACED = 'Order placed',
  ORDER_RECEIVED = 'Order received',
  CONTENT_SUBMITTED = 'Content sent for approval',
  CONTENT_LIVE = 'Content live'
}

export enum InvoiceStatus {
  NOT_NEEDED = 'No invoice needed',
  SENT = 'Invoice sent',
  PAYMENT_PROBLEM = 'Problems with payment',
  PROVED = 'Proof of payment sent'
}

export type PostType = 'Reel' | 'Post' | 'Story' | 'Carousel' | 'Video';

export interface SocialResults {
  likes: number;
  comments: number;
  reelViews: number;
}

export interface RevenueResults {
  revenue: number;
  redemptions: number;
  lastUpdated?: string;
}

export interface Collaboration {
  id: string;
  country: string;
  managerInitials: string;
  influencerName: string;
  profileLink: string;
  email: string;
  followers: number;
  status: CollaborationStatus;
  statusDate: string;
  invoiceStatus: InvoiceStatus;
  invoiceDate: string;
  orderingCode: string;
  costs: {
    voucher: number;
    additionalPayment: number;
  };
  discountCode: string;
  isBlacklisted: boolean;
  postLink: string;
  postType: PostType;
  notes: string;
  social: SocialResults;
  revenueResults: RevenueResults;
}

export interface FilterState {
  search: string;
  country: string[];
  status: CollaborationStatus[];
  invoiceStatus: InvoiceStatus[];
  managers: string[];
  isBlacklisted: boolean | null;
}
