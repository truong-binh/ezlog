import React from 'react';
import { Col, Row } from 'reactstrap';
import { Button } from 'antd';
import { formatNumberToReadableString } from 'commons/MathUtils';
import { combinePlateNo, formmatDateToDDMMYYYYY } from 'commons/utils';

export default function CarDetail({ data, activeCar, handleClickEdit, onClickAdd, isLoading, isLoadingSummary }) {
  const cardDetailCar = (data) => {
    return (
      <div
        style={{
          with: '90%',
          height: 250,
          backgroundColor: '#321fdb',
          borderRadius: 20,
          padding: 20,
          display: 'flex',
          flexDirection: 'column',
          justifyContent: 'space-around',
          color: '#fff'
        }}
      >
        <h4>{data?.TransportCompany?.CustomerName}</h4>
        <Row>
          <Col>
            <h3>{combinePlateNo(data)}</h3>
            <h5>{data?.VehicleCategory?.VehicleName}</h5>
          </Col>
          <Col className="text-center">
            <i style={{ fontSize: 55 }} className="fa fa-truck" aria-hidden="true"></i>
          </Col>
        </Row>
        <Row>
          <Col>
            <h4>
              {data.EmployeeInfo !== undefined && data.EmployeeInfo !== null
                ? data.EmployeeInfo.FirstName + ' ' + data.EmployeeInfo.LastName
                : ''}
            </h4>
          </Col>
          <Col>
            <Row>
              <h4 className="mr-2">Hạn Đăng kiểm: </h4>
              <h4>{formmatDateToDDMMYYYYY(data?.TractorTrailerInfoDetail?.RegistryExpirationDate)}</h4>
            </Row>
          </Col>
        </Row>
      </div>
    );
  };

  const cardContentDetailCar = (data) => {
    return (
      <>
        <div className="mt-2">
          <h4 className="mt-3 mb-3 text-primary">Thống kê trong tháng</h4>
          <hr />
          <Row style={{ fontSize: 15, fontWeight: 400 }}>
            <Col>
              <p>Số chuyến</p>
            </Col>
            <Col>
              <p>{formatNumberToReadableString(data?.TractorTrailerInfoDetail?.TPCount ?? 0)} Chuyến</p>
            </Col>
          </Row>
          <Row>
            <Col>
              <p>Số KM di chuyển</p>
            </Col>
            <Col>
              <p>{data?.TractorTrailerInfoDetail?.OdometerIndexOfMonth ?? 0} Km</p>
            </Col>
          </Row>
          <Row>
            <Col>
              <p>Định mức dầu</p>
            </Col>
            <Col>
              <p>{formatNumberToReadableString(data?.TractorTrailerInfoDetail?.StandardOil ?? 0)} Lit</p>
            </Col>
          </Row>
        </div>
        <div className="mt-2">
          <h4 className="mt-3 mb-3 text-primary">Chuyến xe</h4>
          <hr />
          <Row style={{ fontSize: 15, fontWeight: 400 }}>
            <Col>
              <p>Ngày đi gần nhất</p>
            </Col>
            <Col>
              <p>{formmatDateToDDMMYYYYY(data?.TPDepartureDate?.DepartureDate)}</p>
            </Col>
          </Row>
          <Row>
            <Col>
              <p>Thời gian lái dài nhất</p>
            </Col>
            <Col>
              <p>{data?.TractorTrailerInfoDetail?.MaxDay ?? 0} Giờ</p>
            </Col>
          </Row>
          <Row>
            <Col>
              <p>Lần sửa gần nhất</p>
            </Col>
            <Col>
              <p>{formmatDateToDDMMYYYYY(data?.TractorTrailerInfoDetail?.RepairDate)}</p>
            </Col>
          </Row>
        </div>
      </>
    );
  };

  const cardButton = () => {
    const disabledEdit = activeCar?.Id ? false : true;
    return (
      <div className="card_button_car_detail">
        <Row className="justify-content-around">
          <Button
            onClick={() => {
              handleClickEdit(activeCar);
            }}
            disabled={disabledEdit || isLoading || isLoadingSummary}
            size="large"
            type="primary"
          >
            Chỉnh sửa{' '}
          </Button>
          <Button disabled={isLoading || isLoadingSummary} onClick={onClickAdd} size="large" type="primary">
            Thêm chuyến
          </Button>
        </Row>
      </div>
    );
  };

  return (
    <div className="container_car_detail">
      <div>
        {cardDetailCar(data)}
        {cardContentDetailCar(data)}
      </div>
      <div>{cardButton(data)}</div>
    </div>
  );
}
