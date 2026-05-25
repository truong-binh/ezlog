import React, { useEffect } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { toast } from 'react-toastify';
import { Input } from 'reactstrap';
import { DeleteOutlined, EditOutlined } from '@ant-design/icons';
import { actionGetUnitTypeByCategory } from 'actions';
import { Button, Col, Form, Row, Space, Table } from 'antd';
import httpClient from 'HttpClient';

const UnitInfo = ({ categoryId }) => {
  const [form] = Form.useForm();
  const { unitType } = useSelector((state) => state.unitTypeStore);
  const dispatch = useDispatch();
  const getList = () => {
    dispatch(actionGetUnitTypeByCategory(categoryId));
  };

  const onSubmit = (v) => {
    let action = null;
    const payload = { ...v, UnitCategoryId: categoryId };
    if (v?.Id) {
      action = httpClient.put('/Unit/update', payload);
    } else {
      action = httpClient.post('/Unit/create', payload);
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
      .delete(`/Unit/delete/${r?.Id}`)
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
      title: 'Đơn vị tính',
      dataIndex: 'UnitName',
      width: '70%',
      key: 'UnitName',
      // eslint-disable-next-line react/display-name
      render: (_, r) => {
        return r?.UnitName ?? '';
      }
    }
    // {
    //   title: 'CN',
    //   dataIndex: 'actions',
    //   width: '20%',
    //   key: 'actions',
    //   // eslint-disable-next-line react/display-name
    //   render: (_, r) => {
    //     return (
    //       <Space>
    //         <Button icon={<EditOutlined />} type="primary" onClick={() => handleEdit(r)}></Button>
    //         <Button icon={<DeleteOutlined />} type="primary" danger onClick={() => handleDelete(r)}></Button>
    //       </Space>
    //     );
    //   }
    // }
  ];
  return (
    <Space direction="vertical" style={{ width: '100%' }}>
      <Form name="unitInfo" onFinish={onSubmit} layout="vertical" form={form}>
        <Row gutter={16}>
          <Col span={12}>
            <Form.Item
              label="Tên gọi"
              name="UnitName"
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

        <Form.Item hidden name="Id"></Form.Item>
        <Row justify={'end'}>
          <Button type="primary" htmlType="submit">
            Lưu
          </Button>
        </Row>
      </Form>

      <Table dataSource={unitType?.data ?? []} columns={columns} pagination={false} scroll={{ y: 300 }} />
    </Space>
  );
};

export default UnitInfo;
