import { useState } from 'react';
import { Button, Card, Col, Drawer, Progress, Row, Space, Switch, Tag, Typography, Descriptions } from 'antd';
import { CreditCardOutlined, EyeOutlined, PlusOutlined, StopOutlined } from '@ant-design/icons';
import { money, number } from '../utils/formatters';
import { CreateCardDrawer } from '../components/ActionForms';

function CardPreview({ card }) {
  return (
    <div className={`card-preview ${card.status === 'Frozen' ? 'frozen' : ''}`}>
      <div className="card-preview-top">
        <Typography.Text>{card.type}</Typography.Text>
        <CreditCardOutlined />
      </div>
      <Typography.Title level={3}>{card.name}</Typography.Title>
      <Typography.Text className="card-number">{card.number}</Typography.Text>
      <Typography.Text className="card-holder">{card.holder}</Typography.Text>
      {card.status === 'Frozen' && <Tag color="blue" className="frozen-tag">Frozen</Tag>}
    </div>
  );
}

export default function CardsPage({ cards, onToggleCardOnline, onToggleFreeze, onCreateCard }) {
  const [selectedCard, setSelectedCard] = useState(null);
  const [createOpen, setCreateOpen] = useState(false);

  return (
    <div className="page-stack cards-page">
      <div className="page-topline">
        <div>
          <Typography.Title className="hero-title">Cards</Typography.Title>
          <Typography.Paragraph className="hero-subtitle">Manage physical and virtual cards, limits, card availability and secure details.</Typography.Paragraph>
        </div>
        <Button type="primary" icon={<PlusOutlined />} size="large" onClick={() => setCreateOpen(true)}>Create card</Button>
      </div>

      <Row gutter={[24, 24]}>
        {cards.map((card) => (
          <Col xs={24} lg={12} xxl={8} key={card.id}>
            <Card className="payment-card" bordered={false}>
              <CardPreview card={card} />
              <div className="card-meta">
                <div><Typography.Text type="secondary">Currency</Typography.Text><strong>{card.currency}</strong></div>
                <div><Typography.Text type="secondary">Monthly limit</Typography.Text><strong>{money(card.monthlyLimit, card.currency, true)}</strong></div>
                <div><Typography.Text type="secondary">Spent this month</Typography.Text><strong>{money(card.spentThisMonth, card.currency, true)}</strong></div>
                <div><Typography.Text type="secondary">Remaining</Typography.Text><strong className="positive">{money(card.remaining, card.currency, true)}</strong></div>
              </div>
              <Progress percent={Math.round((card.spentThisMonth / card.monthlyLimit) * 100)} showInfo={false} />
              <div className="card-control-row">
                <Typography.Text>Online payments</Typography.Text>
                <Switch checked={card.onlinePayments} onChange={(checked) => onToggleCardOnline(card.id, checked)} />
              </div>
              <Space className="card-actions" size={12}>
                <Button icon={<StopOutlined />} onClick={() => onToggleFreeze(card.id)}>
                  {card.status === 'Frozen' ? 'Unfreeze' : 'Freeze'}
                </Button>
                <Button type="primary" icon={<EyeOutlined />} onClick={() => setSelectedCard(card)}>View details</Button>
              </Space>
            </Card>
          </Col>
        ))}
      </Row>

      <Drawer title="Card details" open={!!selectedCard} onClose={() => setSelectedCard(null)} width={520}>
        {selectedCard && (
          <div className="page-stack">
            <CardPreview card={selectedCard} />
            <Descriptions column={1} bordered>
              <Descriptions.Item label="Card name">{selectedCard.name}</Descriptions.Item>
              <Descriptions.Item label="Holder">{selectedCard.holder}</Descriptions.Item>
              <Descriptions.Item label="Card number">**** **** **** {selectedCard.last4}</Descriptions.Item>
              <Descriptions.Item label="Type">{selectedCard.type}</Descriptions.Item>
              <Descriptions.Item label="Currency">{selectedCard.currency}</Descriptions.Item>
              <Descriptions.Item label="Monthly limit">{number(selectedCard.monthlyLimit)} {selectedCard.currency}</Descriptions.Item>
              <Descriptions.Item label="Spent this month">{number(selectedCard.spentThisMonth)} {selectedCard.currency}</Descriptions.Item>
              <Descriptions.Item label="Remaining">{number(selectedCard.remaining)} {selectedCard.currency}</Descriptions.Item>
              <Descriptions.Item label="Online payments">{selectedCard.onlinePayments ? 'Enabled' : 'Disabled'}</Descriptions.Item>
              <Descriptions.Item label="Status">{selectedCard.status}</Descriptions.Item>
            </Descriptions>
          </div>
        )}
      </Drawer>
      <CreateCardDrawer open={createOpen} onClose={() => setCreateOpen(false)} onSubmit={onCreateCard} />
    </div>
  );
}
