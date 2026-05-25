import { useCallback, useState } from 'react';

export default function useModal() {
  const [openModal, setOpenModal] = useState({ isOpen: false, item: {}, title: null });

  const handleOpenModal = useCallback((item, title) => {
    setOpenModal({ isOpen: true, item, title });
  }, []);

  const closeOpenModal = useCallback(() => {
    setOpenModal({ isOpen: false, item: null, title: null });
  }, []);

  return {
    openModal,
    handleOpenModal,
    closeOpenModal
  };
}
