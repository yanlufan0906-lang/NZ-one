import { useState } from 'react';
import { App, Button, Card, Col, Divider, Grid, List, Progress, Row, Space, Statistic, Table, Tag, Typography } from 'antd';
import { PlusOutlined, ReloadOutlined, SwapOutlined, TeamOutlined, SendOutlined, WalletOutlined, CheckCircleOutlined, ClockCircleOutlined } from '@ant-design/icons';
import { walletSummary, optionalWallets, walletActionDefaults } from '../data/walletData';
import CurrencyTag from '../components/CurrencyTag';
import { money, number } from '../utils/formatters';
import { ConvertDrawer, AddBeneficiaryDrawer, WithdrawDrawer } from '../components/ActionForms';

function WalletCard({ wallet }) {
  const spendPercent = Math.min(((wallet.available || 0) / ((wallet.available || 0) + (wallet.yieldAmount || 0) || 1)) * 100, 100);
  return (
    <Card className="wallet-card-ui" bordered={false}>
      <div className="wallet-card-head">
        <Space>
          <CurrencyTag>{wallet.currency}</CurrencyTag>
          <Typography.Text className="wallet-country">{wallet.country}</Typography.Text>
        </Space>
        {wallet.primary && <Tag className="primary-tag">PRIMARY</Tag>}
      </div>
      <Typography.Title level={4}>{wallet.name}</Typography.Title>
      <Row gutter={16}>
        <Col span={12}>
          <Typography.Text type="secondary">Available</Typography.Text>
          <Typography.Title level={3} className="wallet-amount">{number(wallet.available)} {wallet.currency}</Typography.Title>
          <Typography.Text type="secondary">Spendable now</Typography.Text>
        </Col>
        <Col span={12}>
          <Typography.Text type="secondary">Yield</Typography.Text>
          <Typography.Title level={3} className="wallet-amount">{number(wallet.yieldAmount)} {wallet.currency}</Typography.Title>
          <Typography.Text type="secondary">Allocated return</Typography.Text>
        </Col>
      </Row>
      <Progress percent={Math.round(spendPercent)} showInfo={false} className="wallet-progress" />
    </Card>
  );
}

export default function WalletPage({ wallets, deposits, beneficiaries, onConvert, onEnableWallet, onAddBeneficiary, onWithdraw }) {
  const { message } = App.useApp();
  const screens = Grid.useBreakpoint();
  const [drawer, setDrawer] = useState(null);
  const [enablingWallet, setEnablingWallet] = useState(false);
  const activeCount = wallets.length;
  const allEnabled = !optionalWallets.some((item) => !wallets.find((wallet) => wallet.id === item.id));

  const handleEnable = async () => {
    setEnablingWallet(true);
    try {
      const ok = await onEnableWallet();
      message.success(ok ? 'EUR wallet enabled' : 'All currencies enabled');
    } finally {
      setEnablingWallet(false);
    }
  };

  const columns = [
    {
      title: 'Deposit',
      dataIndex: 'reference',
      render: (_, record) => (
        <Space size={12}>
          {record.status === 'Matched' ? <CheckCircleOutlined className="success-text" /> : <ClockCircleOutlined className="warning-text" />}
          <div>
            <Typography.Text strong>{record.reference}</Typography.Text>
            <Typography.Paragraph type="secondary" className="table-subtitle">{record.bank} | {record.account}</Typography.Paragraph>
          </div>
        </Space>
      )
    },
    { title: 'Currency', dataIndex: 'currency', width: 110, render: (value) => <CurrencyTag>{value}</CurrencyTag> },
    { title: 'Status', dataIndex: 'status', width: 130, render: (value) => <Tag color={value === 'Matched' ? 'green' : 'gold'}>{value}</Tag> },
    { title: 'Amount', dataIndex: 'amount', align: 'right', width: 180, render: (value, record) => <Typography.Text strong>{number(value)} {record.currency}</Typography.Text> }
  ];

  return (
    <div className="page-stack wallet-page">
      <div className="wallet-banner">
        <div>
          <Tag className="soft-pill">Wallets</Tag>
          <Typography.Title className="hero-title">{activeCount} active wallets</Typography.Title>
          <Typography.Paragraph className="hero-subtitle">{walletSummary.description}</Typography.Paragraph>
        </div>
        <Space wrap>
          <Button icon={<ReloadOutlined />} onClick={() => message.success('Wallet data refreshed')}>Reload</Button>
          <Button type="primary" icon={<PlusOutlined />} disabled={allEnabled} loading={enablingWallet} onClick={handleEnable}>{allEnabled ? 'All currencies enabled' : 'Enable EUR'}</Button>
        </Space>
      </div>

      <Card className="panel-card" title="Wallet actions">
        <Row gutter={[16, 16]}>
          <Col xs={24} sm={8}>
            <Button className="action-tile wallet-action" onClick={() => setDrawer('convert')}>
              <span className="action-icon"><SwapOutlined /></span>
              <span><strong>Convert FX</strong><small>Exchange currencies</small></span>
            </Button>
          </Col>
          <Col xs={24} sm={8}>
            <Button className="action-tile wallet-action" onClick={() => setDrawer('beneficiary')}>
              <span className="action-icon success"><TeamOutlined /></span>
              <span><strong>Add beneficiary</strong><small>New recipient</small></span>
            </Button>
          </Col>
          <Col xs={24} sm={8}>
            <Button className="action-tile wallet-action" onClick={() => setDrawer('withdraw')}>
              <span className="action-icon purple"><SendOutlined /></span>
              <span><strong>Withdraw</strong><small>Send to bank</small></span>
            </Button>
          </Col>
        </Row>
      </Card>

      <Row gutter={[22, 22]}>
        {wallets.map((wallet) => (
          <Col xs={24} md={12} xl={8} key={wallet.id}>
            <WalletCard wallet={wallet} />
          </Col>
        ))}
      </Row>

      <Card className="panel-card" title="Bank transfer deposits">
        {screens.md ? (
          <Table rowKey="id" columns={columns} dataSource={deposits} pagination={false} className="clean-table" />
        ) : (
          <List
            dataSource={deposits}
            renderItem={(item) => (
              <List.Item>
                <List.Item.Meta
                  avatar={item.status === 'Matched' ? <CheckCircleOutlined className="success-text" /> : <ClockCircleOutlined className="warning-text" />}
                  title={<Space><CurrencyTag>{item.currency}</CurrencyTag><Tag color={item.status === 'Matched' ? 'green' : 'gold'}>{item.status}</Tag></Space>}
                  description={<><Typography.Text strong>{number(item.amount)} {item.currency}</Typography.Text><br />{item.reference}<br />{item.bank} | {item.account}</>}
                />
              </List.Item>
            )}
          />
        )}
      </Card>

      <ConvertDrawer
        open={drawer === 'convert'}
        onClose={() => setDrawer(null)}
        onSubmit={onConvert}
        defaults={walletActionDefaults.convert}
        title="FX conversion"
        subtitle="Request a quote and confirm before expiry."
      />
      <AddBeneficiaryDrawer open={drawer === 'beneficiary'} onClose={() => setDrawer(null)} onSubmit={onAddBeneficiary} />
      <WithdrawDrawer open={drawer === 'withdraw'} onClose={() => setDrawer(null)} onSubmit={onWithdraw} beneficiaries={beneficiaries} />
    </div>
  );
}
