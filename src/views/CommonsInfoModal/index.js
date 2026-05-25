import React from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { visibleModalCommonsInfo } from 'actions';
import { Modal } from 'antd';

const CommonsInfoModal = ({ children }) => {
  const { modalCommonsInfo } = useSelector((state) => state.commonStore);
  const dispatch = useDispatch();
  const closeModal = () => {
    dispatch(visibleModalCommonsInfo({ visible: false, title: '' }));
  };

  return modalCommonsInfo.visible ? (
    <Modal
      visible={modalCommonsInfo.visible}
      title={modalCommonsInfo.title}
      footer={null}
      onCancel={closeModal}
      width={'40%'}
    >
      {children}
    </Modal>
  ) : null;
};

export default CommonsInfoModal;
