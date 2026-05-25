import React, { useEffect } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { getCategoryFeeForMobile } from 'actions/mobile/driverPlan';
import { Button, Col, Form, InputNumber, Row, Select } from 'antd';
import TextArea from 'antd/es/input/TextArea';

export default function ModalTransportFee({ item, onFinish, form }) {
  const dispatch = useDispatch();
  const categoryFee = useSelector((state) => state.driverPlanMobileStore.categoryFee);
  const value = form.getFieldValue();

  const handleChangeType = (Id, value) => {
    dispatch(getCategoryFeeForMobile({ TypeId: Id }));
    form.setFieldValue('FeeName', null);
    form.setFieldValue('CategoryFeeId', null);
  };

  const handleChangeCategoryFee = (Id, value) => {
    form.setFieldValue('FeeName', value.label);
  };

  useEffect(() => {
    if (item) {
      handleChangeType(item.TypeId);
      form.setFieldsValue(item);
    }
  }, [item]);
  return (
    <Form name="basic" form={form} onFinish={onFinish} autoComplete="off" layout="vertical">
      <Row>
        <Col span={24}>
          <Form.Item
            rules={[
              {
                required: true,
                message: 'Trường bắt buộc!'
              }
            ]}
            className="mb-3"
            label="Chọn loại phí"
            name="TypeId"
          >
            <Select
              onChange={handleChangeType}
              options={[
                {
                  value: 8,
                  label: 'Lái xe chi'
                },
                {
                  value: 7,
                  label: 'Hỗ trợ lái xe'
                }
              ]}
            />
          </Form.Item>
        </Col>
        <Col span={24}>
          <Form.Item
            rules={[
              {
                required: true,
                message: 'Trường bắt buộc!'
              }
            ]}
            className="mb-3"
            label="Tên phí"
            name="CategoryFeeId"
          >
            <Select
              onChange={handleChangeCategoryFee}
              disabled={!value.TypeId}
              options={categoryFee.map((item) => {
                return {
                  value: item.Id,
                  label: item.Name
                };
              })}
            />
          </Form.Item>
        </Col>
        <Col span={24}>
          <Form.Item
            rules={[
              {
                required: true,
                message: 'Trường bắt buộc!'
              }
            ]}
            className="mb-3"
            label="Đơn giá"
            name="TotalMoney"
          >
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
        <Col xs={24} md={24}>
          <Form.Item className="mb-3" label="Ghi chú" name="Description">
            <TextArea />
          </Form.Item>
        </Col>
      </Row>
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
