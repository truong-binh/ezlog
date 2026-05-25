import React, { memo, useEffect } from 'react';
import { useDispatch } from 'react-redux';
import { toast, ToastContainer } from 'react-toastify';
import { Modal, ModalBody, ModalHeader } from 'reactstrap';
import { actionCreateDownPaymentOrder } from 'actions';
import { getFeeType, getUnit } from 'actions/downPaymentOfOrder';
import { convertToNumber } from 'commons/formatedNumber';

import MyForm from './form';
function CreateFee({ isModalOpen, handleCancel, data }) {
  const dispatch = useDispatch();
  useEffect(() => {
    dispatch(getFeeType(2));
  }, []);
  const onHandleSubmit = async (payload) => {
    const StandardFeeName = payload?.FeeCategory?.FeeName;
    const Abbr = payload?.FeeCategory?.Abbr || '';
    const ContractUnitPrice = convertToNumber(payload?.UnitPrice) || 0;
    const FeeCategoryId = payload?.FeeCategory?.FeeCategoryId;
    dispatch(
      actionCreateDownPaymentOrder(data?.Consignment?.Id, {
        ...payload,
        StandardFeeName,
        UnitId: convertToNumber(payload.UnitId),
        UnitPrice: convertToNumber(payload.UnitPrice),
        Abbr,
        Quantity: convertToNumber(payload?.Quantity),
        ContractUnitPrice,
        FeeCategoryId,
        ConsignmentContainerId: null,
        AccountantId: null
      })
    )
      .then(() => {
        toast.info('Tạo phí thành công');
      })
      .catch((err) => {
        toast.error('Tạo phí không thành công');
      });
  };

  return (
    <Modal title="Tạo phí" isOpen={isModalOpen} onCancel={handleCancel} className="modal-primary modal-lg  p-3">
      <ModalHeader toggle={handleCancel}>Tạo phí</ModalHeader>
      <ModalBody>
        <MyForm
          handleCloseModal={() => handleCancel()}
          onHandleSubmit={(payload) => onHandleSubmit(payload)}
          assigneeOptions={[]}
        />
      </ModalBody>
    </Modal>
  );
}

export default memo(CreateFee);
