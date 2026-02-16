
import { CollaborationStatus, InvoiceStatus, Collaboration } from './types';

export const COUNTRIES = ['USA', 'UK', 'CA', 'DE', 'FR', 'IT', 'ES', 'NL', 'AU', 'UA'];

export const INITIAL_DATA: Collaboration[] = [
  {
    id: '1',
    country: 'UK',
    managerInitials: 'JD',
    influencerName: 'The Johnson Family',
    profileLink: 'https://instagram.com/johnsonfamily',
    email: 'johnson@example.com',
    followers: 45000,
    status: CollaborationStatus.CONTENT_LIVE,
    statusDate: '2024-03-20',
    invoiceStatus: InvoiceStatus.PROVED,
    invoiceDate: '2024-03-21',
    orderingCode: 'GB-123',
    costs: { voucher: 200, additionalPayment: 500 },
    discountCode: 'JOHNSON15',
    isBlacklisted: false,
    postLink: 'https://instagram.com/p/123',
    postType: 'Reel',
    notes: 'Great engagement on family topics.',
    social: { likes: 1200, comments: 45, reelViews: 15000 },
    revenueResults: { revenue: 2400, redemptions: 65 }
  },
  {
    id: '2',
    country: 'USA',
    managerInitials: 'AS',
    influencerName: 'Tech Reviews Pro',
    profileLink: 'https://youtube.com/techpro',
    email: 'contact@techpro.com',
    followers: 120000,
    status: CollaborationStatus.ORDER_PLACED,
    statusDate: '2024-03-18',
    invoiceStatus: InvoiceStatus.SENT,
    invoiceDate: '2024-03-19',
    orderingCode: 'US-999',
    costs: { voucher: 0, additionalPayment: 1500 },
    discountCode: 'TECHPRO10',
    isBlacklisted: false,
    postLink: '',
    postType: 'Video',
    notes: 'Waiting for shipment arrival.',
    social: { likes: 0, comments: 0, reelViews: 0 },
    revenueResults: { revenue: 0, redemptions: 0 }
  },
  {
    id: '3',
    country: 'DE',
    managerInitials: 'MK',
    influencerName: 'Lina Lifestyle',
    profileLink: 'https://instagram.com/lina_style',
    email: 'lina@lifestyle.de',
    followers: 25000,
    status: CollaborationStatus.CONTENT_LIVE,
    statusDate: '2024-03-10',
    invoiceStatus: InvoiceStatus.PROVED,
    invoiceDate: '2024-03-12',
    orderingCode: 'DE-444',
    costs: { voucher: 100, additionalPayment: 200 },
    discountCode: 'LINA20',
    isBlacklisted: true,
    postLink: 'https://instagram.com/p/456',
    postType: 'Story',
    notes: 'Inaccurate reporting, blacklisted.',
    social: { likes: 400, comments: 12, reelViews: 2000 },
    revenueResults: { revenue: 150, redemptions: 5 }
  }
];
