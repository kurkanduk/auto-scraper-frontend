import React, { useEffect, useState, useRef } from 'react';
import {
  Card,
  Button,
  Space,
  Typography,
  Tag,
  message,
  Image,
  Alert,
  Spin,
  Descriptions,
} from 'antd';
import {
  WhatsAppOutlined,
  ReloadOutlined,
  CheckCircleOutlined,
  CloseCircleOutlined,
  SendOutlined,
} from '@ant-design/icons';
import { getWhatsAppStatus, getWhatsAppQRCode, sendTestMessage } from '../api/client';
import type { WhatsAppStatus, WhatsAppQRCode } from '../types/api';

const { Title, Paragraph } = Typography;

const WhatsAppPage: React.FC = () => {
  const [status, setStatus] = useState<WhatsAppStatus | null>(null);
  const [qrCode, setQrCode] = useState<WhatsAppQRCode | null>(null);
  const [initialLoading, setInitialLoading] = useState(true);
  const [testLoading, setTestLoading] = useState(false);
  const isFirstLoad = useRef(true);

  const fetchStatus = async (silent = false) => {
    try {
      const response = await getWhatsAppStatus();
      setStatus(response.data);
    } catch (error: any) {
      if (!silent) {
        message.error('Failed to fetch WhatsApp status');
      }
    }
  };

  const fetchQRCode = async (silent = false) => {
    try {
      const response = await getWhatsAppQRCode();
      setQrCode(response.data);
    } catch (error: any) {
      if (!silent) {
        message.error('Failed to fetch QR code');
      }
    }
  };

  const handleTestMessage = async () => {
    try {
      setTestLoading(true);
      const response = await sendTestMessage();
      if (response.data.success) {
        message.success(response.data.message);
      } else {
        message.error('Failed to send test message');
      }
    } catch (error: any) {
      message.error('Failed to send test message');
    } finally {
      setTestLoading(false);
    }
  };

  useEffect(() => {
    // Initial fetch
    const loadInitialData = async () => {
      await Promise.all([fetchStatus(), fetchQRCode()]);
      setInitialLoading(false);
      isFirstLoad.current = false;
    };

    loadInitialData();

    // Auto-refresh every 3 seconds (silently, without loading states)
    const interval = setInterval(() => {
      fetchStatus(true);
      fetchQRCode(true);
    }, 3000);

    return () => clearInterval(interval);
  }, []); // Empty dependency array - only run once on mount

  return (
    <div>
      <Space direction="vertical" size="large" style={{ width: '100%' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '16px' }}>
          <Title level={2}>
            <WhatsAppOutlined /> WhatsApp Status
          </Title>
          <Space>
            <Button icon={<ReloadOutlined />} onClick={() => fetchStatus()}>
              Refresh
            </Button>
            {status?.ready && (
              <Button
                type="primary"
                icon={<SendOutlined />}
                onClick={handleTestMessage}
                loading={testLoading}
              >
                Send Test Message
              </Button>
            )}
          </Space>
        </div>

        {/* Connection Status Card */}
        <Card title="Connection Status" loading={initialLoading}>
          {status && (
            <Space direction="vertical" size="middle" style={{ width: '100%' }}>
              <div>
                <strong>Status: </strong>
                {status.ready ? (
                  <Tag icon={<CheckCircleOutlined />} color="success">
                    Connected & Ready
                  </Tag>
                ) : (
                  <Tag icon={<CloseCircleOutlined />} color="error">
                    Not Connected
                  </Tag>
                )}
              </div>

              {status.developmentMode && (
                <Alert
                  message="Development Mode"
                  description="Running in development mode with mock WhatsApp client"
                  type="info"
                  showIcon
                />
              )}

              {status.info && (
                <Descriptions bordered column={1} size="small">
                  {status.info.pushname && (
                    <Descriptions.Item label="Name">
                      {status.info.pushname}
                    </Descriptions.Item>
                  )}
                  {status.info.platform && (
                    <Descriptions.Item label="Platform">
                      {status.info.platform}
                    </Descriptions.Item>
                  )}
                  {status.info.wid && (
                    <Descriptions.Item label="WhatsApp ID">
                      <code>
                        {typeof status.info.wid === 'object'
                          ? JSON.stringify(status.info.wid)
                          : status.info.wid}
                      </code>
                    </Descriptions.Item>
                  )}
                </Descriptions>
              )}

              {status.messagesSentThisHour !== undefined && (
                <div>
                  <strong>Messages sent this hour: </strong>
                  <Tag color="blue">{status.messagesSentThisHour}</Tag>
                </div>
              )}

              {status.queueSize !== undefined && (
                <div>
                  <strong>Queue size: </strong>
                  <Tag color="orange">{status.queueSize}</Tag>
                </div>
              )}

              {status.isAuthenticating && (
                <Alert
                  message="Authentication in Progress"
                  description="Waiting for QR code scan..."
                  type="warning"
                  showIcon
                />
              )}
            </Space>
          )}
        </Card>

        {/* QR Code Card */}
        {!status?.ready && (
          <Card title="QR Code Authentication" loading={initialLoading}>
            {qrCode && (
              <Space direction="vertical" size="middle" style={{ width: '100%' }}>
                {qrCode.ready ? (
                  <Alert
                    message="Already Authenticated"
                    description={qrCode.message}
                    type="success"
                    showIcon
                  />
                ) : qrCode.qrCode ? (
                  <>
                    <Paragraph>
                      Scan this QR code with WhatsApp to authenticate:
                    </Paragraph>
                    <div
                      style={{
                        display: 'flex',
                        justifyContent: 'center',
                        padding: '20px',
                        background: '#fff',
                        borderRadius: '8px',
                      }}
                    >
                      <Image
                        src={qrCode.qrCode}
                        alt="WhatsApp QR Code"
                        style={{ maxWidth: '300px' }}
                        preview={false}
                      />
                    </div>
                    <Alert
                      message="Instructions"
                      description={
                        <ol>
                          <li>Open WhatsApp on your phone</li>
                          <li>Go to Settings → Linked Devices</li>
                          <li>Tap on 'Link a Device'</li>
                          <li>Scan the QR code above</li>
                        </ol>
                      }
                      type="info"
                    />
                    <div style={{ textAlign: 'center' }}>
                      <Spin /> <span style={{ marginLeft: 8 }}>Auto-refreshing every 3 seconds...</span>
                    </div>
                  </>
                ) : (
                  <Alert
                    message="QR Code Not Available"
                    description={qrCode.message}
                    type="warning"
                    showIcon
                  />
                )}
              </Space>
            )}
          </Card>
        )}
      </Space>
    </div>
  );
};

export default WhatsAppPage;
