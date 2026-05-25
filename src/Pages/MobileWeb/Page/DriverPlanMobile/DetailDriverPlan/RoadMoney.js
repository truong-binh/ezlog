import React, { useEffect } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { useParams } from 'react-router-dom';
import { actionGetDriverPlanByID } from 'actions';
import { updateTravelFeeMobileApp } from 'actions/mobile/driverPlan';
import { Button, Checkbox, Col, Form, Input, InputNumber, message, Row } from 'antd';
import TextArea from 'antd/es/input/TextArea';
import { convertToNumber } from 'commons/formatedNumber';

export default function RoadMoney() {
  const dispatch = useDispatch();
  const { Id } = useParams();
  const [form] = Form.useForm();
  const [messageApi, contextHolder] = message.useMessage();

  const dataDetail = useSelector((state) => {
    return state.driverPlanStore?.inputDetail?.data;
  });

  const onFinish = (values) => {
    const payload = {
      Id: Number(Id),
      OtherFee: values?.OtherFee ?? 0,
      TicketFee: values?.TicketFee ?? 0,
      MealAllowance: values?.MealAllowance ?? 0,
      LawFee: values?.LawFee ?? 0,
      TyreFee: values?.TyreFee ?? 0,
      TravelAllowanceBonus: values?.TravelAllowanceBonus ?? 0,
      ElectronicTicket: values?.ElectronicTicket ? true : false,
      HasReceivedTravelFee: values?.HasReceivedTravelFee ? true : false,
      Note: values?.Note ?? ''
    };
    dispatch(updateTravelFeeMobileApp(payload))
      .then((res) => {
        dispatch(actionGetDriverPlanByID(Id));
        messageApi.info('Cập nhật thành công');
      })
      .catch((err) => {
        messageApi.error('Cập nhật thất bại');
      });
  };

  const findListAddingFee = (data) => {
    const result = data?.filter((item) => item?.SortIndex === 1);
    return result?.length === 1 ? result[0]?.TravelAllowanceBonus : 0;
  };

  const initTotal = () => {
    const values = form.getFieldValue();
    const TicketFee = values?.TicketFee ?? 0;
    const MealAllowance = values?.MealAllowance ?? 0;
    const LawFee = values?.LawFee ?? 0;
    const TyreFee = values?.TyreFee ?? 0;
    const TravelAllowanceBonus = values?.TravelAllowanceBonus ?? 0;
    const ElectronicTicket = values?.ElectronicTicket ? true : false;

    form.setFieldValue(
      'Total',
      ElectronicTicket
        ? MealAllowance + LawFee + TyreFee + TravelAllowanceBonus
        : TicketFee + MealAllowance + LawFee + TyreFee + TravelAllowanceBonus
    );
  };

  useEffect(() => {
    const fee = convertToNumber(dataDetail?.TicketFee);
    const meal = convertToNumber(dataDetail?.MealAllowance);
    const law = convertToNumber(dataDetail?.LawFee);
    const tyreFee = convertToNumber(dataDetail?.TyreFee);
    const TravelAllowanceBonus = findListAddingFee(dataDetail?.Routes);

    const Total = dataDetail?.ElectronicTicket
      ? meal + law + tyreFee + TravelAllowanceBonus
      : meal + law + tyreFee + fee + TravelAllowanceBonus;

    const defaultValue = {
      StandardOil: dataDetail?.StandardOil,
      OtherFee: dataDetail?.OtherFee,
      TicketFee: dataDetail?.TicketFee,
      MealAllowance: dataDetail?.MealAllowance,
      TyreFee: dataDetail?.TyreFee,
      LawFee: dataDetail?.LawFee,
      Note: dataDetail?.Note,
      ElectronicTicket: dataDetail?.ElectronicTicket,
      TravelAllowanceBonus,
      Total
    };

    form.setFieldsValue(defaultValue);
  }, [dataDetail]);

  return (
    <Form
      name="basic"
      initialValues={{
        remember: true
      }}
      form={form}
      onFinish={onFinish}
      autoComplete="off"
      layout="vertical"
    >
      {contextHolder}
      <Row gutter={[16, 0]}>
        <Col xs={24} md={12}>
          <Form.Item className="mb-3" label="Định mức dầu" name="StandardOil">
            <InputNumber
              style={{ width: '100%' }}
              disabled={true}
              formatter={(value) => {
                if (value) {
                  return `${parseInt(value ?? 0)}`.replace(/\B(?=(\d{3})+(?!\d))/g, ',');
                } else {
                  return `${value}`.replace(/\B(?=(\d{3})+(?!\d))/g, ',');
                }
              }}
            />
          </Form.Item>
        </Col>
        <Col xs={24} md={12}>
          <Form.Item className="mb-3" label="Lương chuyến" name="OtherFee">
            <InputNumber
              disabled={true}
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
        <Col xs={20} md={12}>
          <Form.Item className="mb-3" label="Tổng chi phí" name="Total">
            <InputNumber
              disabled={true}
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
        <Col xs={4} md={12}>
          <Form.Item className="mb-3" label="Đã thu" valuePropName="checked" name="HasReceivedTravelFee">
            <Checkbox />
          </Form.Item>
        </Col>
      </Row>

      <hr />
      <Row gutter={[16, 0]}>
        <Col xs={20} md={12}>
          <Form.Item className="mb-3" label="Tiền vé" name="TicketFee">
            <InputNumber
              onChange={initTotal}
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
        <Col xs={4} md={12}>
          <Form.Item className="mb-3" label="Vé ETC" valuePropName="checked" name="ElectronicTicket">
            <Checkbox onChange={initTotal} />
          </Form.Item>
        </Col>
        <Col xs={24} md={12}>
          <Form.Item className="mb-3" label="Tiền đường" name="MealAllowance">
            <InputNumber
              onChange={initTotal}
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
        <Col xs={24} md={12}>
          <Form.Item className="mb-3" label="Tiền làm luật" name="LawFee">
            <InputNumber
              onChange={initTotal}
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
        <Col xs={24} md={12}>
          <Form.Item className="mb-3" label="Chi phí phát sinh" name="TyreFee">
            <InputNumber
              onChange={initTotal}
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
        <Col xs={24} md={12}>
          <Form.Item className="mb-3" label="Phí bồi dưỡng" name="TravelAllowanceBonus">
            <InputNumber
              onChange={initTotal}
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
          <Form.Item className="mb-3" label="Ghi chú" name="Note">
            <TextArea />
          </Form.Item>
        </Col>
      </Row>

      <Row>
        <Col span={24}>
          <Form.Item>
            <Button className="w-100" type="primary" htmlType="submit">
              Cập nhật
            </Button>
          </Form.Item>
        </Col>
      </Row>
    </Form>
  );
}
