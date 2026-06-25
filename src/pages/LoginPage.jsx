import { useState } from 'react';
import { Button, Card, Form, Input, Tabs, Typography, Alert, Space, message } from 'antd';
import { LockOutlined, MailOutlined, SafetyCertificateOutlined } from '@ant-design/icons';
import BrandLogo from '../components/BrandLogo';
import { authTabs, userProfile } from '../data/userData';

export default function LoginPage({ onLogin, onRegister, onPasswordReset, apiBaseUrl }) {
  const [activeTab, setActiveTab] = useState('signin');
  const [form] = Form.useForm();
  const [createForm] = Form.useForm();
  const [resetForm] = Form.useForm();
  const [loading, setLoading] = useState(false);
  const [createLoading, setCreateLoading] = useState(false);
  const [resetLoading, setResetLoading] = useState(false);
  const [error, setError] = useState('');
  const [createInfo, setCreateInfo] = useState('');
  const [resetInfo, setResetInfo] = useState('');

  const submitLogin = async (values) => {
    setLoading(true);
    setError('');
    try {
      await onLogin(values);
    } catch (err) {
      setError(err?.message || 'Unable to sign in. Please check your API server and credentials.');
    } finally {
      setLoading(false);
    }
  };

  const submitRegister = async (values) => {
    setCreateLoading(true);
    setCreateInfo('');
    try {
      await onRegister(values);
      setCreateInfo('Registration request sent. Please check the verification email, then sign in.');
      message.success('Registration request sent');
    } catch (err) {
      setCreateInfo(err?.message || 'Unable to create account from the API.');
    } finally {
      setCreateLoading(false);
    }
  };

  const submitReset = async (values) => {
    setResetLoading(true);
    setResetInfo('');
    try {
      await onPasswordReset(values);
      setResetInfo('Password reset request sent. Please check your email.');
      message.success('Password reset request sent');
    } catch (err) {
      setResetInfo(err?.message || 'Unable to request password reset from the API.');
    } finally {
      setResetLoading(false);
    }
  };

  const items = authTabs.map((tab) => ({ key: tab.id, label: tab.label }));

  return (
    <div className="login-page">
      <div className="login-hero">
        <div className="login-brand"><BrandLogo /></div>
        <Typography.Title className="login-title">Customer finance portal</Typography.Title>
        <Typography.Paragraph className="login-copy">
          Manage wallets, cards, spend approvals and KYC verification from one secure NZ One workspace.
        </Typography.Paragraph>
      </div>

      <Card className="login-card" bordered={false}>
        <Tabs activeKey={activeTab} onChange={setActiveTab} centered items={items} className="login-tabs" />
        {apiBaseUrl && <Typography.Paragraph type="secondary" className="api-url-note">API: {apiBaseUrl}</Typography.Paragraph>}
        {activeTab === 'signin' && (
          <Form
            form={form}
            layout="vertical"
            initialValues={{ email: userProfile.email, password: 'Password123!', code: '123456' }}
            onFinish={submitLogin}
            className="login-form"
          >
            <Form.Item label="Email" name="email" rules={[{ required: true, message: 'Please enter your email' }]}>
              <Input prefix={<MailOutlined />} placeholder="you@company.com" size="large" />
            </Form.Item>
            <Form.Item label="Password" name="password" rules={[{ required: true, message: 'Please enter your password' }]}>
              <Input.Password prefix={<LockOutlined />} placeholder="Enter your password" size="large" />
            </Form.Item>
            <Form.Item label="Authenticator code" name="code">
              <Input prefix={<SafetyCertificateOutlined />} placeholder="000000 if MFA is enabled" size="large" />
            </Form.Item>
            {error ? (
              <Alert type="error" showIcon message={error} className="login-alert" />
            ) : (
              <Alert
                type="warning"
                showIcon
                message="If the local API cannot be reached, sign in opens the portal with demo fallback data. API 400/401 errors still appear here."
                className="login-alert"
              />
            )}
            <Button type="primary" htmlType="submit" block size="large" loading={loading} className="primary-cta">Sign in</Button>
          </Form>
        )}
        {activeTab === 'create' && (
          <Form form={createForm} layout="vertical" className="login-form" onFinish={submitRegister}>
            <Form.Item label="Work email" name="email" rules={[{ required: true, type: 'email', message: 'Please enter a valid email' }]}><Input size="large" placeholder="you@company.com" /></Form.Item>
            <Form.Item label="Company name" name="company"><Input size="large" placeholder="Company Ltd" /></Form.Item>
            <Form.Item label="Password" name="password" rules={[{ required: true, message: 'Please enter a password' }]}><Input.Password size="large" placeholder="Create a password" /></Form.Item>
            {createInfo && <Alert type={createInfo.includes('sent') ? 'success' : 'error'} showIcon message={createInfo} className="login-alert" />}
            <Button type="primary" htmlType="submit" block size="large" loading={createLoading} className="primary-cta">Create account</Button>
          </Form>
        )}
        {activeTab === 'reset' && (
          <Form form={resetForm} layout="vertical" className="login-form" onFinish={submitReset}>
            <Form.Item label="Email" name="email" rules={[{ required: true, type: 'email', message: 'Please enter a valid email' }]}><Input size="large" placeholder="you@company.com" /></Form.Item>
            {resetInfo && <Alert type={resetInfo.includes('sent') ? 'success' : 'error'} showIcon message={resetInfo} className="login-alert" />}
            <Button type="primary" htmlType="submit" block size="large" loading={resetLoading} className="primary-cta">Send reset link</Button>
          </Form>
        )}
      </Card>

      <Space className="login-footer">© 2026 NZ One. All rights reserved.</Space>
    </div>
  );
}
