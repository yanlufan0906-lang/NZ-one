import { api, clearAuth, saveAuth, getStoredAuth } from './apiClient';
import {
  buildKycItems,
  mapBeneficiary,
  mapCard,
  mapDashboard,
  mapDeposit,
  mapKycSummary,
  mapTransactionActivity,
  mapUser,
  mergeWalletsAndBalances,
  unwrapList,
  unwrapObject
} from './apiAdapters';

const asAmount = (value) => Number(value) || 0;
const hasFulfilled = (results) => results.some((result) => result.status === 'fulfilled');
const firstRejectedReason = (results) => results.find((result) => result.status === 'rejected')?.reason;

function labelledError(label, result) {
  return result.status === 'rejected' ? `${label}: ${result.reason?.message || 'Unknown API error'}` : null;
}

export async function loginCustomer({ email, password, code, two_factor_code }) {
  const response = await api.post('/api/v1/auth/login', {
    email,
    password,
    two_factor_code: two_factor_code || code || undefined
  }, { auth: false });

  if (response?.status === 'mfa_required') {
    const error = new Error('MFA verification is required. Please check the authenticator code and try again.');
    error.challenge = response;
    throw error;
  }

  if (response?.status === 'authenticated') {
    if (!response.access_token) {
      throw new Error('Login succeeded but no access token was returned by the API.');
    }
    return saveAuth(response);
  }

  if (response?.access_token) return saveAuth(response);

  throw new Error('Unexpected login response from API.');
}

export async function refreshCustomerSession() {
  const refreshToken = getStoredAuth()?.refreshToken;
  if (!refreshToken) return null;
  const response = await api.post('/api/v1/auth/refresh', { refresh_token: refreshToken }, { auth: false });
  return saveAuth(response);
}

export async function logoutCustomer() {
  try {
    await api.post('/api/v1/auth/logout', {});
  } finally {
    clearAuth();
  }
}

export async function registerCustomerByEmail({ email, password, company }) {
  return api.post('/api/v1/auth/register/email', {
    email,
    password,
    company_name: company
  }, { auth: false });
}

export async function requestPasswordReset({ email }) {
  return api.post('/api/v1/auth/password-reset/request', { email }, { auth: false });
}

export async function loadDashboard() {
  const raw = await api.get('/api/v1/dashboard/summary');
  return mapDashboard(raw);
}

export async function loadWallets() {
  const results = await Promise.allSettled([
    api.get('/api/v1/accounts/wallets'),
    api.get('/api/v1/accounts/balances')
  ]);

  if (!hasFulfilled(results)) throw firstRejectedReason(results) || new Error('Wallet APIs did not return data.');

  const [walletPayload, balancePayload] = results;
  const walletData = walletPayload.status === 'fulfilled' ? walletPayload.value : [];
  const balanceData = balancePayload.status === 'fulfilled' ? balancePayload.value : [];
  return mergeWalletsAndBalances(walletData, balanceData);
}

export async function enableWallet(currency) {
  return api.post('/api/v1/accounts/wallets', { currency });
}

export async function loadDeposits() {
  const raw = await api.get('/api/v1/accounts/deposits');
  return unwrapList(raw, ['deposits']).map(mapDeposit);
}

export async function createDepositIntent(form) {
  const response = await api.post('/api/v1/accounts/deposits', {
    currency: form.currency,
    amount: asAmount(form.amount),
    source_bank: form.sourceBank,
    depositor_name: form.depositorName
  });
  return mapDeposit(unwrapObject(response, ['deposit', 'data']));
}

export async function loadBeneficiaries() {
  const raw = await api.get('/api/v1/accounts/beneficiaries');
  return unwrapList(raw, ['beneficiaries']).map(mapBeneficiary);
}

export async function createBeneficiary(form) {
  const response = await api.post('/api/v1/accounts/beneficiaries', {
    currency: form.currency,
    name: form.beneficiaryName,
    bank_name: form.bankName,
    account_name: form.accountName,
    account_number: form.accountNumber,
    routing_code: form.routingCode,
    country: form.country
  });
  return mapBeneficiary(unwrapObject(response, ['beneficiary', 'data']));
}

export async function createWithdrawal(form) {
  return api.post('/api/v1/accounts/withdrawals', {
    currency: form.currency,
    beneficiary_id: form.beneficiaryId,
    amount: asAmount(form.amount)
  });
}

export async function quoteFx(form) {
  return api.post('/api/v1/accounts/fx/quote', {
    from_currency: form.from,
    to_currency: form.to,
    amount: asAmount(form.amount)
  });
}

export async function executeFxConversion(form) {
  const quote = await quoteFx(form);
  const quoteId = quote?.quote_id || quote?.id || quote?.fx_quote_id;
  const conversionBody = quoteId
    ? { quote_id: quoteId }
    : {
        from_currency: form.from,
        to_currency: form.to,
        amount: asAmount(form.amount)
      };
  const conversion = await api.post('/api/v1/accounts/fx/conversions', conversionBody);
  return { quote, conversion };
}

export async function createInternalTransfer(form) {
  return api.post('/api/v1/transfers/internal', {
    from_currency: form.fromBalance || form.currency,
    currency: form.fromBalance || form.currency,
    recipient_email: form.recipientEmail,
    amount: asAmount(form.amount),
    purpose: form.purpose,
    note: form.purpose
  });
}

export async function loadCards() {
  const raw = await api.get('/api/v1/cards');
  return unwrapList(raw, ['cards']).map(mapCard);
}

export async function createCard(form) {
  const response = await api.post('/api/v1/cards', {
    holder_name: form.cardHolder,
    currency: form.currency,
    spend_limit: asAmount(form.monthlyLimit),
    card_type: form.virtualCard ? 'virtual' : 'physical'
  });
  return mapCard(unwrapObject(response, ['card', 'data']));
}

export async function setCardOnlinePayments(cardId, enabled) {
  return api.post(`/api/v1/cards/${cardId}/online-payments`, { enabled });
}

export async function freezeCard(cardId, frozen) {
  return api.post(`/api/v1/cards/${cardId}/${frozen ? 'freeze' : 'unfreeze'}`, {});
}

export async function loadRecentActivity() {
  const raw = await api.get('/api/v1/transactions');
  return unwrapList(raw, ['transactions']).map(mapTransactionActivity).slice(0, 8);
}

export async function loadAccount() {
  const authUser = getStoredAuth()?.user || {};
  const results = await Promise.allSettled([
    api.get('/api/v1/kyc/personal-profile'),
    api.get('/api/v1/kyc/documents'),
    api.get('/api/v1/kyc/selfie-verification'),
    api.get('/api/v1/kyc/address-proof'),
    api.get('/api/v1/kyc/level'),
    api.get('/api/v1/auth/sessions'),
    api.get('/api/v1/auth/trusted-devices')
  ]);

  if (!hasFulfilled(results)) throw firstRejectedReason(results) || new Error('Account APIs did not return data.');

  const [personal, documents, selfie, address, level, sessions, trustedDevices] = results;
  const personalProfile = personal.status === 'fulfilled' ? unwrapObject(personal.value, ['profile', 'personal_profile']) : {};
  const documentsPayload = documents.status === 'fulfilled' ? documents.value : [];
  const selfiePayload = selfie.status === 'fulfilled' ? selfie.value : {};
  const addressPayload = address.status === 'fulfilled' ? address.value : {};
  const levelPayload = level.status === 'fulfilled' ? level.value : {};

  return {
    userProfile: mapUser({ ...authUser, ...personalProfile }),
    kycSummary: mapKycSummary(levelPayload),
    kycItems: buildKycItems({ personalProfile, documents: documentsPayload, selfie: selfiePayload, addressProof: addressPayload }),
    securitySettings: [
      { id: '2fa', title: 'Two-factor authentication', description: 'Manage authenticator app and recovery codes', action: 'Manage' },
      { id: 'sessions', title: 'Login sessions', description: `${unwrapList(sessions.status === 'fulfilled' ? sessions.value : [], ['sessions']).length} active or recent session(s)`, action: 'View' },
      { id: 'devices', title: 'Trusted devices', description: `${unwrapList(trustedDevices.status === 'fulfilled' ? trustedDevices.value : [], ['devices', 'trusted_devices']).length} trusted device(s)`, action: 'View' }
    ]
  };
}

export async function loadCustomerPortalData() {
  const labels = ['Dashboard', 'Wallets', 'Deposits', 'Beneficiaries', 'Cards', 'Transactions', 'Account'];
  const results = await Promise.allSettled([
    loadDashboard(),
    loadWallets(),
    loadDeposits(),
    loadBeneficiaries(),
    loadCards(),
    loadRecentActivity(),
    loadAccount()
  ]);

  const [dashboard, wallets, deposits, beneficiaries, cards, activity, account] = results;

  return {
    dashboard: dashboard.status === 'fulfilled' ? dashboard.value : null,
    wallets: wallets.status === 'fulfilled' ? wallets.value : null,
    deposits: deposits.status === 'fulfilled' ? deposits.value : null,
    beneficiaries: beneficiaries.status === 'fulfilled' ? beneficiaries.value : null,
    cards: cards.status === 'fulfilled' ? cards.value : null,
    activity: activity.status === 'fulfilled' ? activity.value : null,
    account: account.status === 'fulfilled' ? account.value : null,
    errors: results
      .map((result, index) => labelledError(labels[index], result))
      .filter(Boolean)
  };
}
