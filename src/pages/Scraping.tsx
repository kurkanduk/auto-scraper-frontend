import React, { useState } from 'react';
import {
  Card,
  Button,
  Space,
  Typography,
  InputNumber,
  Select,
  Form,
  Input,
  message,
  Collapse,
  Tag,
  Row,
  Col,
  Descriptions,
} from 'antd';
import {
  ThunderboltOutlined,
  ExperimentOutlined,
  FilterOutlined,
  SyncOutlined,
} from '@ant-design/icons';
import {
  testMobileDeScraper,
  testBazosScraper,
  testOtomotoScraper,
  testAutoscoutScraper,
  manualScrape,
  manualSending,
  testListingFilter,
} from '../api/client';
import type { ListingSource } from '../types/api';

const { Title, Paragraph } = Typography;

const ScrapingPage: React.FC = () => {
  const [loading, setLoading] = useState<Record<string, boolean>>({});
  const [testResults, setTestResults] = useState<Record<string, any>>({});
  const [filterForm] = Form.useForm();

  const handleTestScraper = async (
    scraperName: string,
    scraperFn: (limit: number) => Promise<any>,
    limit: number
  ) => {
    try {
      setLoading({ ...loading, [scraperName]: true });
      const response = await scraperFn(limit);
      setTestResults({ ...testResults, [scraperName]: response.data });
      message.success(response.data.message || 'Test completed successfully');
    } catch (error: any) {
      message.error(`Failed to test ${scraperName}: ${error.message}`);
    } finally {
      setLoading({ ...loading, [scraperName]: false });
    }
  };

  const handleManualScrape = async (source?: ListingSource) => {
    try {
      setLoading({ ...loading, manualScrape: true });
      const response = await manualScrape(source);
      message.success(response.data.message);
    } catch (error: any) {
      message.error(`Failed to start manual scrape: ${error.message}`);
    } finally {
      setLoading({ ...loading, manualScrape: false });
    }
  };

  const handleManualSending = async (source?: string) => {
    try {
      setLoading({ ...loading, manualSending: true });
      const response = await manualSending(source);
      message.success(response.data.message);
    } catch (error: any) {
      message.error(`Failed to start manual sending: ${error.message}`);
    } finally {
      setLoading({ ...loading, manualSending: false });
    }
  };

  const handleTestFilter = async () => {
    try {
      const values = await filterForm.validateFields();
      setLoading({ ...loading, filter: true });
      const response = await testListingFilter(values);
      setTestResults({ ...testResults, filter: response.data });
      message.success('Filter test completed');
    } catch (error: any) {
      message.error(`Failed to test filter: ${error.message}`);
    } finally {
      setLoading({ ...loading, filter: false });
    }
  };

  return (
    <div>
      <Space direction="vertical" size="large" style={{ width: '100%' }}>
        <Title level={2}>Scraping Operations</Title>

        {/* Test Scrapers Section */}
        <Card title={<><ExperimentOutlined /> Test Scrapers</>} bordered={false}>
          <Row gutter={[16, 16]}>
            <Col xs={24} sm={12} lg={6}>
              <Card size="small" hoverable>
                <Space direction="vertical" style={{ width: '100%' }}>
                  <Title level={5}>Mobile.de</Title>
                  <InputNumber
                    min={1}
                    max={20}
                    defaultValue={3}
                    id="mobile-limit"
                    style={{ width: '100%' }}
                  />
                  <Button
                    type="primary"
                    block
                    loading={loading.mobile}
                    onClick={() => {
                      const limit =
                        (document.getElementById('mobile-limit') as any)?.value || 3;
                      handleTestScraper('mobile', testMobileDeScraper, Number(limit));
                    }}
                  >
                    Test
                  </Button>
                </Space>
              </Card>
            </Col>
            <Col xs={24} sm={12} lg={6}>
              <Card size="small" hoverable>
                <Space direction="vertical" style={{ width: '100%' }}>
                  <Title level={5}>Otomoto</Title>
                  <InputNumber
                    min={1}
                    max={20}
                    defaultValue={5}
                    id="otomoto-limit"
                    style={{ width: '100%' }}
                  />
                  <Button
                    type="primary"
                    block
                    loading={loading.otomoto}
                    onClick={() => {
                      const limit =
                        (document.getElementById('otomoto-limit') as any)?.value || 5;
                      handleTestScraper('otomoto', testOtomotoScraper, Number(limit));
                    }}
                  >
                    Test
                  </Button>
                </Space>
              </Card>
            </Col>
            <Col xs={24} sm={12} lg={6}>
              <Card size="small" hoverable>
                <Space direction="vertical" style={{ width: '100%' }}>
                  <Title level={5}>Bazos.sk</Title>
                  <InputNumber
                    min={1}
                    max={20}
                    defaultValue={5}
                    id="bazos-limit"
                    style={{ width: '100%' }}
                  />
                  <Button
                    type="primary"
                    block
                    loading={loading.bazos}
                    onClick={() => {
                      const limit =
                        (document.getElementById('bazos-limit') as any)?.value || 5;
                      handleTestScraper('bazos', testBazosScraper, Number(limit));
                    }}
                  >
                    Test
                  </Button>
                </Space>
              </Card>
            </Col>
            <Col xs={24} sm={12} lg={6}>
              <Card size="small" hoverable>
                <Space direction="vertical" style={{ width: '100%' }}>
                  <Title level={5}>AutoScout24</Title>
                  <InputNumber
                    min={1}
                    max={20}
                    defaultValue={1}
                    id="autoscout-limit"
                    style={{ width: '100%' }}
                  />
                  <Button
                    type="primary"
                    block
                    loading={loading.autoscout}
                    onClick={() => {
                      const limit =
                        (document.getElementById('autoscout-limit') as any)?.value || 1;
                      handleTestScraper('autoscout', testAutoscoutScraper, Number(limit));
                    }}
                  >
                    Test
                  </Button>
                </Space>
              </Card>
            </Col>
          </Row>

          {/* Display Test Results */}
          {Object.keys(testResults).length > 0 &&
            Object.keys(testResults).filter((key) => key !== 'filter').length > 0 && (
              <Collapse
                style={{ marginTop: 16 }}
                items={Object.entries(testResults)
                  .filter(([key]) => key !== 'filter')
                  .map(([key, value]) => ({
                    key,
                    label: `${key} Results (${value.totalFound} found, showing ${value.limitedTo})`,
                    children: (
                      <Space direction="vertical" style={{ width: '100%' }}>
                        <Tag color="blue">{value.message}</Tag>
                        {value.listings?.slice(0, 3).map((listing: any, idx: number) => (
                          <Card size="small" key={idx}>
                            <Descriptions column={1} size="small">
                              <Descriptions.Item label="Title">
                                {listing.title}
                              </Descriptions.Item>
                              <Descriptions.Item label="Price">
                                {listing.price}
                              </Descriptions.Item>
                              <Descriptions.Item label="URL">
                                <a href={listing.url} target="_blank" rel="noreferrer">
                                  View
                                </a>
                              </Descriptions.Item>
                            </Descriptions>
                          </Card>
                        ))}
                      </Space>
                    )
                  }))}
              />
            )}
        </Card>

        {/* Manual Operations Section */}
        <Card title={<><ThunderboltOutlined /> Manual Operations</>} bordered={false}>
          <Space direction="vertical" size="middle" style={{ width: '100%' }}>
            <div>
              <Paragraph>Manually trigger scraping operations:</Paragraph>
              <Space wrap>
                <Button
                  type="primary"
                  icon={<SyncOutlined />}
                  loading={loading.manualScrape}
                  onClick={() => handleManualScrape()}
                >
                  Scrape All Sources
                </Button>
                <Select
                  placeholder="Select source"
                  style={{ width: 150 }}
                  id="scrape-source"
                  options={[
                    { label: 'Mobile.de', value: 'mobile.de' },
                    { label: 'Otomoto', value: 'otomoto' },
                    { label: 'Bazos', value: 'bazos' },
                    { label: 'AutoScout', value: 'auto-scout' },
                  ]}
                />
                <Button
                  loading={loading.manualScrape}
                  onClick={() => {
                    const source = (document.getElementById('scrape-source') as any)
                      ?.value;
                    handleManualScrape(source as ListingSource);
                  }}
                >
                  Scrape Selected
                </Button>
              </Space>
            </div>
            <div>
              <Paragraph>Manually trigger message sending:</Paragraph>
              <Button
                type="default"
                loading={loading.manualSending}
                onClick={() => handleManualSending()}
              >
                Send Messages
              </Button>
            </div>
          </Space>
        </Card>

        {/* Test Filter Section */}
        <Card title={<><FilterOutlined /> Test Listing Filter</>} bordered={false}>
          <Form form={filterForm} layout="vertical">
            <Row gutter={16}>
              <Col xs={24} sm={12} md={8}>
                <Form.Item
                  name="title"
                  label="Title"
                  rules={[{ required: true, message: 'Title is required' }]}
                >
                  <Input placeholder="BMW 320d" />
                </Form.Item>
              </Col>
              <Col xs={24} sm={12} md={8}>
                <Form.Item name="price" label="Price">
                  <InputNumber placeholder="25000" style={{ width: '100%' }} min={0} />
                </Form.Item>
              </Col>
              <Col xs={24} sm={12} md={8}>
                <Form.Item name="year" label="Year">
                  <InputNumber placeholder="2018" style={{ width: '100%' }} min={1900} />
                </Form.Item>
              </Col>
              <Col xs={24} sm={12} md={8}>
                <Form.Item name="mileage" label="Mileage (km)">
                  <InputNumber
                    placeholder="85000"
                    style={{ width: '100%' }}
                    min={0}
                  />
                </Form.Item>
              </Col>
              <Col xs={24} sm={12} md={8}>
                <Form.Item name="sellerType" label="Seller Type">
                  <Select
                    placeholder="Select"
                    options={[
                      { label: 'Private', value: 'private' },
                      { label: 'Dealer', value: 'dealer' },
                      { label: 'Unknown', value: 'unknown' },
                    ]}
                  />
                </Form.Item>
              </Col>
              <Col xs={24} sm={12} md={8}>
                <Form.Item label=" ">
                  <Button
                    type="primary"
                    block
                    loading={loading.filter}
                    onClick={handleTestFilter}
                  >
                    Test Filter
                  </Button>
                </Form.Item>
              </Col>
            </Row>
          </Form>

          {testResults.filter && (
            <Card style={{ marginTop: 16, background: '#262626' }}>
              <Space direction="vertical" style={{ width: '100%' }}>
                <div>
                  <strong>Result:</strong>{' '}
                  {testResults.filter.result.passes ? (
                    <Tag color="success">PASSES</Tag>
                  ) : (
                    <Tag color="error">REJECTED</Tag>
                  )}
                </div>
                {testResults.filter.result.rejectionReason && (
                  <div>
                    <strong>Reason:</strong> {testResults.filter.result.rejectionReason}
                  </div>
                )}
                <Descriptions column={1} size="small" bordered>
                  <Descriptions.Item label="Title">
                    {testResults.filter.input.title}
                  </Descriptions.Item>
                  {testResults.filter.input.price && (
                    <Descriptions.Item label="Price">
                      {testResults.filter.input.price}
                    </Descriptions.Item>
                  )}
                  {testResults.filter.input.year && (
                    <Descriptions.Item label="Year">
                      {testResults.filter.input.year}
                    </Descriptions.Item>
                  )}
                  {testResults.filter.input.mileage && (
                    <Descriptions.Item label="Mileage">
                      {testResults.filter.input.mileage}
                    </Descriptions.Item>
                  )}
                  {testResults.filter.input.sellerType && (
                    <Descriptions.Item label="Seller Type">
                      {testResults.filter.input.sellerType}
                    </Descriptions.Item>
                  )}
                </Descriptions>
              </Space>
            </Card>
          )}
        </Card>
      </Space>
    </div>
  );
};

export default ScrapingPage;
