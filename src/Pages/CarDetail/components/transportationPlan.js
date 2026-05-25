import React, { useState } from 'react';
import { Col, Row } from 'reactstrap';
import { Rate } from 'antd';
import { getValue } from 'commons/SelectUtils';
import { formatDateToDDMMYYHHmm, formmatDateToDDMMYYYYY, getRoute } from 'commons/utils';

export default function TransportationPlan({ TruckingPlans, activeCar, setActiveCar }) {
  return (
    <div>
      <Row
        style={{ position: 'sticky', top: 0, backgroundColor: '#fff', zIndex: 1 }}
        className="mt-2 mb-2 text-primary"
      >
        <Col xs={6}>
          <h3>Kế hoạch vận chuyển</h3>
        </Col>
        <Col xs={6}>
          <h3>Tuyến vận chuyển</h3>
        </Col>
      </Row>
      {TruckingPlans.map((item, index) => {
        const RouteAddress = getRoute(item?.Routes, {
          consignmentGoodTypeId: getValue(item?.Consignment?.ConsignmentGoodsTypeId)
        });
        const active = activeCar.Id === item.Id;
        return (
          <Col
            onClick={() => {
              setActiveCar(item);
            }}
            className={active ? 'active_car_detail' : 'car_detail'}
            key={index}
          >
            <h5>{item.DriverPlanCode}</h5> <Rate style={{ marginBottom: 10 }} allowHalf defaultValue={5} />
            <Row style={{ fontSize: 15, fontWeight: 400 }}>
              <Col xs={6}>
                <p>Ngày xe đi : {formmatDateToDDMMYYYYY(item.DepartureDate)}</p>
                <p>{item?.CustomerInfo?.CustomerName}</p>
                <p>
                  {item?.TruckingTypeInfo?.TruckingType} - {item?.CaculatingCategory?.Name}
                </p>
              </Col>
              <Col xs={6}>
                <p>Ngày giờ đóng hàng : {formatDateToDDMMYYHHmm(item?.GoodsTakingDate ?? item.DeliveryDate)}</p>
                <p>Ngày giờ trả hàng : {formatDateToDDMMYYHHmm(item.DeliveryDate)}</p>
                <p>{RouteAddress}</p>
              </Col>
            </Row>
            <hr />
          </Col>
        );
      })}
    </div>
  );
}
