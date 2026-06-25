export const homeSummary = {
  totalBalance: 207398,
  walletCount: 2,
  yieldAmount: 29500,
  cardCount: 2,
  kycCompleted: 0,
  kycTotal: 4,
  pendingApprovals: 2,
  frozenCards: 0,
  outstandingBills: 2
};

export const homeQuickActions = [
  { id: 'add-funds', label: 'Add funds', icon: 'wallet' },
  { id: 'convert', label: 'Convert', icon: 'swap' },
  { id: 'transfer', label: 'Transfer', icon: 'arrow-down-right' },
  { id: 'create-card', label: 'Create card', icon: 'card' }
];

export const homeRecentActivity = [
  {
    id: 'act-1',
    type: 'transfer',
    title: 'QR transfer received',
    subtitle: 'Pending payer | QRT-696AA FBA-2BD7-46C1 · 1h ago',
    amount: 25,
    currency: 'USD',
    status: 'Active'
  },
  {
    id: 'act-2',
    type: 'deposit',
    title: 'Bank transfer deposit',
    subtitle: 'Pacific Correspondent Bank | DEP-DELAY-delayedstmt-20260507-d1c9ecd4 · 12d ago',
    amount: 1.27,
    currency: 'USD',
    status: 'Pending'
  },
  {
    id: 'act-3',
    type: 'deposit',
    title: 'Bank transfer deposit',
    subtitle: 'Pacific Correspondent Bank | DEP-USD-ED0CF622 · 13d ago',
    amount: 1.21,
    currency: 'USD',
    status: 'Pending'
  },
  {
    id: 'act-4',
    type: 'deposit',
    title: 'Bank transfer deposit',
    subtitle: 'Pacific Correspondent Bank | DEP-USD-B954F1F1 · 13d ago',
    amount: 1.17,
    currency: 'USD',
    status: 'Pending'
  }
];

export const homeActionDefaults = {
  addFunds: {
    currency: 'USD',
    amount: '5000',
    sourceBank: 'Auckland Business Bank',
    depositorName: 'Mia Zhang'
  },
  convert: {
    from: 'USD',
    to: 'AUD',
    amount: '2000',
    rate: 1.53
  },
  transfer: {
    fromBalance: 'USD',
    recipientEmail: 'li.wei@northstartrading.com',
    amount: '25',
    purpose: 'Supplier settlement'
  },
  createCard: {
    cardHolder: 'Mia Zhang',
    currency: 'USD',
    monthlyLimit: '5000',
    virtualCard: true
  }
};
