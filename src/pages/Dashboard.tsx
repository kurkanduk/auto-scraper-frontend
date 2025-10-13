import React, { useEffect, useState } from 'react';
import { Card, Row, Col, Statistic, Tag, Space, Typography, Spin, Alert, Button, message } from 'antd';
import {
  CarOutlined,
  CheckCircleOutlined,
  CloseCircleOutlined,
  SyncOutlined,
  WhatsAppOutlined,
  SendOutlined,
} from '@ant-design/icons';
import { getHealth, getScrapingStatus, getWhatsAppStatus, manualSending } from '../api/client';
import type { HealthResponse, ScrapingStatus, WhatsAppStatus } from '../types/api';

const { Title } = Typography;

const Dashboard: React.FC = () => {
  const [health, setHealth] = useState<HealthResponse | null>(null);
  const [status, setStatus] = useState<ScrapingStatus | null>(null);
  const [whatsappStatus, setWhatsappStatus] = useState<WhatsAppStatus | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [sendingMessages, setSendingMessages] = useState(false);

  const fetchData = async () => {
    try {
      setLoading(true);
      setError(null);
      const [healthRes, statusRes, whatsappRes] = await Promise.all([
        getHealth(),
        getScrapingStatus(),
        getWhatsAppStatus(),
      ]);
      setHealth(healthRes.data);
      setStatus(statusRes.data);
      setWhatsappStatus(whatsappRes.data);
    } catch (err: any) {
      setError(err.message || 'Failed to fetch data');
    } finally {
      setLoading(false);
    }
  };

  const handleManualSending = async () => {
    try {
      setSendingMessages(true);
      const response = await manualSending();
      message.success(response.data.message || 'Manual sending triggered successfully');
    } catch (err: any) {
      message.error(`Failed to trigger manual sending: ${err.message}`);
    } finally {
      setSendingMessages(false);
    }
  };

  useEffect(() => {
    fetchData();
    const interval = setInterval(fetchData, 30000); // Refresh every 30 seconds
    return () => clearInterval(interval);
  }, []);

  if (loading) {
    return (
      <div style={{ textAlign: 'center', padding: '50px' }}>
        <Spin size="large" />
      </div>
    );
  }

  if (error) {
    return <Alert message="Error" description={error} type="error" showIcon />;
  }

  return (
    <div>
      <Space direction="vertical" size="large" style={{ width: '100%' }}>
        <div>
          <Title level={2}>Dashboard</Title>
          <Space>
            <Tag icon={<CheckCircleOutlined />} color="success">
              {health?.status || 'Unknown'}
            </Tag>
            <Tag color="blue">{health?.service}</Tag>
            <Tag>
              {whatsappStatus?.ready ? (
                <Space>
                  <WhatsAppOutlined />
                  Connected
                </Space>
              ) : (
                <Space>
                  <CloseCircleOutlined />
                  Disconnected
                </Space>
              )}
            </Tag>
          </Space>
        </div>

        <Row gutter={[16, 16]}>
          <Col xs={24} sm={12} lg={6}>
            <Card>
              <Statistic
                title="Total Listings"
                value={status?.scraping?.totalListings ?? 0}
                prefix={<CarOutlined />}
                valueStyle={{ color: '#1890ff' }}
              />
            </Card>
          </Col>
          <Col xs={24} sm={12} lg={6}>
            <Card>
              <Statistic
                title="New Listings"
                value={status?.scraping?.newListings ?? 0}
                prefix={<SyncOutlined spin />}
                valueStyle={{ color: '#52c41a' }}
              />
            </Card>
          </Col>
          <Col xs={24} sm={12} lg={6}>
            <Card>
              <Statistic
                title="Processed"
                value={status?.scraping?.processedListings ?? 0}
                prefix={<CheckCircleOutlined />}
                valueStyle={{ color: '#faad14' }}
              />
            </Card>
          </Col>
          <Col xs={24} sm={12} lg={6}>
            <Card>
              <Statistic
                title="Rejected"
                value={status?.scraping?.rejectedListings ?? 0}
                prefix={<CloseCircleOutlined />}
                valueStyle={{ color: '#f5222d' }}
              />
            </Card>
          </Col>
        </Row>

        <Card title="Listings by Source" bordered={false}>
          <Row gutter={[16, 16]}>
            {status?.scraping.bySource &&
              Object.entries(status.scraping.bySource).map(([source, count]) => (
                <Col xs={12} sm={6} key={source}>
                  <Card size="small">
                    <Statistic
                      title={source}
                      value={count}
                      valueStyle={{ fontSize: '24px' }}
                    />
                  </Card>
                </Col>
              ))}
          </Row>
        </Card>

        <Card
          title="WhatsApp Status"
          bordered={false}
          extra={
            <Button
              type="primary"
              icon={<SendOutlined />}
              onClick={handleManualSending}
              loading={sendingMessages}
              disabled={!whatsappStatus?.ready}
            >
              Send Messages
            </Button>
          }
        >
          <Space direction="vertical" style={{ width: '100%' }}>
            <div>
              <strong>Status:</strong>{' '}
              {whatsappStatus?.ready ? (
                <Tag color="success">Ready</Tag>
              ) : (
                <Tag color="error">Not Ready</Tag>
              )}
            </div>
            {whatsappStatus?.info && (
              <>
                <div>
                  <strong>Name:</strong> {whatsappStatus.info.pushname || 'N/A'}
                </div>
                <div>
                  <strong>Platform:</strong> {whatsappStatus.info.platform || 'N/A'}
                </div>
              </>
            )}
            {whatsappStatus?.messagesSentThisHour !== undefined && (
              <div>
                <strong>Messages sent this hour:</strong>{' '}
                {whatsappStatus.messagesSentThisHour}
              </div>
            )}
            {whatsappStatus?.queueSize !== undefined && (
              <div>
                <strong>Queue size:</strong> {whatsappStatus.queueSize}
              </div>
            )}
          </Space>
        </Card>
      </Space>
    </div>
  );
};

export default Dashboard;
