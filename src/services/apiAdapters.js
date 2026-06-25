const currencyCountry = {
  NZD: 'New Zealand',
  AUD: 'Australia',
  USD: 'United States',
  EUR: 'Eurozone',
  GBP: 'United Kingdom',
  JPY: 'Japan',
  CNY: 'China'
};

const titleCase = (value = '') => String(value)
  .replace(/[_-]+/g, ' ')
  .replace(/\b\w/g, (char) => char.toUpperCase());

const firstDefined = (...values) => values.find((value) => value !== undefined && value !== null);

export function unwrapList(payload, keys = []) {
  if (Array.isArray(payload)) return payload;
  if (!payload || typeof payload !== 'object') return [];

  for (const key of keys) {
    if (Array.isArray(payload[key])) return payload[key];
  }

  for (const key of ['items', 'data', 'results', 'records', 'wallets', 'balances', 'cards', 'deposits', 'beneficiaries', 'transactions', 'sessions', 'documents']) {
    if (Array.isArray(payload[key])) return payload[key];
  }

  return [];
}

export function unwrapObject(payload, keys = []) {
  if (!payload || typeof payload !== 'object') return {};
  for (const key of keys) {
    if (payload[key] && typeof payload[key] === 'object' && !Array.isArray(payload[key])) return payload[key];
  }
  return payload;
}

export function toNumber(value, fallback = 0) {
  const numericValue = Number(value);
  return Number.isFinite(numericValue) ? numericValue : fallback;
}

export function mapUser(raw = {}) {
  const user = unwrapObject(raw, ['user', 'profile']);
  const email = firstDefined(user.email, user.email_address, 'customer@example.com');
  const firstName = firstDefined(user.first_name, user.firstName, user.given_name, String(email).split('@')[0]);
  const lastName = firstDefined(user.last_name, user.lastName, user.family_name, '');
  const fullName = firstDefined(user.full_name, user.name, `${firstName} ${lastName}`.trim(), email);
  const company = firstDefined(user.company, user.company_name, user.business_name, user.trading_name, 'NZ One');

  return {
    name: fullName,
    firstName: String(firstName || fullName).split(' ')[0],
    email,
    role: titleCase(firstDefined(user.role, 'Customer')),
    company,
    businessUnit: firstDefined(user.business_unit, user.businessUnit, 'Customer workspace'),
    companyDisplay: firstDefined(user.company_display, user.companyDisplay, company),
    product: 'Business Fintech Platform',
    jobTitle: firstDefined(user.occupation, user.job_title, user.jobTitle, 'Customer'),
    avatarLetter: String(fullName || email || 'U').charAt(0).toUpperCase()
  };
}

export function mapDashboard(raw = {}) {
  const item = unwrapObject(raw, ['summary', 'dashboard']);
  const kycProgress = firstDefined(item.kyc_progress, item.kycProgress, item.kyc_completion_percentage);
  const kycCompleted = firstDefined(item.kyc_completed, item.kycCompleted, item.completed_kyc_steps);
  const kycTotal = firstDefined(item.kyc_total, item.kycTotal, item.total_kyc_steps);

  return {
    totalBalance: toNumber(firstDefined(item.available_balance_total, item.total_available_balance, item.total_balance, item.balance_total, item.totalBalance)),
    walletCount: toNumber(firstDefined(item.wallet_count, item.active_wallet_count, item.walletCount)),
    yieldAmount: toNumber(firstDefined(item.yield_amount, item.interest_amount, item.projected_yield, item.yieldAmount)),
    cardCount: toNumber(firstDefined(item.card_count, item.active_card_count, item.activeCards, item.cardCount)),
    kycCompleted: toNumber(firstDefined(kycCompleted, kycProgress === 100 ? 4 : 0)),
    kycTotal: toNumber(firstDefined(kycTotal, 4)),
    pendingApprovals: toNumber(firstDefined(item.pending_approvals, item.pendingApprovals, item.pending_approval_count)),
    frozenCards: toNumber(firstDefined(item.frozen_cards, item.frozenCards, item.frozen_card_count)),
    outstandingBills: toNumber(firstDefined(item.outstanding_bills, item.outstandingBills, item.outstanding_bill_count)),
    sessions: toNumber(firstDefined(item.session_count, item.sessions)),
    trustedDevices: toNumber(firstDefined(item.trusted_device_count, item.trustedDevices))
  };
}

export function mapWallet(raw = {}, index = 0) {
  const currency = String(firstDefined(raw.currency, raw.currency_code, raw.asset, 'NZD')).toUpperCase();
  const available = toNumber(firstDefined(raw.available, raw.available_balance, raw.balance, raw.current_balance, raw.ledger_balance, raw.amount));
  return {
    id: firstDefined(raw.wallet_id, raw.id, raw.account_id, currency.toLowerCase()),
    currency,
    country: firstDefined(raw.country, raw.country_name, currencyCountry[currency], currency),
    name: firstDefined(raw.name, raw.wallet_name, `${currency} Wallet`),
    available,
    yieldAmount: toNumber(firstDefined(raw.yield_amount, raw.allocated_yield, raw.interest_accrued, raw.interest_amount)),
    primary: Boolean(firstDefined(raw.primary, raw.is_primary, index === 0)),
    enabled: firstDefined(raw.enabled, raw.is_active, raw.status !== 'disabled') !== false,
    raw
  };
}

export function mergeWalletsAndBalances(walletPayload, balancePayload) {
  const wallets = unwrapList(walletPayload, ['wallets']).map(mapWallet);
  const balances = unwrapList(balancePayload, ['balances', 'wallets']).map(mapWallet);

  const byCurrency = new Map();
  [...wallets, ...balances].forEach((wallet, index) => {
    const existing = byCurrency.get(wallet.currency) || {};
    byCurrency.set(wallet.currency, { ...existing, ...wallet, primary: existing.primary ?? wallet.primary ?? index === 0 });
  });

  return Array.from(byCurrency.values()).map((wallet, index) => ({ ...wallet, primary: index === 0 ? Boolean(wallet.primary ?? true) : Boolean(wallet.primary) }));
}

export function mapDeposit(raw = {}) {
  const currency = String(firstDefined(raw.currency, raw.currency_code, 'NZD')).toUpperCase();
  const status = titleCase(firstDefined(raw.status, raw.deposit_status, 'Pending'));
  return {
    id: firstDefined(raw.deposit_id, raw.id, raw.reference, raw.deposit_reference),
    currency,
    status,
    amount: toNumber(firstDefined(raw.amount, raw.expected_amount, raw.received_amount)),
    reference: firstDefined(raw.reference, raw.deposit_reference, raw.bank_reference, raw.provider_reference, 'Deposit'),
    bank: firstDefined(raw.bank, raw.bank_name, raw.institution_name, raw.source_bank, 'Bank transfer'),
    account: firstDefined(raw.account, raw.account_number, raw.bank_account, raw.virtual_account, ''),
    raw
  };
}

export function mapBeneficiary(raw = {}) {
  const currency = String(firstDefined(raw.currency, raw.currency_code, 'NZD')).toUpperCase();
  return {
    id: firstDefined(raw.beneficiary_id, raw.id),
    currency,
    name: firstDefined(raw.name, raw.beneficiary_name, raw.account_name, raw.nickname, 'Beneficiary'),
    bankName: firstDefined(raw.bank_name, raw.bankName, raw.bank, raw.institution_name, ''),
    accountName: firstDefined(raw.account_name, raw.accountName, raw.name, ''),
    accountNumber: firstDefined(raw.account_number, raw.accountNumber, raw.iban, ''),
    routingCode: firstDefined(raw.routing_code, raw.routingCode, raw.swift_code, raw.bic, ''),
    country: firstDefined(raw.country, raw.country_code, 'NZ'),
    status: titleCase(firstDefined(raw.status, raw.verification_status, 'Saved')),
    raw
  };
}

export function mapCard(raw = {}) {
  const currency = String(firstDefined(raw.currency, raw.currency_code, 'NZD')).toUpperCase();
  const limit = toNumber(firstDefined(raw.monthlyLimit, raw.monthly_limit, raw.spend_limit, raw.limit_amount));
  const spent = toNumber(firstDefined(raw.spentThisMonth, raw.spent_this_month, raw.month_to_date_spend, raw.current_spend));
  const last4 = String(firstDefined(raw.last4, raw.last_four, raw.pan_last4, raw.card_last4, '0000'));
  const status = titleCase(firstDefined(raw.status, raw.card_status, 'Active'));
  const cardType = titleCase(firstDefined(raw.type, raw.card_type, 'virtual card'));

  return {
    id: firstDefined(raw.card_id, raw.id),
    name: firstDefined(raw.name, raw.card_name, raw.nickname, `${currency} ${cardType}`),
    holder: firstDefined(raw.holder, raw.holder_name, raw.cardholder_name, raw.user_name, 'Card holder'),
    number: firstDefined(raw.number, raw.masked_pan, raw.masked_number, `**** **** **** ${last4}`),
    last4,
    type: cardType.includes('Card') ? cardType : `${cardType} Card`,
    currency,
    monthlyLimit: limit,
    spentThisMonth: spent,
    remaining: toNumber(firstDefined(raw.remaining, raw.remaining_limit, limit - spent)),
    onlinePayments: Boolean(firstDefined(raw.onlinePayments, raw.online_payments, raw.online_payments_enabled, raw.allow_online_payments, true)),
    status,
    theme: status === 'Frozen' ? 'muted' : 'dark',
    raw
  };
}

export function mapTransactionActivity(raw = {}) {
  const amount = toNumber(firstDefined(raw.amount, raw.transaction_amount));
  const currency = String(firstDefined(raw.currency, raw.currency_code, 'NZD')).toUpperCase();
  const type = String(firstDefined(raw.type, raw.transaction_type, raw.category, raw.direction, 'transaction')).toLowerCase();
  const status = titleCase(firstDefined(raw.status, raw.transaction_status, 'Completed'));
  const createdAt = firstDefined(raw.created_at, raw.createdAt, raw.booking_date, raw.date, '');
  const counterparty = firstDefined(raw.counterparty_name, raw.merchant_name, raw.beneficiary_name, raw.recipient_email, raw.reference, 'Transaction');
  const signedAmount = String(firstDefined(raw.statement_type, raw.direction, '')).toLowerCase() === 'debit' && amount > 0 ? -amount : amount;

  return {
    id: firstDefined(raw.transaction_id, raw.id, raw.reference, `${type}-${createdAt}-${amount}`),
    type,
    title: firstDefined(raw.title, raw.description, titleCase(type)),
    subtitle: [counterparty, createdAt].filter(Boolean).join(' · '),
    amount: signedAmount,
    currency,
    status,
    raw
  };
}

export function mapKycSummary(raw = {}) {
  const item = unwrapObject(raw, ['kyc_level', 'level', 'summary']);
  const level = firstDefined(item.level_name, item.level, item.kyc_level, item.status, 'Not started');
  const progress = toNumber(firstDefined(item.progress, item.progress_percent, item.completion_percentage, item.status === 'approved' ? 100 : 50));
  return { level: titleCase(level), progress };
}

export function buildKycItems({ personalProfile, documents, selfie, addressProof } = {}) {
  const hasProfile = Boolean(personalProfile && Object.keys(personalProfile).length);
  const documentItems = unwrapList(documents, ['documents']);
  const selfieObj = unwrapObject(selfie, ['verification', 'selfie_verification']);
  const addressObj = unwrapObject(addressProof, ['proof', 'address_proof']);
  const hasDocument = documentItems.length > 0;
  const hasSelfie = Boolean(selfieObj.id || selfieObj.verification_id || selfieObj.status);
  const hasAddress = Boolean(addressObj.id || addressObj.proof_id || addressObj.status);

  const statusFor = (done, status) => {
    if (!done) return { status: 'Required', tone: 'info' };
    const normalized = String(status || 'completed').toLowerCase();
    if (['approved', 'verified', 'completed'].includes(normalized)) return { status: 'Completed', tone: 'success' };
    return { status: titleCase(status || 'In review'), tone: 'warning' };
  };

  const profileStatus = statusFor(hasProfile, personalProfile?.status);
  const addressStatus = statusFor(hasAddress, addressObj.status);
  const selfieStatus = statusFor(hasSelfie, selfieObj.status);
  const documentStatus = statusFor(hasDocument, documentItems[0]?.status);

  return [
    { id: 'personal', title: 'Personal Profile', description: hasProfile ? 'Basic information loaded from API' : 'Complete your basic information', action: hasProfile ? 'View details' : 'Start profile', ...profileStatus },
    { id: 'address', title: 'Address Proof', description: hasAddress ? 'Address evidence found' : 'Upload address evidence', action: hasAddress ? 'View details' : 'Start upload', ...addressStatus },
    { id: 'selfie', title: 'Selfie Verification', description: hasSelfie ? 'Selfie verification found' : 'Upload selfie verification', action: hasSelfie ? 'View status' : 'Start upload', ...selfieStatus },
    { id: 'document', title: 'ID Document', description: hasDocument ? `${documentItems.length} document(s) found` : "Upload passport or driver's license", action: hasDocument ? 'View documents' : 'Start upload', ...documentStatus }
  ];
}
