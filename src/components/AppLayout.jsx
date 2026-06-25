import { useMemo, useState } from 'react';
import { Layout, Menu, Button, Avatar, Typography, Space, Badge, Drawer, Grid, Dropdown } from 'antd';
import {
  HomeOutlined,
  WalletOutlined,
  CreditCardOutlined,
  FileTextOutlined,
  UserOutlined,
  LogoutOutlined,
  BellOutlined,
  MenuOutlined,
  DownOutlined
} from '@ant-design/icons';
import BrandLogo from './BrandLogo';
import { userProfile as defaultUserProfile } from '../data/userData';

const { Header, Sider, Content } = Layout;

const navItems = [
  { key: 'home', icon: <HomeOutlined />, label: 'Home' },
  { key: 'wallet', icon: <WalletOutlined />, label: 'Wallet' },
  { key: 'cards', icon: <CreditCardOutlined />, label: 'Cards' },
  { key: 'spend', icon: <FileTextOutlined />, label: 'Spend' },
  { key: 'account', icon: <UserOutlined />, label: 'Account' }
];

function CustomerIdentity({ compact = false, userProfile = defaultUserProfile }) {
  return (
    <Space size={12} className="customer-identity">
      <Avatar className="user-avatar">{userProfile.avatarLetter}</Avatar>
      {!compact && (
        <div>
          <Typography.Text className="identity-name">{userProfile.name}</Typography.Text>
          <Typography.Text className="identity-role">{userProfile.role} · {userProfile.companyDisplay}</Typography.Text>
        </div>
      )}
    </Space>
  );
}

export default function AppLayout({ activePage, setActivePage, onLogout, children, userProfile = defaultUserProfile }) {
  const screens = Grid.useBreakpoint();
  const isDesktop = screens.lg;
  const [mobileOpen, setMobileOpen] = useState(false);

  const menu = useMemo(() => (
    <Menu
      mode="inline"
      selectedKeys={[activePage]}
      items={navItems}
      onClick={({ key }) => {
        setActivePage(key);
        setMobileOpen(false);
      }}
      className="customer-menu"
    />
  ), [activePage, setActivePage]);

  const profileMenu = {
    items: [
      { key: 'account', icon: <UserOutlined />, label: 'Account settings', onClick: () => setActivePage('account') },
      { type: 'divider' },
      { key: 'logout', icon: <LogoutOutlined />, label: 'Logout', onClick: onLogout }
    ]
  };

  const sidebar = (
    <div className="sidebar-inner">
      <div className="sidebar-brand"><BrandLogo /></div>
      <div className="sidebar-workspace">
        <Typography.Text className="workspace-label">Customer workspace</Typography.Text>
        <Typography.Text className="workspace-company">{userProfile.companyDisplay}</Typography.Text>
      </div>
      {menu}
      <div className="sidebar-footer">
        <CustomerIdentity userProfile={userProfile} />
      </div>
    </div>
  );

  return (
    <Layout className="app-shell">
      {isDesktop ? (
        <Sider width={286} theme="light" className="desktop-sider">{sidebar}</Sider>
      ) : (
        <Drawer
          open={mobileOpen}
          onClose={() => setMobileOpen(false)}
          placement="left"
          width={292}
          className="mobile-nav-drawer"
          closable={false}
        >
          {sidebar}
        </Drawer>
      )}

      <Layout className="main-layout">
        <Header className="top-header">
          <Space size={16}>
            {!isDesktop && <Button type="text" icon={<MenuOutlined />} onClick={() => setMobileOpen(true)} />}
            <div>
              <Typography.Text className="top-kicker">NZ One Customer Portal</Typography.Text>
              <Typography.Title level={4} className="top-title">
                {navItems.find((item) => item.key === activePage)?.label || 'Home'}
              </Typography.Title>
            </div>
          </Space>
          <Space size={14} className="top-actions">
            <Badge dot offset={[-3, 4]}>
              <Button shape="circle" icon={<BellOutlined />} />
            </Badge>
            <Dropdown menu={profileMenu} placement="bottomRight">
              <Button className="profile-button">
                <CustomerIdentity compact={!screens.xl} userProfile={userProfile} />
                <DownOutlined />
              </Button>
            </Dropdown>
            {screens.md && <Button icon={<LogoutOutlined />} onClick={onLogout}>Logout</Button>}
          </Space>
        </Header>
        <Content className="main-content">
          <div className="content-container">{children}</div>
        </Content>
      </Layout>
    </Layout>
  );
}
