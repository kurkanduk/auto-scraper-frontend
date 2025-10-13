import React, { useEffect, useState } from 'react';
import {
  Table,
  Button,
  Select,
  Space,
  Tag,
  Typography,
  message,
  Tooltip,
} from 'antd';
import { ReloadOutlined } from '@ant-design/icons';
import type { ColumnsType } from 'antd/es/table';
import { getContactLogs } from '../api/client';
import type { ContactLog, ContactStatus } from '../types/api';
import dayjs from 'dayjs';

const { Title } = Typography;

const statusColors: Record<ContactStatus, string> = {
  sent: 'processing',
  delivered: 'success',
  failed: 'error',
  read: 'cyan',
};

const ContactLogsPage: React.FC = () => {
  const [contacts, setContacts] = useState<ContactLog[]>([]);
  const [loading, setLoading] = useState(false);
  const [limit, setLimit] = useState(20);
  const [total, setTotal] = useState(0);

  const fetchContacts = async () => {
    try {
      setLoading(true);
      const response = await getContactLogs(limit);
      setContacts(response.data.contacts);
      setTotal(response.data.count);
    } catch (error) {
      message.error('Failed to fetch contact logs');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchContacts();
  }, [limit]);

  const columns: ColumnsType<ContactLog> = [
    {
      title: 'ID',
      dataIndex: 'id',
      key: 'id',
      width: 60,
      responsive: ['lg'],
    },
    {
      title: 'Listing ID',
      dataIndex: 'listingId',
      key: 'listingId',
      width: 100,
      render: (id: number) => <Tag color="blue">#{id}</Tag>,
    },
    {
      title: 'Phone Number',
      dataIndex: 'phoneNumber',
      key: 'phoneNumber',
      width: 150,
      render: (phone: string) => <code>{phone}</code>,
    },
    {
      title: 'Message',
      dataIndex: 'message',
      key: 'message',
      ellipsis: true,
      render: (text: string) => (
        <Tooltip title={text}>
          <span>{text.length > 60 ? text.substring(0, 60) + '...' : text}</span>
        </Tooltip>
      ),
    },
    {
      title: 'Status',
      dataIndex: 'status',
      key: 'status',
      width: 100,
      render: (status: ContactStatus) => (
        <Tag color={statusColors[status]}>{status}</Tag>
      ),
    },
    {
      title: 'Sent At',
      dataIndex: 'sentAt',
      key: 'sentAt',
      width: 160,
      responsive: ['md'],
      render: (date: string) => dayjs(date).format('YYYY-MM-DD HH:mm:ss'),
    },
    {
      title: 'Delivered At',
      dataIndex: 'deliveredAt',
      key: 'deliveredAt',
      width: 160,
      responsive: ['lg'],
      render: (date?: string) =>
        date ? dayjs(date).format('YYYY-MM-DD HH:mm:ss') : '-',
    },
    {
      title: 'Read At',
      dataIndex: 'readAt',
      key: 'readAt',
      width: 160,
      responsive: ['lg'],
      render: (date?: string) =>
        date ? dayjs(date).format('YYYY-MM-DD HH:mm:ss') : '-',
    },
  ];

  return (
    <div>
      <Space direction="vertical" size="large" style={{ width: '100%' }}>
        <div
          style={{
            display: 'flex',
            justifyContent: 'space-between',
            flexWrap: 'wrap',
            gap: '16px',
          }}
        >
          <Title level={2}>Contact Logs ({total})</Title>
          <Space wrap>
            <Select
              value={limit}
              style={{ width: 120 }}
              onChange={(value) => setLimit(value)}
              options={[
                { label: '10 items', value: 10 },
                { label: '20 items', value: 20 },
                { label: '50 items', value: 50 },
                { label: '100 items', value: 100 },
              ]}
            />
            <Button icon={<ReloadOutlined />} onClick={fetchContacts}>
              Refresh
            </Button>
          </Space>
        </div>

        <Table
          columns={columns}
          dataSource={contacts}
          rowKey="id"
          loading={loading}
          pagination={{
            pageSize: limit,
            showSizeChanger: false,
            showTotal: (total) => `Total ${total} items`,
          }}
          scroll={{ x: 1000 }}
        />
      </Space>
    </div>
  );
};

export default ContactLogsPage;
