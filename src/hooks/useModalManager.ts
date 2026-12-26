import { useState, useCallback } from 'react';

interface ModalState {
  showNameModal: boolean;
  showWordModal: boolean;
  showTurnModal: boolean;
  showEliminationModal: boolean;
  showWrongGuessModal: boolean;
  showGameOverModal: boolean;
  showWordManagementModal: boolean;
  showLeaveModal: boolean;
  showConfirmEliminationModal: boolean;
}

export type ModalName = keyof ModalState;

export const useModalManager = () => {
  const [modals, setModals] = useState<ModalState>({
    showNameModal: false,
    showWordModal: false,
    showTurnModal: false,
    showEliminationModal: false,
    showWrongGuessModal: false,
    showGameOverModal: false,
    showWordManagementModal: false,
    showLeaveModal: false,
    showConfirmEliminationModal: false
  });

  const openModal = useCallback((modalName: ModalName) => {
    setModals(prev => ({ ...prev, [modalName]: true }));
  }, []);

  const closeModal = useCallback((modalName: ModalName) => {
    setModals(prev => ({ ...prev, [modalName]: false }));
  }, []);

  const closeAllModals = useCallback(() => {
    setModals({
      showNameModal: false,
      showWordModal: false,
      showTurnModal: false,
      showEliminationModal: false,
      showWrongGuessModal: false,
      showGameOverModal: false,
      showWordManagementModal: false,
      showLeaveModal: false,
      showConfirmEliminationModal: false
    });
  }, []);

  const toggleModal = useCallback((modalName: ModalName) => {
    setModals(prev => ({ ...prev, [modalName]: !prev[modalName] }));
  }, []);

  return {
    modals,
    openModal,
    closeModal,
    closeAllModals,
    toggleModal,
    // Individual modal getters for convenience
    showNameModal: modals.showNameModal,
    showWordModal: modals.showWordModal,
    showTurnModal: modals.showTurnModal,
    showEliminationModal: modals.showEliminationModal,
    showWrongGuessModal: modals.showWrongGuessModal,
    showGameOverModal: modals.showGameOverModal,
    showWordManagementModal: modals.showWordManagementModal,
    showLeaveModal: modals.showLeaveModal,
    showConfirmEliminationModal: modals.showConfirmEliminationModal
  };
};