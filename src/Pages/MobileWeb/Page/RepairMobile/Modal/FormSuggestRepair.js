import React, { useEffect } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { actionGetAllUsers } from 'actions';
import { getUserPosition } from 'actions/mobile/RepairActions';
import { Button, Col, DatePicker, Form, Input, InputNumber, Row, Select } from 'antd';
import TextArea from 'antd/es/input/TextArea';
import dayjs from 'dayjs';

export default function FormSuggestRepair({ form, item, onFinish }) {
  const dispatch = useDispatch();
  const userPosition = useSelector((state) => state.RepairMobileStore.userPosition);
  const users = useSelector((state) => state.userStore.users);

  useEffect(() => {
    if (item) {
      form.setFieldsValue(item);
      dispatch(getUserPosition('1,2,3,4,5,6,7,9'));
      dispatch(actionGetAllUsers());
    }
  }, [item]);

  const formCreate = () => {
    return (
      <Row>
        <Col xs={24} md={24}>
          <Form.Item
            rules={[
              {
                required: true,
                message: 'Trường bắt buộc!'
              }
            ]}
            className="mb-3"
            label="Nội dung"
            name="Description"
          >
            <TextArea />
          </Form.Item>
        </Col>
        <Col span={24}>
          <Form.Item className="mb-3" label="Chỉ số KM" name="TotalMoney">
            <InputNumber
              formatter={(value) => {
                if (value) {
                  return `${parseInt(value ?? 0)}`.replace(/\B(?=(\d{3})+(?!\d))/g, ',');
                } else {
                  return `${value}`.replace(/\B(?=(\d{3})+(?!\d))/g, ',');
                }
              }}
              style={{ width: '100%' }}
            />
          </Form.Item>
        </Col>
        <Col span={24}>
          <Form.Item className="mb-3" label="Ngày" name="Date">
            <DatePicker disabled={true} style={{ width: '100%' }} />
          </Form.Item>
        </Col>
      </Row>
    );
  };

  const formUpdate = () => {
    return (
      <Row>
        <Col xs={24} md={24}>
          <Form.Item className="mb-3" label="Tên đề xuất" name="Subject">
            <Input />
          </Form.Item>
        </Col>
        <Col xs={24} md={24}>
          <Form.Item className="mb-3" label="Nội dung" name="Description">
            <Input />
          </Form.Item>
        </Col>
        <Col xs={24} md={24}>
          <Form.Item className="mb-3" label="Người làm" name="AssigneeId">
            <Select
              disabled={true}
              options={users.map((item) => {
                return { value: item.Id, label: item.UserName };
              })}
            />
          </Form.Item>
        </Col>
        <Col xs={24} md={24}>
          <Form.Item className="mb-3" label="Người phê duyệt" name="ApproverId">
            <Select
              options={userPosition.map((item) => {
                return { value: item.Id, label: item.UserName };
              })}
            />
          </Form.Item>
        </Col>
      </Row>
    );
  };

  return (
    <Form
      name="basic"
      form={form}
      initialValues={{ Date: dayjs() }}
      onFinish={onFinish}
      autoComplete="off"
      layout="vertical"
    >
      {item ? formUpdate() : formCreate()}

      <Row>
        <Col span={24}>
          <Form.Item>
            <Button className="w-100" type="primary" htmlType="submit">
              {item ? 'Cập nhật' : 'Thêm mới'}
            </Button>
          </Form.Item>
        </Col>
      </Row>
    </Form>
  );
}
