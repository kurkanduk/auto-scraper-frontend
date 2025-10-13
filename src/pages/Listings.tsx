import React, { useEffect, useState } from "react";
import {
  Table,
  Button,
  Select,
  Space,
  Tag,
  Typography,
  message,
  Tooltip,
} from "antd";
import { ReloadOutlined, LinkOutlined } from "@ant-design/icons";
import type { ColumnsType } from "antd/es/table";
import { getRecentListings } from "../api/client";
import type { Listing, ListingStatus, SellerType } from "../types/api";

const { Title } = Typography;

const statusColors: Record<ListingStatus, string> = {
  new: "success",
  processed: "processing",
  contacted: "warning",
  rejected: "error",
};

const sellerTypeColors: Record<SellerType, string> = {
  private: "blue",
  dealer: "purple",
  unknown: "default",
};

const ListingsPage: React.FC = () => {
  const [allListings, setAllListings] = useState<Listing[]>([]);
  const [filteredListings, setFilteredListings] = useState<Listing[]>([]);
  const [loading, setLoading] = useState(false);
  const [pageSize, setPageSize] = useState(20);
  const [currentPage, setCurrentPage] = useState(1);
  const [selectedSources, setSelectedSources] = useState<string[]>([]);

  const fetchListings = async () => {
    try {
      setLoading(true);
      // Fetch all listings and handle pagination on frontend
      const response = await getRecentListings("all");
      setAllListings(response.data.listings);
      setFilteredListings(response.data.listings);
    } catch (error) {
      message.error("Failed to fetch listings");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchListings();
  }, []);

  useEffect(() => {
    // Filter listings by selected sources
    if (selectedSources.length === 0) {
      setFilteredListings(allListings);
    } else {
      const filtered = allListings.filter((listing) =>
        selectedSources.includes(listing.source)
      );
      setFilteredListings(filtered);
    }
    setCurrentPage(1); // Reset to first page when filter changes
  }, [selectedSources, allListings]);

  const columns: ColumnsType<Listing> = [
    {
      title: "ID",
      dataIndex: "id",
      key: "id",
      width: 60,
      responsive: ["md"],
    },
    {
      title: "Title",
      dataIndex: "title",
      key: "title",
      ellipsis: true,
      render: (text: string, record) => (
        <Tooltip title={text}>
          <div>
            <div>{text}</div>
            {record.make && record.model && (
              <div style={{ fontSize: "12px", color: "#888" }}>
                {record.make} {record.model}
              </div>
            )}
          </div>
        </Tooltip>
      ),
    },
    {
      title: "Source",
      dataIndex: "source",
      key: "source",
      width: 120,
      render: (source: string) => <Tag color="blue">{source}</Tag>,
    },
    {
      title: "Price",
      dataIndex: "price",
      key: "price",
      width: 130,
      render: (price: number, record) =>
        price ? `${price.toLocaleString()} ${record.currency || ""}` : "N/A",
    },
    {
      title: "Year",
      dataIndex: "year",
      key: "year",
      width: 80,
      responsive: ["sm"],
    },
    {
      title: "Seller",
      dataIndex: "sellerType",
      key: "sellerType",
      width: 100,
      responsive: ["md"],
      render: (type: SellerType) => (
        <Tag color={sellerTypeColors[type]}>{type}</Tag>
      ),
    },
    {
      title: "Status",
      dataIndex: "status",
      key: "status",
      width: 110,
      render: (status: ListingStatus) => (
        <Tag color={statusColors[status]}>{status}</Tag>
      ),
    },
    {
      title: "Actions",
      key: "actions",
      width: 100,
      fixed: "right",
      render: (_, record) => (
        <Button
          type="link"
          icon={<LinkOutlined />}
          href={record.url}
          target="_blank"
          size="small"
        >
          View
        </Button>
      ),
    },
  ];

  return (
    <div>
      <Space direction="vertical" size="large" style={{ width: "100%" }}>
        <div
          style={{
            display: "flex",
            justifyContent: "space-between",
            flexWrap: "wrap",
            gap: "16px",
          }}
        >
          <Title level={2}>Listings ({filteredListings.length})</Title>
          <Button icon={<ReloadOutlined />} onClick={fetchListings}>
            Refresh
          </Button>
        </div>

        {/* Source Filter */}
        <Space wrap>
          <span style={{ fontWeight: 500 }}>Filter by source:</span>
          <Select
            mode="multiple"
            allowClear
            placeholder="Select sources"
            style={{ minWidth: 250 }}
            value={selectedSources}
            onChange={setSelectedSources}
            options={[
              { label: "Mobile.de", value: "mobile.de" },
              { label: "Otomoto", value: "otomoto" },
              { label: "Bazos", value: "bazos" },
              { label: "AutoScout24", value: "auto-scout" },
            ]}
          />
        </Space>

        <Table
          columns={columns}
          dataSource={filteredListings}
          rowKey="id"
          loading={loading}
          pagination={{
            current: currentPage,
            pageSize: pageSize,
            total: filteredListings.length,
            showSizeChanger: true,
            showQuickJumper: true,
            showTotal: (total, range) =>
              `${range[0]}-${range[1]} of ${total} items`,
            pageSizeOptions: ["10", "20", "50", "100"],
            onChange: (page, newPageSize) => {
              setCurrentPage(page);
              if (newPageSize !== pageSize) {
                setPageSize(newPageSize);
                setCurrentPage(1);
              }
            },
          }}
          scroll={{ x: 800 }}
        />
      </Space>
    </div>
  );
};

export default ListingsPage;
