import React, { useEffect } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { toast } from 'react-toastify';
import { Input } from 'reactstrap';
import { DeleteOutlined, EditOutlined } from '@ant-design/icons';
import { actionGetGoodCategory } from 'actions';
import { Button, Form, Row, Space, Table } from 'antd';
import httpClient from 'HttpClient';

const GoodCategoriesInfo = () => {
  const [form] = Form.useForm();
  const { goods } = useSelector((state) => state.customerStore);
  const dispatch = useDispatch();
  const getList = () => {
    dispatch(actionGetGoodCategory());
  };

  const onSubmit = (v) => {
    let action = null;
    if (v?.Id) {
      action = httpClient.put('/GoodsCategoryInfo/update', v);
    } else {
      action = httpClient.post('/GoodsCategoryInfo/create', v);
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
    form.setFieldsValue({ GoodsCategoryName: r?.GoodsCategoryName, Id: r?.Id });
  };

  const handleDelete = (r) => {
    httpClient
      .delete(`/GoodsCategoryInfo/delete/${r?.Id}`)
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
      title: 'Loại hàng',
      dataIndex: 'department',
      width: '70%',
      key: 'department',
      // eslint-disable-next-line react/display-name
      render: (_, r) => {
        return r?.GoodsCategoryName ?? '';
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
      <Form name="GoodCategoriesInfo" onFinish={onSubmit} layout="vertical" form={form}>
        <Form.Item
          label="Tên loại hàng"
          name="GoodsCategoryName"
          rules={[{ required: true, message: 'Vui lòng không để trống trường này !' }]}
        >
          <Input />
        </Form.Item>
        <Form.Item hidden name="Id"></Form.Item>
        <Row justify={'end'}>
          <Button type="primary" htmlType="submit">
            Lưu
          </Button>
        </Row>
      </Form>

      <Table dataSource={goods?.data ?? []} columns={columns} pagination={false} scroll={{ y: 250 }} />
    </Space>
  );
};

export default GoodCategoriesInfo;
