import { useState } from 'react';
import { Button, Card, Col, Form, Input, Row, Select, Statistic, Table, Tabs, Tag, Typography } from 'antd';
import { CheckCircleOutlined, CloseCircleOutlined, PlusOutlined } from '@ant-design/icons';
import ResponsiveDrawer from '../components/ResponsiveDrawer';
import { money } from '../utils/formatters';

const statusColor = {
  Approved: 'green',
  Pending: 'gold',
  Overdue: 'red',
  Scheduled: 'blue',
  Rejected: 'red',
  Submitted: 'geekblue'
};

export default function SpendPage({ approvals, bills, claims, onApprovalDecision, onNewClaim }) {
  const [newClaimOpen, setNewClaimOpen] = useState(false);
  const [form] = Form.useForm();

  const approvalColumns = [
    { title: 'Request', dataIndex: 'title', render: (_, row) => <div><Typography.Text strong>{row.title}</Typography.Text><Typography.Paragraph type="secondary" className="table-subtitle">Requested by {row.requester} · {row.date}</Typography.Paragraph></div> },
    { title: 'Category', dataIndex: 'category', responsive: ['md'] },
    { title: 'Amount', dataIndex: 'amount', align: 'right', render: (value, row) => <Typography.Text strong>{money(value, row.currency)}</Typography.Text> },
    { title: 'Actions', align: 'right', render: (_, row) => <div className="table-actions"><Button danger icon={<CloseCircleOutlined />} onClick={() => onApprovalDecision(row.id, 'rejected')}>Reject</Button><Button type="primary" icon={<CheckCircleOutlined />} onClick={() => onApprovalDecision(row.id, 'approved')}>Approve</Button></div> }
  ];

  const billColumns = [
    { title: 'Vendor', dataIndex: 'vendor', render: (_, row) => <div><Typography.Text strong>{row.vendor}</Typography.Text><Typography.Paragraph type="secondary" className="table-subtitle">Due {row.dueDate}</Typography.Paragraph></div> },
    { title: 'Status', dataIndex: 'status', render: (value) => <Tag color={statusColor[value]}>{value}</Tag> },
    { title: 'Amount', dataIndex: 'amount', align: 'right', render: (value, row) => <Typography.Text strong>{money(value, row.currency)}</Typography.Text> }
  ];

  const claimColumns = [
    { title: 'Claim', dataIndex: 'title', render: (_, row) => <div><Typography.Text strong>{row.title}</Typography.Text><Typography.Paragraph type="secondary" className="table-subtitle">{row.category} · {row.date}</Typography.Paragraph></div> },
    { title: 'Status', dataIndex: 'status', render: (value) => <Tag color={statusColor[value]}>{value}</Tag> },
    { title: 'Amount', dataIndex: 'amount', align: 'right', render: (value, row) => <Typography.Text strong>{money(value, row.currency)}</Typography.Text> }
  ];

  const items = [
    { key: 'approvals', label: `Approvals (${approvals.length})`, children: <Table rowKey="id" columns={approvalColumns} dataSource={approvals} pagination={false} className="clean-table" /> },
    { key: 'bills', label: `Bills (${bills.length})`, children: <Table rowKey="id" columns={billColumns} dataSource={bills} pagination={false} className="clean-table" /> },
    { key: 'claims', label: `Claims (${claims.length})`, children: <Table rowKey="id" columns={claimColumns} dataSource={claims} pagination={false} className="clean-table" /> }
  ];

  return (
    <div className="page-stack spend-page">
      <div className="page-topline">
        <div>
          <Typography.Title className="hero-title">Spend management</Typography.Title>
          <Typography.Paragraph className="hero-subtitle">Approve spending, manage vendor bills and submit reimbursements.</Typography.Paragraph>
        </div>
        <Button type="primary" icon={<PlusOutlined />} size="large" onClick={() => setNewClaimOpen(true)}>New claim</Button>
      </div>

      <Row gutter={[20, 20]}>
        <Col xs={24} md={8}><Card className="soft-card"><Statistic title="Pending approvals" value={approvals.length} /></Card></Col>
        <Col xs={24} md={8}><Card className="soft-card"><Statistic title="Outstanding bills" value={bills.length} /></Card></Col>
        <Col xs={24} md={8}><Card className="soft-card"><Statistic title="Claims this month" value={claims.length} /></Card></Col>
      </Row>

      <Card className="panel-card spend-tabs-card">
        <Tabs items={items} size="large" />
      </Card>

      <ResponsiveDrawer title="New claim" open={newClaimOpen} onClose={() => setNewClaimOpen(false)} footer={null}>
        <Typography.Paragraph className="drawer-intro">Submit a reimbursement claim for review.</Typography.Paragraph>
        <Form form={form} layout="vertical" initialValues={{ currency: 'USD', category: 'Travel' }} onFinish={(values) => { onNewClaim(values); setNewClaimOpen(false); }}>
          <Form.Item label="Claim title" name="title" rules={[{ required: true }]}><Input size="large" placeholder="Tokyo taxi receipts" /></Form.Item>
          <Form.Item label="Category" name="category"><Select size="large" options={['Travel', 'Office Supplies', 'Meals & Entertainment', 'Software'].map((x) => ({ label: x, value: x }))} /></Form.Item>
          <Form.Item label="Amount" name="amount" rules={[{ required: true }]}><Input size="large" placeholder="180" /></Form.Item>
          <Form.Item label="Currency" name="currency"><Select size="large" options={['USD', 'AUD', 'JPY', 'NZD'].map((x) => ({ label: x, value: x }))} /></Form.Item>
          <Button type="primary" htmlType="submit" block size="large" className="drawer-submit">Submit claim</Button>
        </Form>
      </ResponsiveDrawer>
    </div>
  );
}
