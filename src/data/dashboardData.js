export const dashboardSummary = {
  totalBalance: 2847392.5,
  yieldRate: 4.25,
  activeCards: 24,
  kycProgress: 75,
  frozenCards: 3,
  outstandingBills: 7
};

export const quickActions = [
  { id: 'add-funds', label: 'Add funds', icon: 'plus', description: 'Top up wallets' },
  { id: 'convert', label: 'Convert', icon: 'arrow-up-right', description: 'Exchange currencies' },
  { id: 'transfer', label: 'Transfer', icon: 'arrow-down-right', description: 'Move money' },
  { id: 'create-card', label: 'Create card', icon: 'card', description: 'Issue a new card' }
];

export const recentActivity = [
  { id: 1, title: 'Deposit from Wells Fargo', subtitle: '2 hours ago', amount: 50000, currency: 'USD', status: 'Completed', type: 'deposit' },
  { id: 2, title: 'AWS Services card payment', subtitle: 'Yesterday', amount: -1280, currency: 'USD', status: 'Settled', type: 'card' },
  { id: 3, title: 'AUD to USD conversion', subtitle: '2 days ago', amount: 18500, currency: 'USD', status: 'Completed', type: 'fx' },
  { id: 4, title: 'Client reimbursement approved', subtitle: '3 days ago', amount: -450, currency: 'USD', status: 'Approved', type: 'claim' }
];
