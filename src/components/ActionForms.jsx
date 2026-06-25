import { Button, Form, Input, Select, Space, Switch, Typography, Statistic } from 'antd';
import ResponsiveDrawer from './ResponsiveDrawer';
import { homeActionDefaults } from '../data/homeData';
import { walletActionDefaults } from '../data/walletData';

const currencyOptions = ['USD', 'AUD', 'EUR', 'NZD', 'JPY'].map((currency) => ({ label: currency, value: currency }));

export function AddFundsDrawer({ open, onClose, onSubmit }) {
  const [form] = Form.useForm();
  return (
    <ResponsiveDrawer title="Add funds" open={open} onClose={onClose} footer={null}>
      <Typography.Paragraph className="drawer-intro">Create bank transfer instructions for a wallet deposit.</Typography.Paragraph>
      <Form form={form} layout="vertical" initialValues={homeActionDefaults.addFunds} onFinish={async (values) => { await onSubmit(values); onClose(); }}>
        <Form.Item label="Currency" name="currency"><Select options={currencyOptions} size="large" /></Form.Item>
        <Form.Item label="Amount" name="amount" rules={[{ required: true }]}><Input size="large" /></Form.Item>
        <Form.Item label="Source bank" name="sourceBank"><Input size="large" /></Form.Item>
        <Form.Item label="Depositor name" name="depositorName"><Input size="large" /></Form.Item>
        <Button type="primary" htmlType="submit" block size="large" className="drawer-submit">Create deposit</Button>
      </Form>
    </ResponsiveDrawer>
  );
}

export function ConvertDrawer({ open, onClose, onSubmit, defaults = homeActionDefaults.convert, title = 'Convert balances', subtitle = 'Preview the exchange rate before confirming.' }) {
  const [form] = Form.useForm();
  const amount = Form.useWatch('amount', form) || defaults.amount;
  const to = Form.useWatch('to', form) || defaults.to;
  const rate = Number(defaults.rate || 1.53);
  const receive = (Number(amount) || 0) * rate;
  return (
    <ResponsiveDrawer title={title} open={open} onClose={onClose} footer={null}>
      <Typography.Paragraph className="drawer-intro">{subtitle}</Typography.Paragraph>
      <Form form={form} layout="vertical" initialValues={defaults} onFinish={async (values) => { await onSubmit({ ...values, rate }); onClose(); }}>
        <Form.Item label="From" name="from"><Select options={currencyOptions} size="large" /></Form.Item>
        <Form.Item label="To" name="to"><Select options={currencyOptions} size="large" /></Form.Item>
        <Form.Item label="Amount" name="amount" rules={[{ required: true }]}><Input size="large" /></Form.Item>
        <div className="quote-card">
          <Typography.Text className="quote-label">Indicative receive</Typography.Text>
          <Statistic value={receive} precision={2} suffix={to} valueStyle={{ fontWeight: 800 }} />
          <Typography.Text type="secondary">1 USD = {rate.toFixed(4)} AUD</Typography.Text>
        </div>
        <Space className="drawer-actions" direction="vertical" size={12}>
          <Button>Get quote</Button>
          <Button type="primary" htmlType="submit" block size="large" className="drawer-submit">Confirm conversion</Button>
        </Space>
      </Form>
    </ResponsiveDrawer>
  );
}

export function TransferDrawer({ open, onClose, onSubmit }) {
  const [form] = Form.useForm();
  return (
    <ResponsiveDrawer title="NZ One user transfer" open={open} onClose={onClose} footer={null}>
      <Typography.Paragraph className="drawer-intro">Send funds to another NZ One user by email. Daily KYC transfer limits are enforced by the API.</Typography.Paragraph>
      <Form form={form} layout="vertical" initialValues={homeActionDefaults.transfer} onFinish={async (values) => { await onSubmit(values); onClose(); }}>
        <Form.Item label="From balance" name="fromBalance"><Select options={currencyOptions} size="large" /></Form.Item>
        <Form.Item label="Recipient NZ One email" name="recipientEmail" rules={[{ required: true }]}><Input size="large" /></Form.Item>
        <Form.Item label="Amount" name="amount" rules={[{ required: true }]}><Input size="large" /></Form.Item>
        <Form.Item label="Purpose" name="purpose"><Input size="large" /></Form.Item>
        <Button type="primary" htmlType="submit" block size="large" className="drawer-submit">Submit transfer</Button>
      </Form>
    </ResponsiveDrawer>
  );
}

export function CreateCardDrawer({ open, onClose, onSubmit }) {
  const [form] = Form.useForm();
  return (
    <ResponsiveDrawer title="Create card" open={open} onClose={onClose} footer={null}>
      <Typography.Paragraph className="drawer-intro">Issue a card linked to a wallet.</Typography.Paragraph>
      <Form form={form} layout="vertical" initialValues={{ ...homeActionDefaults.createCard, cardName: 'Team spend card' }} onFinish={async (values) => { await onSubmit(values); onClose(); }}>
        <Form.Item label="Card name" name="cardName"><Input size="large" /></Form.Item>
        <Form.Item label="Card holder" name="cardHolder"><Input size="large" /></Form.Item>
        <Form.Item label="Currency" name="currency"><Select options={currencyOptions} size="large" /></Form.Item>
        <Form.Item label="Monthly limit" name="monthlyLimit" rules={[{ required: true }]}><Input size="large" /></Form.Item>
        <Form.Item label="Virtual card" name="virtualCard" valuePropName="checked"><Switch /></Form.Item>
        <Button type="primary" htmlType="submit" block size="large" className="drawer-submit">Issue card</Button>
      </Form>
    </ResponsiveDrawer>
  );
}

export function AddBeneficiaryDrawer({ open, onClose, onSubmit }) {
  const [form] = Form.useForm();
  return (
    <ResponsiveDrawer title="Add bank beneficiary" open={open} onClose={onClose} width={560} footer={null}>
      <Typography.Paragraph className="drawer-intro">Save a verified beneficiary for wallet withdrawals and review.</Typography.Paragraph>
      <Form form={form} layout="vertical" initialValues={walletActionDefaults.addBeneficiary} onFinish={async (values) => { await onSubmit(values); onClose(); }}>
        <Form.Item label="Currency" name="currency"><Select options={currencyOptions} size="large" /></Form.Item>
        <Form.Item label="Beneficiary name" name="beneficiaryName" rules={[{ required: true }]}><Input size="large" /></Form.Item>
        <Form.Item label="Bank name" name="bankName"><Input size="large" /></Form.Item>
        <Form.Item label="Account name" name="accountName"><Input size="large" /></Form.Item>
        <Form.Item label="Account number" name="accountNumber"><Input size="large" /></Form.Item>
        <Form.Item label="Routing code" name="routingCode"><Input size="large" /></Form.Item>
        <Form.Item label="Country" name="country"><Input size="large" /></Form.Item>
        <Button type="primary" htmlType="submit" block size="large" className="drawer-submit">Save beneficiary</Button>
      </Form>
    </ResponsiveDrawer>
  );
}

export function WithdrawDrawer({ open, onClose, onSubmit, beneficiaries = [] }) {
  const [form] = Form.useForm();
  const beneficiaryOptions = beneficiaries.map((item) => ({ label: item.name, value: item.id }));
  return (
    <ResponsiveDrawer title="Create withdrawal" open={open} onClose={onClose} width={560} footer={null}>
      <Typography.Paragraph className="drawer-intro">Debit an active wallet and route it through the backend withdrawal review flow with KYC daily limit checks.</Typography.Paragraph>
      <Form form={form} layout="vertical" initialValues={walletActionDefaults.withdraw} onFinish={async (values) => { await onSubmit(values); onClose(); }}>
        <Form.Item label="Currency" name="currency"><Select options={currencyOptions} size="large" /></Form.Item>
        <Form.Item label="Beneficiary" name="beneficiaryId"><Select options={beneficiaryOptions} size="large" /></Form.Item>
        <Form.Item label="Amount" name="amount" rules={[{ required: true }]}><Input size="large" /></Form.Item>
        <Button type="primary" htmlType="submit" block size="large" className="drawer-submit">Create withdrawal</Button>
      </Form>
    </ResponsiveDrawer>
  );
}
