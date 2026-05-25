import React, { useEffect, useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { useParams } from 'react-router-dom';
import { DeleteOutlined, FormOutlined } from '@ant-design/icons';
import {
  createTransportFeeMobile,
  deleteTransportFeeMobile,
  getTransportFeeByTruckingPlanId,
  updateTransportFeeMobile
} from 'actions/mobile/driverPlan';
import { Button, Card, Col, Form, message, Modal, Popconfirm, Row } from 'antd';
import { formatedNumber } from 'commons/formatedNumber';
import { formatDateToDDMMYYHHmm } from 'commons/utils';

import ModalTransportFee from './Modal/ModalTransportFee';

export default function PayFor() {
  const [form] = Form.useForm();
  const { Id } = useParams();
  const dispatch = useDispatch();
  const [messageApi, contextHolder] = message.useMessage();
  const transportFee = useSelector((state) => state.driverPlanMobileStore.transportFee);
  const [isModalOpen, setIsModalOpen] = useState({
    isOpen: false,
    item: null,
    isUpdate: false
  });

  const showModal = (item, isUpdate) => {
    setIsModalOpen({
      isOpen: true,
      item: item,
      isUpdate
    });
  };

  const handleCancel = () => {
    setIsModalOpen({
      isOpen: false,
      item: null,
      isUpdate: false
    });
    form.resetFields();
  };

  const onFinish = () => {
    const values = form.getFieldValue();
    const payload = {
      Id: isModalOpen?.item?.Id ?? null,
      TruckingPlanId: Number(Id),
      TypeId: values.TypeId,
      CategoryFeeId: values.CategoryFeeId,
      FeeName: values.FeeName,
      Description: values.Description,
      TotalMoney: values.TotalMoney,
      ActualTotalMoney: values.TypeId === 8 ? values.TotalMoney : 0,
      ContractUnitPrice: 0,
      ActualTotalContractMoney: 0
    };
    let promise;
    if (isModalOpen.isUpdate) {
      promise = dispatch(updateTransportFeeMobile(payload));
    } else {
      promise = dispatch(createTransportFeeMobile(payload));
    }
    promise
      .then((res) => {
        onSearch();
        handleCancel();
        if (isModalOpen.isUpdate) {
          messageApi.info('Cập nhật thành công');
        } else {
          messageApi.info('Thêm mới thành công');
        }
      })
      .catch((err) => {
        if (isModalOpen.isUpdate) {
          messageApi.error('Cập nhật thất bại');
        } else {
          messageApi.error('Thêm mới thất bại');
        }
      });
  };

  const handleDelete = (Id) => {
    dispatch(deleteTransportFeeMobile(Id))
      .then((res) => {
        onSearch();
        messageApi.info('Xóa dữ liệu thành công');
      })
      .catch((err) => {
        messageApi.error('Xóa dữ thất bại');
      });
  };
  const onSearch = () => {
    dispatch(getTransportFeeByTruckingPlanId({ TruckingPlanId: Id }));
  };
  useEffect(() => {
    onSearch();
  }, []);

  const renderModal = () => {
    return (
      <Modal
        title={isModalOpen.item ? 'Sửa thông tin phí' : 'Thêm mới thông tin phí'}
        open={isModalOpen.isOpen}
        cancelText="Đóng"
        okButtonProps={{ style: { display: 'none' } }}
        cancelButtonProps={{ style: { display: 'none' } }}
        onCancel={handleCancel}
      >
        <ModalTransportFee item={isModalOpen.item} onFinish={onFinish} form={form} />
      </Modal>
    );
  };

  return (
    <div>
      {contextHolder}
      <Button
        onClick={() => {
          showModal();
        }}
        className="w-100"
      >
        Thêm mới
      </Button>
      <hr />
      {transportFee.map((item, index) => {
        return (
          <Card
            type="inner"
            className="mb-2"
            headStyle={{
              backgroundColor: '#3498db',
              color: '#fff'
            }}
            key={index}
            title={item.FeeName}
            extra={
              <Row>
                <Col
                  onClick={() => {
                    showModal(item, true);
                  }}
                >
                  <FormOutlined style={{ marginRight: 5, cursor: 'pointer', fontSize: '20px' }} />
                </Col>
                <Col
                // onClick={() => {
                //   handleDelete(item.Id);
                // }}
                >
                  <Popconfirm
                    title="Bạn có chắc xóa phí này"
                    onConfirm={() => {
                      handleDelete(item.Id);
                    }}
                    okText="Xóa"
                    cancelText="Không"
                    placement="left"
                  >
                    <DeleteOutlined style={{ cursor: 'pointer', fontSize: '20px' }} />
                  </Popconfirm>
                </Col>
              </Row>
            }
          >
            <Row>
              <Col span={16}>
                <Col>Ngày tạo: {formatDateToDDMMYYHHmm(item.CreatedDate)}</Col>
                <Col>Ghi chú: {item.Description}</Col>
              </Col>
              <Col span={8}>
                <h4>{formatedNumber(item.TotalMoney)} VNĐ</h4>
              </Col>
            </Row>
          </Card>
        );
      })}
      {renderModal()}
    </div>
  );
}
