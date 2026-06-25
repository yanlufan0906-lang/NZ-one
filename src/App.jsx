import { useCallback, useEffect, useMemo, useState } from 'react';
import { Alert, ConfigProvider, App as AntApp, theme } from 'antd';
import AppLayout from './components/AppLayout';
import LoginPage from './pages/LoginPage';
import HomePage from './pages/HomePage';
import WalletPage from './pages/WalletPage';
import CardsPage from './pages/CardsPage';
import SpendPage from './pages/SpendPage';
import AccountPage from './pages/AccountPage';
import { homeRecentActivity, homeSummary } from './data/homeData';
import { wallets as initialWallets, optionalWallets, bankDeposits as initialDeposits, bankBeneficiaries as initialBeneficiaries } from './data/walletData';
import { cards as initialCards } from './data/cardsData';
import { approvals as initialApprovals, bills as initialBills, claims as initialClaims } from './data/spendData';
import { userProfile as defaultUserProfile } from './data/userData';
import { kycItems as defaultKycItems, kycSummary as defaultKycSummary, securitySettings as defaultSecuritySettings } from './data/accountData';
import { uid } from './utils/formatters';
import { clearAuth, enterDemoMode, getApiBaseUrl, getStoredAuth, isAuthenticated, isDemoMode } from './services/apiClient';
import {
  createBeneficiary,
  createCard,
  createDepositIntent,
  createInternalTransfer,
  createWithdrawal,
  enableWallet,
  executeFxConversion,
  freezeCard,
  loadCards,
  loadCustomerPortalData,
  loadDeposits,
  loadWallets,
  loginCustomer,
  logoutCustomer,
  registerCustomerByEmail,
  requestPasswordReset,
  setCardOnlinePayments
} from './services/customerApi';
import { mapUser } from './services/apiAdapters';

const pageMap = {
  home: HomePage,
  wallet: WalletPage,
  cards: CardsPage,
  spend: SpendPage,
  account: AccountPage
};

function buildDemoDeposit(form, amount) {
  return {
    id: uid('dep'),
    currency: form.currency,
    status: 'Matched',
    amount,
    reference: `DEP-${form.currency}-${Math.random().toString(36).slice(2, 10).toUpperCase()}`,
    bank: form.sourceBank || 'Auckland Business Bank',
    account: '021000021 / 987654321'
  };
}

function getApiWarning(errors = []) {
  if (!errors.length) return null;
  return `Some API calls did not return data, so the portal is keeping the last available data or demo fallback. API base URL: ${getApiBaseUrl()}. First error: ${errors[0]}`;
}

export default function App() {
  const [isLoggedIn, setIsLoggedIn] = useState(() => isAuthenticated());
  const [activePage, setActivePage] = useState('home');
  const [isLoadingData, setIsLoadingData] = useState(false);
  const [apiErrors, setApiErrors] = useState([]);
  const [summary, setSummary] = useState(homeSummary);
  const [recentActivity, setRecentActivity] = useState(homeRecentActivity);
  const [wallets, setWallets] = useState(initialWallets);
  const [deposits, setDeposits] = useState(initialDeposits);
  const [beneficiaries, setBeneficiaries] = useState(initialBeneficiaries);
  const [cards, setCards] = useState(initialCards);
  const [approvals, setApprovals] = useState(initialApprovals);
  const [bills, setBills] = useState(initialBills);
  const [claims, setClaims] = useState(initialClaims);
  const [userProfile, setUserProfile] = useState(() => {
    const authUser = getStoredAuth()?.user;
    return authUser ? { ...defaultUserProfile, ...mapUser(authUser) } : defaultUserProfile;
  });
  const [kycSummary, setKycSummary] = useState(defaultKycSummary);
  const [kycItems, setKycItems] = useState(defaultKycItems);
  const [securitySettings, setSecuritySettings] = useState(defaultSecuritySettings);

  const totalBalance = useMemo(() => wallets.reduce((sum, wallet) => sum + Number(wallet.available || 0), 0), [wallets]);

  const addActivity = useCallback((activity) => {
    setRecentActivity((items) => [{ id: uid('activity'), ...activity }, ...items].slice(0, 8));
  }, []);

  const updateWallet = (currency, updater) => {
    setWallets((items) => items.map((wallet) => wallet.currency === currency ? { ...wallet, ...updater(wallet) } : wallet));
  };

  const refreshPortalData = useCallback(async () => {
    if (!getStoredAuth()?.accessToken) {
      if (isDemoMode()) {
        setApiErrors([`Demo fallback is active because no API access token is stored. API base URL: ${getApiBaseUrl()}`]);
      }
      return;
    }

    setIsLoadingData(true);
    try {
      const data = await loadCustomerPortalData();

      if (data.dashboard) setSummary((value) => ({ ...value, ...data.dashboard }));
      if (data.wallets !== null) setWallets(data.wallets);
      if (data.deposits !== null) setDeposits(data.deposits);
      if (data.beneficiaries !== null) setBeneficiaries(data.beneficiaries);
      if (data.cards !== null) setCards(data.cards);
      if (data.activity !== null) setRecentActivity(data.activity);
      if (data.account) {
        setUserProfile((value) => ({ ...value, ...data.account.userProfile }));
        setKycSummary(data.account.kycSummary);
        setKycItems(data.account.kycItems);
        setSecuritySettings(data.account.securitySettings);
      }

      setApiErrors(data.errors || []);
    } catch (error) {
      setApiErrors([error.message || 'Unable to refresh customer portal data.']);
    } finally {
      setIsLoadingData(false);
    }
  }, []);

  useEffect(() => {
    if (isLoggedIn) refreshPortalData();
  }, [isLoggedIn, refreshPortalData]);

  const login = async (credentials) => {
    try {
      const auth = await loginCustomer(credentials);
      setUserProfile((value) => ({ ...value, ...mapUser(auth.user) }));
      setIsLoggedIn(true);
      setActivePage('home');
      setApiErrors([]);
    } catch (error) {
      // Keep demo behaviour only when the backend is unreachable.
      // Real API validation errors such as 400/401 are still shown on the login form.
      if (error?.status && error.status !== 0) throw error;
      enterDemoMode();
      setIsLoggedIn(true);
      setActivePage('home');
      setApiErrors([error.message || 'Backend is not reachable. Demo data is shown.']);
    }
  };


  const register = async (values) => {
    await registerCustomerByEmail(values);
  };

  const resetPassword = async (values) => {
    await requestPasswordReset(values);
  };

  const logout = async () => {
    try {
      if (getStoredAuth()?.accessToken) await logoutCustomer();
    } catch {
      clearAuth();
    } finally {
      clearAuth();
      setIsLoggedIn(false);
    }
  };

  const handleAddFunds = async (form) => {
    const amount = Number(form.amount) || 0;
    let deposit;
    try {
      deposit = await createDepositIntent(form);
      const latestDeposits = await loadDeposits().catch(() => null);
      if (latestDeposits) setDeposits(latestDeposits);
      const latestWallets = await loadWallets().catch(() => null);
      if (latestWallets?.length) setWallets(latestWallets);
      setApiErrors([]);
    } catch (error) {
      deposit = buildDemoDeposit(form, amount);
      updateWallet(form.currency, (wallet) => ({ available: Number(wallet.available || 0) + amount }));
      setSummary((value) => ({ ...value, totalBalance: value.totalBalance + amount }));
      setDeposits((items) => [deposit, ...items]);
      setApiErrors([error.message || 'Create deposit API failed; demo state was updated locally.']);
    }

    addActivity({
      type: 'deposit',
      title: 'Bank transfer deposit created',
      subtitle: `${deposit.bank || 'Bank transfer'} | ${deposit.reference || 'Deposit'} · just now`,
      amount,
      currency: form.currency,
      status: deposit.status || 'Submitted'
    });
  };

  const handleConvert = async (form) => {
    const amount = Number(form.amount) || 0;
    const rate = Number(form.rate) || 1.53;
    const receiveAmount = amount * rate;

    try {
      await executeFxConversion(form);
      const latestWallets = await loadWallets().catch(() => null);
      if (latestWallets?.length) setWallets(latestWallets);
      setApiErrors([]);
    } catch (error) {
      updateWallet(form.from, (wallet) => ({ available: Math.max(Number(wallet.available || 0) - amount, 0) }));
      updateWallet(form.to, (wallet) => ({ available: Number(wallet.available || 0) + receiveAmount }));
      setApiErrors([error.message || 'FX conversion API failed; demo state was updated locally.']);
    }

    addActivity({
      type: 'fx',
      title: `${form.from} to ${form.to} conversion`,
      subtitle: `Rate ${rate.toFixed(4)} · just now`,
      amount: receiveAmount,
      currency: form.to,
      status: 'Completed'
    });
  };

  const handleTransfer = async (form) => {
    const amount = Number(form.amount) || 0;
    const currency = form.fromBalance || form.currency || 'NZD';

    try {
      await createInternalTransfer(form);
      const latestWallets = await loadWallets().catch(() => null);
      if (latestWallets?.length) setWallets(latestWallets);
      setApiErrors([]);
    } catch (error) {
      updateWallet(currency, (wallet) => ({ available: Math.max(Number(wallet.available || 0) - amount, 0) }));
      setSummary((value) => ({ ...value, totalBalance: Math.max(value.totalBalance - amount, 0) }));
      setApiErrors([error.message || 'Internal transfer API failed; demo state was updated locally.']);
    }

    addActivity({
      type: 'transfer',
      title: 'NZ One user transfer sent',
      subtitle: `${form.recipientEmail || 'recipient'} · ${form.purpose || 'Transfer'} · just now`,
      amount: -amount,
      currency,
      status: 'Submitted'
    });
  };

  const handleCreateCard = async (form) => {
    const limit = Number(form.monthlyLimit) || 0;
    let newCard;

    try {
      newCard = await createCard(form);
      const latestCards = await loadCards().catch(() => null);
      if (latestCards) setCards(latestCards);
      setApiErrors([]);
    } catch (error) {
      newCard = {
        id: uid('card'),
        name: form.cardName || (form.virtualCard ? 'Virtual spend card' : 'Team card'),
        holder: form.cardHolder || userProfile.name,
        number: `${Math.floor(4000 + Math.random() * 5000)} **** **** ${Math.floor(1000 + Math.random() * 8999)}`,
        last4: String(Math.floor(1000 + Math.random() * 8999)),
        type: form.virtualCard ? 'Virtual Card' : 'Physical Card',
        currency: form.currency || 'NZD',
        monthlyLimit: limit,
        spentThisMonth: 0,
        remaining: limit,
        onlinePayments: true,
        status: 'Active',
        theme: 'dark'
      };
      setCards((items) => [newCard, ...items]);
      setSummary((value) => ({ ...value, cardCount: value.cardCount + 1 }));
      setApiErrors([error.message || 'Create card API failed; demo state was updated locally.']);
    }

    addActivity({
      type: 'card',
      title: 'New card issued',
      subtitle: `${newCard.name} · ${newCard.type} · just now`,
      amount: 0,
      currency: newCard.currency,
      status: newCard.status || 'Active'
    });
  };

  const handleEnableWallet = async () => {
    const enabledIds = new Set(wallets.map((wallet) => wallet.id));
    const nextWallet = optionalWallets.find((wallet) => !enabledIds.has(wallet.id));
    if (!nextWallet) return false;

    try {
      await enableWallet(nextWallet.currency);
      const latestWallets = await loadWallets().catch(() => null);
      if (latestWallets?.length) setWallets(latestWallets);
      setApiErrors([]);
    } catch (error) {
      setWallets((items) => [...items, nextWallet]);
      setApiErrors([error.message || 'Enable wallet API failed; demo state was updated locally.']);
    }

    addActivity({
      type: 'wallet',
      title: `${nextWallet.currency} wallet enabled`,
      subtitle: `${nextWallet.country} · just now`,
      amount: 0,
      currency: nextWallet.currency,
      status: 'Enabled'
    });
    return true;
  };

  const handleAddBeneficiary = async (form) => {
    let newBeneficiary;
    try {
      newBeneficiary = await createBeneficiary(form);
      setBeneficiaries((items) => [newBeneficiary, ...items.filter((item) => item.id !== newBeneficiary.id)]);
      setApiErrors([]);
    } catch (error) {
      newBeneficiary = {
        id: uid('ben'),
        currency: form.currency,
        name: form.beneficiaryName,
        bankName: form.bankName,
        accountName: form.accountName,
        accountNumber: form.accountNumber,
        routingCode: form.routingCode,
        country: form.country
      };
      setBeneficiaries((items) => [newBeneficiary, ...items]);
      setApiErrors([error.message || 'Create beneficiary API failed; demo state was updated locally.']);
    }

    addActivity({
      type: 'beneficiary',
      title: 'Beneficiary saved',
      subtitle: `${newBeneficiary.name} · ${newBeneficiary.bankName || form.bankName || 'Bank'} · just now`,
      amount: 0,
      currency: newBeneficiary.currency,
      status: 'Saved'
    });
    return newBeneficiary;
  };

  const handleWithdraw = async (form) => {
    const amount = Number(form.amount) || 0;
    const beneficiary = beneficiaries.find((item) => item.id === form.beneficiaryId);
    try {
      await createWithdrawal(form);
      const latestWallets = await loadWallets().catch(() => null);
      if (latestWallets?.length) setWallets(latestWallets);
      setApiErrors([]);
    } catch (error) {
      updateWallet(form.currency, (wallet) => ({ available: Math.max(Number(wallet.available || 0) - amount, 0) }));
      setApiErrors([error.message || 'Withdrawal API failed; demo state was updated locally.']);
    }

    addActivity({
      type: 'withdrawal',
      title: 'Withdrawal submitted',
      subtitle: `${beneficiary?.name || 'Beneficiary'} · under review · just now`,
      amount: -amount,
      currency: form.currency,
      status: 'Pending'
    });
  };

  const handleToggleCardOnline = async (cardId, enabled) => {
    const previous = cards;
    setCards((items) => items.map((card) => card.id === cardId ? { ...card, onlinePayments: enabled } : card));
    try {
      await setCardOnlinePayments(cardId, enabled);
      setApiErrors([]);
    } catch (error) {
      setCards(previous.map((card) => card.id === cardId ? { ...card, onlinePayments: enabled } : card));
      setApiErrors([error.message || 'Card online-payment API failed; UI state was updated locally.']);
    }
  };

  const handleToggleFreeze = async (cardId) => {
    const card = cards.find((item) => item.id === cardId);
    const willFreeze = card?.status !== 'Frozen';
    setCards((items) => items.map((item) => item.id === cardId ? { ...item, status: willFreeze ? 'Frozen' : 'Active' } : item));
    try {
      await freezeCard(cardId, willFreeze);
      setApiErrors([]);
    } catch (error) {
      setApiErrors([error.message || 'Card freeze API failed; UI state was updated locally.']);
    }
  };

  const handleApprovalDecision = (id, decision) => {
    const item = approvals.find((approval) => approval.id === id);
    setApprovals((items) => items.filter((approval) => approval.id !== id));
    if (item) {
      setClaims((items) => [{
        id: uid('claim'),
        title: item.title,
        category: item.category,
        date: item.date,
        amount: item.amount,
        currency: item.currency,
        status: decision === 'approved' ? 'Approved' : 'Rejected'
      }, ...items]);
    }
  };

  const handleNewClaim = (form) => {
    setClaims((items) => [{
      id: uid('claim'),
      title: form.title,
      category: form.category,
      date: new Date().toISOString().slice(0, 10),
      amount: Number(form.amount) || 0,
      currency: form.currency || 'NZD',
      status: 'Submitted'
    }, ...items]);
  };

  const warning = getApiWarning(apiErrors);

  if (!isLoggedIn) {
    return (
      <ConfigProvider theme={{ token: { colorPrimary: '#1677ff', borderRadius: 14, fontFamily: 'Inter, ui-sans-serif, system-ui, -apple-system, BlinkMacSystemFont, Segoe UI, sans-serif' } }}>
        <AntApp>
          <LoginPage onLogin={login} onRegister={register} onPasswordReset={resetPassword} apiBaseUrl={getApiBaseUrl()} />
        </AntApp>
      </ConfigProvider>
    );
  }

  const Page = pageMap[activePage] || HomePage;
  const pageProps = {
    navigate: setActivePage,
    summary,
    totalBalance,
    recentActivity,
    wallets,
    deposits,
    beneficiaries,
    cards,
    approvals,
    bills,
    claims,
    userProfile,
    kycSummary,
    kycItems,
    securitySettings,
    isLoadingData,
    onAddFunds: handleAddFunds,
    onConvert: handleConvert,
    onTransfer: handleTransfer,
    onCreateCard: handleCreateCard,
    onEnableWallet: handleEnableWallet,
    onAddBeneficiary: handleAddBeneficiary,
    onWithdraw: handleWithdraw,
    onToggleCardOnline: handleToggleCardOnline,
    onToggleFreeze: handleToggleFreeze,
    onApprovalDecision: handleApprovalDecision,
    onNewClaim: handleNewClaim
  };

  return (
    <ConfigProvider
      theme={{
        algorithm: theme.defaultAlgorithm,
        token: {
          colorPrimary: '#1677ff',
          colorSuccess: '#0aa34f',
          colorWarning: '#f59e0b',
          colorError: '#ef4444',
          colorText: '#0f172a',
          colorTextSecondary: '#475569',
          colorBgLayout: '#f6f8fb',
          borderRadius: 16,
          fontFamily: 'Inter, ui-sans-serif, system-ui, -apple-system, BlinkMacSystemFont, Segoe UI, sans-serif'
        },
        components: {
          Card: { borderRadiusLG: 22, paddingLG: 28 },
          Button: { borderRadius: 12, controlHeight: 42 },
          Input: { borderRadius: 12, controlHeight: 44 },
          Select: { borderRadius: 12, controlHeight: 44 },
          Menu: { itemBorderRadius: 12 }
        }
      }}
    >
      <AntApp>
        <AppLayout activePage={activePage} setActivePage={setActivePage} onLogout={logout} userProfile={userProfile}>
          {warning && <Alert type="warning" showIcon message="API fallback mode" description={warning} className="api-alert" />}
          <Page {...pageProps} />
        </AppLayout>
      </AntApp>
    </ConfigProvider>
  );
}
