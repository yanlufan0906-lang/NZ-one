import { Space, Typography } from 'antd';

export default function BrandLogo({ compact = false }) {
  return (
    <Space size={12} className="brand-logo">
      <div className="brand-mark">N</div>
      {!compact && <Typography.Text className="brand-name">NZ One</Typography.Text>}
    </Space>
  );
}
