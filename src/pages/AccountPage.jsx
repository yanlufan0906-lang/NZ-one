import { Avatar, Button, Card, Col, Descriptions, Progress, Row, Space, Tag, Typography } from 'antd';
import { CheckCircleOutlined, ClockCircleOutlined, IdcardOutlined, SafetyCertificateOutlined, UserOutlined } from '@ant-design/icons';
import { userProfile as defaultUserProfile } from '../data/userData';
import { kycItems as defaultKycItems, kycSummary as defaultKycSummary, securitySettings as defaultSecuritySettings } from '../data/accountData';

const toneMap = {
  success: { color: 'green', icon: <CheckCircleOutlined /> },
  warning: { color: 'gold', icon: <ClockCircleOutlined /> },
  info: { color: 'blue', icon: <SafetyCertificateOutlined /> }
};

export default function AccountPage({ userProfile = defaultUserProfile, kycItems = defaultKycItems, kycSummary = defaultKycSummary, securitySettings = defaultSecuritySettings }) {
  return (
    <div className="page-stack account-page">
      <div className="page-topline">
        <div>
          <Typography.Title className="hero-title">Account</Typography.Title>
          <Typography.Paragraph className="hero-subtitle">Manage your customer profile, KYC verification and security settings.</Typography.Paragraph>
        </div>
      </div>

      <Card className="panel-card profile-panel">
        <Space size={24} align="center" className="profile-head">
          <Avatar size={92} className="profile-avatar">{userProfile.avatarLetter}</Avatar>
          <div>
            <Typography.Title level={3}>{userProfile.name}</Typography.Title>
            <Typography.Paragraph type="secondary">{userProfile.jobTitle} · {userProfile.email}</Typography.Paragraph>
            <Space wrap>
              <Tag color="blue">{userProfile.role}</Tag>
              <Tag>{userProfile.companyDisplay}</Tag>
              <Tag>Customer portal</Tag>
            </Space>
          </div>
        </Space>
        <Descriptions className="profile-descriptions" column={{ xs: 1, sm: 2, lg: 4 }}>
          <Descriptions.Item label="Full name">{userProfile.name}</Descriptions.Item>
          <Descriptions.Item label="Email">{userProfile.email}</Descriptions.Item>
          <Descriptions.Item label="Role">{userProfile.role}</Descriptions.Item>
          <Descriptions.Item label="Company">{userProfile.companyDisplay}</Descriptions.Item>
        </Descriptions>
      </Card>

      <Card className="panel-card" title="KYC verification" extra={<div className="kyc-level"><Typography.Text type="secondary">KYC Level</Typography.Text><Typography.Title level={3}>{kycSummary.level}</Typography.Title></div>}>
        <Typography.Paragraph type="secondary">Complete your verification to unlock all features.</Typography.Paragraph>
        <Progress percent={kycSummary.progress} strokeWidth={10} />
        <Row gutter={[18, 18]} className="kyc-grid">
          {kycItems.map((item) => {
            const tone = toneMap[item.tone] || toneMap.info;
            return (
              <Col xs={24} md={12} key={item.id}>
                <Card className={`kyc-card ${item.tone}`} bordered>
                  <div className="kyc-card-head">
                    <Avatar className={`kyc-avatar ${item.tone}`} icon={item.id === 'document' ? <IdcardOutlined /> : <UserOutlined />} />
                    <Tag color={tone.color} icon={tone.icon}>{item.status}</Tag>
                  </div>
                  <Typography.Title level={4}>{item.title}</Typography.Title>
                  <Typography.Paragraph type="secondary">{item.description}</Typography.Paragraph>
                  <Button type="link">{item.action}</Button>
                </Card>
              </Col>
            );
          })}
        </Row>
      </Card>

      <Card className="panel-card" title="Security settings">
        {securitySettings.map((item, index) => (
          <div className="settings-row" key={item.id}>
            <div>
              <Typography.Text strong>{item.title}</Typography.Text>
              <Typography.Paragraph type="secondary">{item.description}</Typography.Paragraph>
            </div>
            <Button>{item.action}</Button>
          </div>
        ))}
      </Card>
    </div>
  );
}
