import React, { useEffect } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { MinusCircleOutlined, PlusOutlined } from '@ant-design/icons';
import { createDayRepairing, getByFeeCategoryId } from 'actions/mobile/RepairActions';
import { Button, Card, Col, Form, Input, InputNumber, message, Row, Select } from 'antd';
import TextArea from 'antd/es/input/TextArea';
import { combinePlateNo } from 'commons/utils';
import moment from 'moment';

export default function RepairOfTheDay() {
  const dispatch = useDispatch();
  const [messageApi, contextHolder] = message.useMessage();
  const [form] = Form.useForm();
  const feeCategory = useSelector((state) => state.RepairMobileStore.feeCategory);
  const { tractorTrailerByEmployee } = useSelector((state) => {
    return state.driverPlanStore;
  });

  const mapTractorTrailerByEmployee = tractorTrailerByEmployee.map((item) => {
    return {
      ...item,
      label: combinePlateNo(item),
      value: item.Id
    };
  });

  const onFinish = () => {
    const values = form.getFieldValue();
    const repairing = values.repairing;
    const currentDate = moment().format('DDMMYY');
    const bilCode = `SN${currentDate}-${values.tractorTrailer.PlateNo}`;
    const payload = repairing?.map((item, index) => {
      const itemRerpair = {
        Quantity: item.Quantity,
        UnitPrice: item.UnitPrice,
        SparePartName: item?.FeeName,
        IsOutSource: false,
        SparePartId: item?.Id,
        RepairingContent: item.RepairingContent
      };
      return itemRerpair;
    });
    const filterPayload = payload?.filter((item) => item?.UnitPrice > 0);

    dispatch(createDayRepairing(values.tractorTrailerId, bilCode, filterPayload))
      .then((res) => {
        form.resetFields();
        initialFields();
        messageApi.info('Thêm mới thành công');
      })
      .catch((err) => {
        messageApi.error('Thêm mới thất bại');
      });
  };

  const initialFields = () => {
    form.setFieldsValue({ repairing: feeCategory });
  };

  useEffect(() => {
    initialFields();
  }, [feeCategory]);

  useEffect(() => {
    dispatch(
      getByFeeCategoryId({
        feeCategoryId: 18
      })
    );
  }, []);

  return (
    <Form form={form} name="dynamic_form_item" onFinish={onFinish} layout="vertical">
      {contextHolder}
      <Row gutter={[16, 16]}>
        <Col xs={24} md={12}>
          <Form.Item
            className="mb-3"
            // label="Chọn xe"
            name="tractorTrailerId"
            rules={[{ required: true, message: 'Trường bắt buộc!' }]}
          >
            <Select
              placeholder="Chọn xe"
              style={{ width: '100%' }}
              options={mapTractorTrailerByEmployee}
              onChange={(Id, value) => {
                form.setFieldValue('tractorTrailer', value);
              }}
            />
          </Form.Item>
        </Col>
        <Col xs={24} md={12}>
          <Form.Item>
            <Button type="primary" style={{ width: '100%' }} htmlType="submit">
              Thêm mới
            </Button>
          </Form.Item>
        </Col>
      </Row>
      <hr />
      <Form.List name="repairing">
        {(fields, { add, remove }) => (
          <>
            {fields.map(({ key, name, fieldKey, ...restField }, index) => {
              return (
                <Card
                  key={index}
                  type="inner"
                  className="mb-2"
                  headStyle={{
                    backgroundColor: '#3498db',
                    color: '#fff'
                  }}
                  title={feeCategory?.[index]?.FeeName}
                >
                  <Row gutter={[10, 10]}>
                    <Col span={18}>
                      <Form.Item
                        className="mb-3"
                        label="Đơn giá"
                        name={[name, 'UnitPrice']}
                        fieldKey={[fieldKey, 'UnitPrice']}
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
                    <Col span={6}>
                      <Form.Item
                        className="mb-3"
                        label="Số lượng"
                        name={[name, 'Quantity']}
                        fieldKey={[fieldKey, 'Quantity']}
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
                      <Form.Item
                        className="mb-3"
                        label="Nội dung"
                        name={[name, 'RepairingContent']}
                        fieldKey={[fieldKey, 'RepairingContent']}
                      >
                        <TextArea />
                      </Form.Item>
                    </Col>
                  </Row>
                </Card>
              );
            })}
          </>
        )}
      </Form.List>
    </Form>
  );
}
