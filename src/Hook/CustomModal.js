import React, { useCallback, useState } from 'react';
import { Modal, ModalBody, ModalHeader } from 'reactstrap';

function CustomModal() {
  const [itemsModal, setItemsModal] = useState({ isOpen: false, item: {}, title: null, rootItem: {} });

  const handleOpenModal = useCallback((item, title, rootItem = {}) => {
    setItemsModal({ isOpen: true, item, title, rootItem });
  }, []);

  const handleCloseModal = useCallback(() => {
    setItemsModal({ isOpen: false, item: null, title: null, rootItem: {} });
  }, []);

  const renderModal = useCallback(
    ({ children }) => (
      <>
        <Modal isOpen={itemsModal.isOpen} className={'modal-primary modal-lg '}>
          <ModalHeader
            toggle={() => {
              handleCloseModal();
            }}
          >
            {itemsModal.title ?? (itemsModal.item ? 'Cập nhật' : 'Thêm mới')}
          </ModalHeader>
          <ModalBody>{children}</ModalBody>
        </Modal>
      </>
    ),
    [itemsModal]
  );

  return {
    Modal: renderModal,
    itemsModal,
    handleOpenModal,
    handleCloseModal
  };
}

export default CustomModal;
