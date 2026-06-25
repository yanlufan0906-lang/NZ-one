export const walletSummary = {
  label: 'Wallets',
  reloadLabel: 'Reload',
  title: 'active wallets',
  description: 'Balances stay aligned across account and operations views.',
  company: 'Northstar Trading - Global HQ',
  user: 'Mia Zhang',
  role: 'Customer'
};

export const wallets = [
  {
    id: 'usd',
    currency: 'USD',
    country: 'United States',
    name: 'USD Wallet',
    available: 125398,
    yieldAmount: 22000,
    primary: true,
    enabled: true
  },
  {
    id: 'aud',
    currency: 'AUD',
    country: 'Australia',
    name: 'AUD Wallet',
    available: 82000,
    yieldAmount: 7500,
    primary: false,
    enabled: true
  }
];

export const optionalWallets = [
  {
    id: 'eur',
    currency: 'EUR',
    country: 'Eurozone',
    name: 'EUR Wallet',
    available: 0,
    yieldAmount: 0,
    primary: false,
    enabled: true
  }
];

export const bankBeneficiaries = [
  {
    id: 'retry-policy',
    currency: 'USD',
    name: 'Retry Policy Beneficiary retry-policy-20260506163',
    bankName: 'ANZ New Zealand',
    accountName: 'Retry Policy Beneficiary',
    accountNumber: '12-9988-0001234-00',
    routingCode: '',
    country: 'NZ'
  }
];

export const walletActionDefaults = {
  convert: {
    from: 'USD',
    to: 'AUD',
    amount: '1000',
    rate: 1.53,
    quoteRequested: false
  },
  addBeneficiary: {
    currency: 'USD',
    beneficiaryName: 'BluePeak Logistics',
    bankName: 'ANZ New Zealand',
    accountName: 'BluePeak Logistics Ltd',
    accountNumber: '12-9988-0001234-00',
    routingCode: '',
    country: 'NZ'
  },
  withdraw: {
    currency: 'USD',
    beneficiaryId: 'retry-policy',
    amount: '2500'
  }
};

export const bankDeposits = [
  {
    id: 'dep-91d102c9',
    currency: 'USD',
    status: 'Matched',
    amount: 25,
    reference: 'DEP-USD-91D102C9',
    bank: 'Pacific Correspondent Bank',
    account: '021000021 / 987654321'
  },
  {
    id: 'dep-delay',
    currency: 'USD',
    status: 'Pending',
    amount: 1.27,
    reference: 'DEP-DELAY-delayedstmt-20260507-d1c9ecd4',
    bank: 'Pacific Correspondent Bank',
    account: '021000021 / 987654321'
  },
  {
    id: 'dep-ed0cf622',
    currency: 'USD',
    status: 'Pending',
    amount: 1.21,
    reference: 'DEP-USD-ED0CF622',
    bank: 'Pacific Correspondent Bank',
    account: '021000021 / 987654321'
  },
  {
    id: 'dep-b954f1f1',
    currency: 'USD',
    status: 'Pending',
    amount: 1.17,
    reference: 'DEP-USD-B954F1F1',
    bank: 'Pacific Correspondent Bank',
    account: '021000021 / 987654321'
  }
];
