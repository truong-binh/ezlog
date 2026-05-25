import React, { useEffect } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { toast } from 'react-toastify';
import { Input } from 'reactstrap';
import { DeleteOutlined, EditOutlined } from '@ant-design/icons';
import { actionGetAllContainers } from 'actions';
import { Button, Col, Form, Row, Select, Space, Table } from 'antd';
import httpClient from 'HttpClient';

const ContCategories = () => {
  const [form] = Form.useForm();
  const { containersData } = useSelector((state) => state.containerStore);
  const dispatch = useDispatch();
  const getList = () => {
    dispatch(actionGetAllContainers());
  };

  const onSubmit = (v) => {
    let action = null;
    if (v?.Id) {
      action = httpClient.put('/Container/update', v);
    } else {
      action = httpClient.post('/Container/create', v);
    }
    action
      .then(() => {
        getList();
        form.resetFields();
      })
      .catch(() => {
        toast.error('Có lỗi xảy ra. Vui lòng thử lại sau.');
      });
  };
  const handleEdit = (r) => {
    form.setFieldsValue({
      ContCategoryName: r?.ContCategoryName,
      Id: r?.Id,
      Abbr: r?.Abbr,
      UnitId: r?.UnitId,
      Note: r?.Note
    });
  };

  const handleDelete = (r) => {
    httpClient
      .delete(`/Container/delete/${r?.Id}`)
      .then(() => {
        getList();
      })
      .catch(() => {
        toast.error('Có lỗi xảy ra. Vui lòng thử lại sau.');
      });
  };

  useEffect(() => {
    getList();
  }, []);

  const columns = [
    {
      title: 'Loại Container',
      dataIndex: 'container',
      width: '70%',
      key: 'container',
      // eslint-disable-next-line react/display-name
      render: (_, r) => {
        return r?.ContCategoryName ?? '';
      }
    },
    {
      title: 'CN',
      dataIndex: 'actions',
      width: '20%',
      key: 'actions',
      // eslint-disable-next-line react/display-name
      render: (_, r) => {
        return (
          <Space>
            <Button icon={<EditOutlined />} type="primary" onClick={() => handleEdit(r)}></Button>
            <Button icon={<DeleteOutlined />} type="primary" danger onClick={() => handleDelete(r)}></Button>
          </Space>
        );
      }
    }
  ];
  return (
    <Space direction="vertical" style={{ width: '100%' }}>
      <Form name="departmentInfo" onFinish={onSubmit} layout="vertical" form={form}>
        <Row gutter={16}>
          <Col span={12}>
            <Form.Item
              label="Tên gọi"
              name="ContCategoryName"
              rules={[{ required: true, message: 'Vui lòng không để trống trường này !' }]}
            >
              <Input />
            </Form.Item>
          </Col>
          <Col span={12}>
            {' '}
            <Form.Item label="Tên viết tắt" name="Abbr">
              <Input />
            </Form.Item>
          </Col>
        </Row>
        <Row gutter={16}>
          <Col span={12}>
            <Form.Item
              label="Loại container"
              name="UnitId"
              rules={[{ required: true, message: 'Vui lòng không để trống trường này !' }]}
            >
              <Select
                options={[
                  { value: 5, label: '20' },
                  { value: 6, label: '40' }
                ]}
              />
            </Form.Item>
          </Col>
          <Col span={12}>
            {' '}
            <Form.Item label="Ghi chú" name="Note">
              <Input />
            </Form.Item>
          </Col>
        </Row>

        <Form.Item hidden name="Id"></Form.Item>
        <Row justify={'end'}>
          <Button type="primary" htmlType="submit">
            Lưu
          </Button>
        </Row>
      </Form>

      <Table dataSource={containersData?.data ?? []} columns={columns} pagination={false} scroll={{ y: 300 }} />
    </Space>
  );
};

export default ContCategories;
