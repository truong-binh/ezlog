import React, { useEffect } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { toast } from 'react-toastify';
import { Input } from 'reactstrap';
import { DeleteOutlined, EditOutlined } from '@ant-design/icons';
import { getAllDepartment } from 'actions/report/importRepairPayment';
import { Button, Form, Row, Space, Table } from 'antd';
import httpClient from 'HttpClient';

const DepartmentInfo = () => {
  const [form] = Form.useForm();
  const { listDepartment } = useSelector((state) => state.importRepairPaymentReportStore);
  const dispatch = useDispatch();
  const getList = () => {
    dispatch(getAllDepartment());
  };

  const onSubmit = (v) => {
    let action = null;
    if (v?.Id) {
      action = httpClient.put('/DepartmentInfo/update', v);
    } else {
      action = httpClient.post('/DepartmentInfo/create', v);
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
    form.setFieldsValue({ DepartmentName: r?.DepartmentName, Id: r?.Id });
  };

  const handleDelete = (r) => {
    httpClient
      .delete(`/DepartmentInfo/delete/${r?.Id}`)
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
      title: 'Phòng ban',
      dataIndex: 'department',
      width: '70%',
      key: 'department',
      // eslint-disable-next-line react/display-name
      render: (_, r) => {
        return r?.DepartmentName ?? '';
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
        <Form.Item
          label="Tên phòng ban"
          name="DepartmentName"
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

      <Table dataSource={listDepartment} columns={columns} pagination={false} />
    </Space>
  );
};

export default DepartmentInfo;
