import { Typography } from 'antd';

export default function SectionHeader({ eyebrow, title, description, extra }) {
  return (
    <div className="section-header">
      <div>
        {eyebrow && <Typography.Text className="eyebrow">{eyebrow}</Typography.Text>}
        <Typography.Title level={2} className="section-title">{title}</Typography.Title>
        {description && <Typography.Paragraph className="section-description">{description}</Typography.Paragraph>}
      </div>
      {extra && <div className="section-extra">{extra}</div>}
    </div>
  );
}
