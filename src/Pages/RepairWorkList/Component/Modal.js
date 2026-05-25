import React, { memo, useState } from 'react';
import { Modal, ModalBody, ModalHeader } from 'reactstrap';

function ModalRepairWorkList({ openModal, closeOpenModal, children }) {
  return (
    <>
      <Modal isOpen={openModal.isOpen} className={'modal-primary modal-lg '}>
        <ModalHeader
          toggle={() => {
            closeOpenModal();
          }}
        >
          {openModal.title ?? (openModal.item ? 'Cập nhật' : 'Thêm mới')}
        </ModalHeader>
        <ModalBody>{children}</ModalBody>
      </Modal>
    </>
  );
}

export default memo(ModalRepairWorkList);
