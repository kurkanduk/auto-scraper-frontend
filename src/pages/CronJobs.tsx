import React, { useState, useEffect } from 'react';
import {
  Card,
  Button,
  Space,
  Typography,
  Tag,
  message,
  Row,
  Col,
} from 'antd';
import {
  ClockCircleOutlined,
  PlayCircleOutlined,
  PauseCircleOutlined,
  ReloadOutlined,
} from '@ant-design/icons';
import { startCronJob, stopCronJob, getCronJobStatus } from '../api/client';

const { Title, Paragraph } = Typography;

interface CronJob {
  name: string;
  description: string;
  running?: boolean;
}

const commonJobs: CronJob[] = [
  {
    name: 'scraping-job',
    description: 'Automated scraping of car listings from all sources',
  },
  {
    name: 'sending-job',
    description: 'Automated sending of WhatsApp messages to sellers',
  },
];

const CronJobsPage: React.FC = () => {
  const [jobs, setJobs] = useState<CronJob[]>(commonJobs);
  const [loading, setLoading] = useState<Record<string, boolean>>({});

  const handleStart = async (jobName: string) => {
    try {
      setLoading({ ...loading, [jobName]: true });
      const response = await startCronJob(jobName);
      message.success(response.data.message);
      await checkStatus(jobName);
    } catch (error: any) {
      message.error(`Failed to start job: ${error.message}`);
    } finally {
      setLoading({ ...loading, [jobName]: false });
    }
  };

  const handleStop = async (jobName: string) => {
    try {
      setLoading({ ...loading, [jobName]: true });
      const response = await stopCronJob(jobName);
      message.success(response.data.message);
      await checkStatus(jobName);
    } catch (error: any) {
      message.error(`Failed to stop job: ${error.message}`);
    } finally {
      setLoading({ ...loading, [jobName]: false });
    }
  };

  const checkStatus = async (jobName: string) => {
    try {
      const response = await getCronJobStatus(jobName);
      const updatedJobs = jobs.map((job) =>
        job.name === jobName ? { ...job, running: response.data.running } : job
      );
      setJobs(updatedJobs);
    } catch (error: any) {
      message.error(`Failed to check status: ${error.message}`);
    }
  };

  const checkAllStatuses = async () => {
    for (const job of commonJobs) {
      await checkStatus(job.name);
    }
  };

  useEffect(() => {
    checkAllStatuses();
  }, []);

  return (
    <div>
      <Space direction="vertical" size="large" style={{ width: '100%' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '16px' }}>
          <Title level={2}>
            <ClockCircleOutlined /> Cron Jobs Management
          </Title>
          <Button icon={<ReloadOutlined />} onClick={checkAllStatuses}>
            Refresh Status
          </Button>
        </div>

        <Row gutter={[16, 16]}>
          {jobs.map((job) => (
            <Col xs={24} md={12} key={job.name}>
              <Card
                title={
                  <Space>
                    <ClockCircleOutlined />
                    {job.name}
                  </Space>
                }
                extra={
                  job.running !== undefined ? (
                    job.running ? (
                      <Tag color="success">Running</Tag>
                    ) : (
                      <Tag color="default">Stopped</Tag>
                    )
                  ) : (
                    <Tag color="warning">Checking...</Tag>
                  )
                }
                hoverable
              >
                <Space direction="vertical" style={{ width: '100%' }} size="middle">
                  <Paragraph>{job.description}</Paragraph>
                  <Space wrap style={{ width: '100%', justifyContent: 'center' }}>
                    <Button
                      type="primary"
                      icon={<PlayCircleOutlined />}
                      onClick={() => handleStart(job.name)}
                      loading={loading[job.name]}
                      disabled={job.running === true}
                    >
                      Start
                    </Button>
                    <Button
                      danger
                      icon={<PauseCircleOutlined />}
                      onClick={() => handleStop(job.name)}
                      loading={loading[job.name]}
                      disabled={job.running === false}
                    >
                      Stop
                    </Button>
                  </Space>
                </Space>
              </Card>
            </Col>
          ))}
        </Row>

        <Card>
          <Paragraph type="secondary">
            <strong>Note:</strong> These controls manage scheduled cron jobs on the backend.
            Make sure the job names match those configured in the backend service.
          </Paragraph>
        </Card>
      </Space>
    </div>
  );
};

export default CronJobsPage;
