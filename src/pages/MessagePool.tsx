import React, { useEffect, useState } from 'react';
import {
  Table,
  Button,
  Modal,
  Form,
  Input,
  Select,
  Switch,
  Space,
  Tag,
  Typography,
  message,
  Popconfirm,
  Tooltip,
} from 'antd';
import {
  PlusOutlined,
  EditOutlined,
  DeleteOutlined,
  ReloadOutlined,
} from '@ant-design/icons';
import type { ColumnsType } from 'antd/es/table';
import {
  getAllMessages,
  createMessage,
  updateMessage,
  deleteMessage,
} from '../api/client';
import type { MessagePool, CreateMessageDto, ListingSource } from '../types/api';
import dayjs from 'dayjs';

const { Title } = Typography;
const { TextArea } = Input;

const MessagePoolPage: React.FC = () => {
  const [messages, setMessages] = useState<MessagePool[]>([]);
  const [loading, setLoading] = useState(false);
  const [modalVisible, setModalVisible] = useState(false);
  const [editingMessage, setEditingMessage] = useState<MessagePool | null>(null);
  const [form] = Form.useForm();
  const [sourceFilter, setSourceFilter] = useState<ListingSource | undefined>(undefined);

  const fetchMessages = async () => {
    try {
      setLoading(true);
      const response = await getAllMessages(sourceFilter);
      setMessages(response.data);
    } catch (error) {
      message.error('Failed to fetch messages');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchMessages();
  }, [sourceFilter]);

  const handleCreate = () => {
    setEditingMessage(null);
    form.resetFields();
    form.setFieldsValue({ isActive: true });
    setModalVisible(true);
  };

  const handleEdit = (record: MessagePool) => {
    setEditingMessage(record);
    form.setFieldsValue(record);
    setModalVisible(true);
  };

  const handleDelete = async (id: number) => {
    try {
      await deleteMessage(id);
      message.success('Message deleted successfully');
      fetchMessages();
    } catch (error) {
      message.error('Failed to delete message');
    }
  };

  const handleModalOk = async () => {
    try {
      const values = await form.validateFields();
      if (editingMessage) {
        await updateMessage(editingMessage.id, values);
        message.success('Message updated successfully');
      } else {
        await createMessage(values as CreateMessageDto);
        message.success('Message created successfully');
      }
      setModalVisible(false);
      fetchMessages();
    } catch (error) {
      message.error('Failed to save message');
    }
  };

  const columns: ColumnsType<MessagePool> = [
    {
      title: 'ID',
      dataIndex: 'id',
      key: 'id',
      width: 60,
      responsive: ['md'],
    },
    {
      title: 'Content',
      dataIndex: 'content',
      key: 'content',
      ellipsis: true,
      render: (text: string) => (
        <Tooltip title={text}>
          <span>{text.length > 50 ? text.substring(0, 50) + '...' : text}</span>
        </Tooltip>
      ),
    },
    {
      title: 'Source',
      dataIndex: 'source',
      key: 'source',
      width: 120,
      render: (source: string) => <Tag color="blue">{source}</Tag>,
    },
    {
      title: 'Active',
      dataIndex: 'isActive',
      key: 'isActive',
      width: 80,
      render: (isActive: boolean) =>
        isActive ? (
          <Tag color="success">Active</Tag>
        ) : (
          <Tag color="default">Inactive</Tag>
        ),
    },
    {
      title: 'Created',
      dataIndex: 'createdAt',
      key: 'createdAt',
      width: 180,
      responsive: ['lg'],
      render: (date: string) => dayjs(date).format('YYYY-MM-DD HH:mm'),
    },
    {
      title: 'Actions',
      key: 'actions',
      width: 120,
      render: (_, record) => (
        <Space>
          <Button
            type="link"
            icon={<EditOutlined />}
            onClick={() => handleEdit(record)}
            size="small"
          />
          <Popconfirm
            title="Are you sure to delete this message?"
            onConfirm={() => handleDelete(record.id)}
            okText="Yes"
            cancelText="No"
          >
            <Button type="link" danger icon={<DeleteOutlined />} size="small" />
          </Popconfirm>
        </Space>
      ),
    },
  ];

  return (
    <div>
      <Space direction="vertical" size="large" style={{ width: '100%' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', flexWrap: 'wrap', gap: '16px' }}>
          <Title level={2}>Message Pool</Title>
          <Space wrap>
            <Select
              placeholder="Filter by source"
              style={{ width: 150 }}
              allowClear
              onChange={(value) => setSourceFilter(value)}
              options={[
                { label: 'Mobile.de', value: 'mobile.de' },
                { label: 'Otomoto', value: 'otomoto' },
                { label: 'Bazos', value: 'bazos' },
                { label: 'AutoScout', value: 'auto-scout' },
              ]}
            />
            <Button icon={<ReloadOutlined />} onClick={fetchMessages}>
              Refresh
            </Button>
            <Button type="primary" icon={<PlusOutlined />} onClick={handleCreate}>
              Create Message
            </Button>
          </Space>
        </div>

        <Table
          columns={columns}
          dataSource={messages}
          rowKey="id"
          loading={loading}
          pagination={{ pageSize: 10 }}
          scroll={{ x: 800 }}
        />
      </Space>

      <Modal
        title={editingMessage ? 'Edit Message' : 'Create Message'}
        open={modalVisible}
        onOk={handleModalOk}
        onCancel={() => setModalVisible(false)}
        width={600}
      >
        <Form form={form} layout="vertical">
          <Form.Item
            name="source"
            label="Source"
            rules={[{ required: true, message: 'Please select a source' }]}
          >
            <Select
              options={[
                { label: 'Mobile.de', value: 'mobile.de' },
                { label: 'Otomoto', value: 'otomoto' },
                { label: 'Bazos', value: 'bazos' },
                { label: 'AutoScout', value: 'auto-scout' },
              ]}
            />
          </Form.Item>
          <Form.Item
            name="content"
            label="Message Content"
            rules={[{ required: true, message: 'Please enter message content' }]}
          >
            <TextArea rows={6} placeholder="Enter message template..." />
          </Form.Item>
          <Form.Item name="isActive" label="Active" valuePropName="checked">
            <Switch />
          </Form.Item>
        </Form>
      </Modal>
    </div>
  );
};

export default MessagePoolPage;
