import { useState } from 'react';
import { Button, Card, Col, Grid, List, Progress, Row, Space, Statistic, Tag, Typography } from 'antd';
import {
  BankOutlined,
  CreditCardOutlined,
  DollarOutlined,
  FileTextOutlined,
  PlusOutlined,
  RiseOutlined,
  SwapOutlined,
  ArrowRightOutlined,
  BellOutlined
} from '@ant-design/icons';
import { userProfile as defaultUserProfile } from '../data/userData';
import { homeQuickActions } from '../data/homeData';
import { money, number, signedMoney } from '../utils/formatters';
import { AddFundsDrawer, ConvertDrawer, TransferDrawer, CreateCardDrawer } from '../components/ActionForms';

const actionIcon = {
  'add-funds': <PlusOutlined />,
  convert: <SwapOutlined />,
  transfer: <ArrowRightOutlined />,
  'create-card': <CreditCardOutlined />
};

export default function HomePage({ summary, totalBalance, recentActivity, onAddFunds, onConvert, onTransfer, onCreateCard, navigate, userProfile = defaultUserProfile }) {
  const screens = Grid.useBreakpoint();
  const [drawer, setDrawer] = useState(null);

  const handleAction = (id) => setDrawer(id);

  return (
    <div className="page-stack home-page">
      <div className="home-hero">
        <div className="home-hero-copy">
          <Typography.Text className="eyebrow">{userProfile.companyDisplay}</Typography.Text>
          <Typography.Title className="hero-title">Welcome back, {userProfile.firstName}</Typography.Title>
          <Typography.Paragraph className="hero-subtitle">Your wallets, spend controls, deposits and cards are ready to manage.</Typography.Paragraph>
          <Space wrap>
            <Tag color="blue">{summary.pendingApprovals} approvals pending</Tag>
            <Tag color="green">KYC {summary.kycCompleted}/{summary.kycTotal}</Tag>
          </Space>
        </div>
        <Button icon={<BellOutlined />} shape="circle" size="large" />
      </div>

      <Row gutter={[24, 24]} align="stretch">
        <Col xs={24} xl={14}>
          <Card className="treasury-card" bordered={false}>
            <Tag className="treasury-pill">Treasury overview</Tag>
            <Typography.Title level={1} className="treasury-balance">{money(totalBalance || summary.totalBalance, 'USD', true)}</Typography.Title>
            <Typography.Paragraph className="treasury-text">Available balance across {summary.walletCount} wallets</Typography.Paragraph>
            <Row gutter={[18, 18]} className="treasury-metrics">
              <Col xs={8}><Typography.Text>Yield</Typography.Text><strong>{money(summary.yieldAmount, 'USD', true)}</strong></Col>
              <Col xs={8}><Typography.Text>Cards</Typography.Text><strong>{summary.cardCount}</strong></Col>
              <Col xs={8}><Typography.Text>KYC</Typography.Text><strong>{summary.kycCompleted}/{summary.kycTotal}</strong></Col>
            </Row>
          </Card>
        </Col>
        <Col xs={24} xl={10}>
          <Row gutter={[18, 18]} className="home-stat-grid">
            <Col xs={24} sm={8} xl={24}>
              <Card className="soft-card compact-stat"><Statistic title="Total balance" value={totalBalance || summary.totalBalance} prefix="$" precision={0} /><Tag color="green">+12.5% this month</Tag></Card>
            </Col>
            <Col xs={12} sm={8} xl={12}>
              <Card className="soft-card compact-stat"><Statistic title="Frozen cards" value={summary.frozenCards} prefix={<CreditCardOutlined />} /><Button type="link" onClick={() => navigate('cards')}>Review cards</Button></Card>
            </Col>
            <Col xs={12} sm={8} xl={12}>
              <Card className="soft-card compact-stat"><Statistic title="Outstanding bills" value={summary.outstandingBills} prefix={<FileTextOutlined />} /><Button type="link" onClick={() => navigate('spend')}>View bills</Button></Card>
            </Col>
          </Row>
        </Col>
      </Row>

      <Card className="panel-card" title="Quick actions" extra={<Typography.Text type="secondary">{summary.pendingApprovals} approvals pending</Typography.Text>}>
        <Row gutter={[18, 18]}>
          {homeQuickActions.map((action) => (
            <Col xs={12} md={6} key={action.id}>
              <Button className="action-tile" onClick={() => handleAction(action.id)}>
                <span className="action-icon">{actionIcon[action.id]}</span>
                <span>{action.label}</span>
              </Button>
            </Col>
          ))}
        </Row>
      </Card>

      <Row gutter={[24, 24]}>
        <Col xs={24} lg={10}>
          <Card className="panel-card" title="Operations pulse">
            <Row gutter={[16, 16]}>
              <Col xs={12}>
                <Card className="pulse-card" bordered={false}>
                  <FileTextOutlined className="pulse-icon warning" />
                  <Typography.Title level={2}>{summary.outstandingBills}</Typography.Title>
                  <Typography.Text>Due in 2-5 days</Typography.Text>
                </Card>
              </Col>
              <Col xs={12}>
                <Card className="pulse-card" bordered={false}>
                  <BankOutlined className="pulse-icon success" />
                  <Typography.Title level={2}>{summary.frozenCards}</Typography.Title>
                  <Typography.Text>Frozen cards</Typography.Text>
                </Card>
              </Col>
            </Row>
          </Card>
        </Col>
        <Col xs={24} lg={14}>
          <Card className="panel-card" title="Recent activity" extra={screens.md && <Button type="link">Updated</Button>}>
            <List
              itemLayout="horizontal"
              dataSource={recentActivity}
              renderItem={(item) => (
                <List.Item className="activity-row">
                  <List.Item.Meta
                    avatar={<div className={`activity-icon ${item.type}`}><RiseOutlined /></div>}
                    title={<Typography.Text strong>{item.title}</Typography.Text>}
                    description={item.subtitle}
                  />
                  <div className="activity-amount">
                    <Typography.Text strong className={item.amount >= 0 ? 'positive' : 'negative'}>{signedMoney(item.amount, item.currency)}</Typography.Text>
                    <Typography.Text type="secondary">{item.status}</Typography.Text>
                  </div>
                </List.Item>
              )}
            />
          </Card>
        </Col>
      </Row>

      <AddFundsDrawer open={drawer === 'add-funds'} onClose={() => setDrawer(null)} onSubmit={onAddFunds} />
      <ConvertDrawer open={drawer === 'convert'} onClose={() => setDrawer(null)} onSubmit={onConvert} />
      <TransferDrawer open={drawer === 'transfer'} onClose={() => setDrawer(null)} onSubmit={onTransfer} />
      <CreateCardDrawer open={drawer === 'create-card'} onClose={() => setDrawer(null)} onSubmit={onCreateCard} />
    </div>
  );
}
