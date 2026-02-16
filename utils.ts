
import { Collaboration } from './types';

export const calculateEngagementRate = (collab: Collaboration): number => {
  if (collab.followers === 0) return 0;
  const totalEngagement = collab.social.likes + collab.social.comments + collab.social.reelViews;
  return totalEngagement / collab.followers;
};

export const calculateTotalCost = (collab: Collaboration): number => {
  return (collab.costs.voucher || 0) + (collab.costs.additionalPayment || 0);
};

export const calculateROAS = (collab: Collaboration): number => {
  const totalCost = calculateTotalCost(collab);
  if (totalCost === 0) return 0;
  return collab.revenueResults.revenue / totalCost;
};

export const formatCurrency = (amount: number): string => {
  return new Intl.NumberFormat('en-US', {
    style: 'currency',
    currency: 'USD',
  }).format(amount);
};

export const formatPercentage = (val: number): string => {
  return (val * 100).toFixed(2) + '%';
};
