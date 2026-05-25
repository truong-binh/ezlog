import React, { useEffect, useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { useParams } from 'react-router-dom';
import { ShoppingOutlined, UserOutlined } from '@ant-design/icons';
import { actionGetDriverPlanByID, actionGetStatusInfoOfDriverPlan, actionUpdateDriverPlan } from 'actions';
import { Col, message, Modal, Row } from 'antd';
import { getValue } from 'commons/SelectUtils';
import { detectPointsOnRoutes, formatDateToDDMMYYHHmm, getRoute, mapAddressNameWithPointType } from 'commons/utils';
import { IS_PACKING_POINT, IS_PICK_CONTAINER_POINT } from 'const/common';
import moment from 'moment';

import StepStatus from './Modal/StepStatus';

export default function DetailDriverPlan() {
  const dispatch = useDispatch();
  const { Id } = useParams();
  const [messageApi, contextHolder] = message.useMessage();
  const dataDetail = useSelector((state) => {
    return state.driverPlanStore?.inputDetail?.data;
  });
  const [isModalOpen, setIsModalOpen] = useState(false);
  const showModal = () => {
    setIsModalOpen(true);
  };

  const getPayload = (value) => {
    switch (getValue(value)) {
      case 10:
        return {
          ...dataDetail,
          GoodTypeId: dataDetail?.Consignment?.GoodTypeId ?? 0,
          TrunckingStatus: {
            Id: getValue(value)
          },
          TrunckingStatusId: getValue(value),
          GoodsTakingDate: moment().format('YYYY-MM-DDTHH:mm:ss')
        };
      case 11:
        return {
          ...dataDetail,
          GoodTypeId: dataDetail?.Consignment?.GoodTypeId ?? 0,
          TrunckingStatus: {
            Id: getValue(value)
          },
          TrunckingStatusId: getValue(value),
          GoodsReturningDate: moment().format('YYYY-MM-DDTHH:mm:ss')
        };

      default:
        return {
          ...dataDetail,
          GoodTypeId: dataDetail?.Consignment?.GoodTypeId ?? 0,
          TrunckingStatus: {
            Id: getValue(value)
          },
          TrunckingStatusId: getValue(value)
        };
    }
  };

  const handleSubmit = (value) => {
    const payload = getPayload(value);
    dispatch(actionUpdateDriverPlan(payload))
      .then((res) => {
        dispatch(actionGetDriverPlanByID(Id));
        setIsModalOpen(false);
        messageApi.info('Cập nhật thành công');
      })
      .catch((err) => {
        messageApi.error('Cập nhật thất bại');
      });
  };

  const handleCancel = () => {
    setIsModalOpen(false);
  };

  useEffect(() => {
    dispatch(actionGetDriverPlanByID(Id));
    dispatch(actionGetStatusInfoOfDriverPlan(Id));
  }, []);

  const renderModal = () => {
    return (
      <Modal
        title="Trạng thái"
        open={isModalOpen}
        cancelText="Đóng"
        okButtonProps={{ style: { display: 'none' } }}
        cancelButtonProps={{ style: { display: 'none' } }}
        onCancel={handleCancel}
      >
        <StepStatus handleSubmit={(value) => handleSubmit(value)} dataDetail={dataDetail} />
      </Modal>
    );
  };

  const renderContent = () => {
    const pointDetected = detectPointsOnRoutes(dataDetail?.Routes, {
      consignmentGoodTypeId: dataDetail?.ConsignmentGoodsType?.Id
    });
    const route = getRoute(dataDetail?.Routes, {
      consignmentGoodTypeId: dataDetail?.ConsignmentGoodsType?.Id
    });
    return (
      <>
        <h4>Chi tiết chuyến: {dataDetail?.DriverPlanCode}</h4>
        <>
          <Row className="mt-3">
            <Col className="text-center " xs={2} md={1}>
              <UserOutlined style={{ fontSize: '20px', color: '#08c' }} />
            </Col>
            <p className="font-weight-bold mr-2">Chủ hàng:</p>
          </Row>
          <div className="item-info">
            <p className="content-item">{dataDetail?.TransportCompany?.CustomerName}</p>
            <p className="content-item">{dataDetail?.TransportCompany?.Address}</p>
          </div>
        </>
        <>
          <Row className="mt-3">
            <Col className="text-center " xs={2} md={1}>
              <ShoppingOutlined style={{ fontSize: '20px', color: '#08c' }} />
            </Col>
            <p className="font-weight-bold mr-2">Thông tin hàng hóa:</p>
          </Row>
          <div className="item-info">
            <Row className="text-primary" style={{ cursor: 'pointer' }} onClick={showModal}>
              <p>Trạng thái:</p>
              <p className="content-item text-primary ml-2 ">{dataDetail?.TrunckingStatus?.Abbr}</p>
            </Row>
            <Row>
              <p>Hình thức: </p>
              <p className="content-item ml-2">{dataDetail?.Consignment?.TruckingType?.TruckingType}</p>
            </Row>
            <Row>
              <p>Loại hàng: </p>
              <p className="content-item ml-2">{dataDetail?.GoodsCategoryName}</p>
            </Row>
            <Row>
              <p>Loại cont: </p>
              <p className="content-item ml-2">{dataDetail?.ContSerialNo1?.ContCategory?.Abbr}</p>
            </Row>
            <Row>
              <p>Số vận đơn: </p>
              <p className="content-item ml-2">{dataDetail?.Consignment?.BillBookingNo}</p>
            </Row>
          </div>
        </>
        <>
          <Row className="mt-3">
            <Col className="text-center " xs={2} md={1}>
              {/* <ShoppingOutlined style={{ fontSize: '20px', color: '#08c' }} /> */}
              <i className="fa fa-map-marker" style={{ fontSize: '20px', color: '#08c' }} aria-hidden="true"></i>
            </Col>
            <p className="font-weight-bold mr-2">Thông tin chuyến đi:</p>
          </Row>
          <div className="item-info">
            <Row>
              <p>Tuyến đi: </p>
              <p className="content-item ml-2">{route}</p>
            </Row>
            <Row>
              <p>Điểm lấy vỏ/hàng: </p>
              <p className="content-item ml-2">{mapAddressNameWithPointType(pointDetected, IS_PACKING_POINT)}</p>
            </Row>
            <Row>
              <p>Điểm hạ vỏ/hàng: </p>
              <p className="content-item ml-2">{mapAddressNameWithPointType(pointDetected, IS_PICK_CONTAINER_POINT)}</p>
            </Row>
            <Row>
              <p>Thời gian nhận hàng: </p>
              <p className="content-item ml-2">{formatDateToDDMMYYHHmm(dataDetail?.GoodsTakingDate)}</p>
            </Row>
            <Row>
              <p>Thời gian giao hàng: </p>
              <p className="content-item ml-2">{formatDateToDDMMYYHHmm(dataDetail?.GoodsReturningDate)}</p>
            </Row>
            {/* <Row>
            <p>Người giao: </p>
            <p className="content-item ml-2">{pointDetected[2]}</p>
          </Row> */}
          </div>
        </>
      </>
    );
  };

  return (
    <>
      {contextHolder}
      {renderContent()}
      {renderModal()}
    </>
  );
}
