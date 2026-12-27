import { useState, useCallback } from 'react';

export interface ModalState {
  showNameModal: boolean;
  showWordModal: boolean;
  showTurnModal: boolean;
  showEliminationModal: boolean;
  showWrongGuessModal: boolean;
  showWordManagementModal: boolean;
  showLeaveModal: boolean;
  showRulesModal: boolean;
  showChangeWordsModal: boolean;
  showConfirmEliminationModal: boolean;
}

export type ModalName = keyof ModalState;

export const useModalManager = (initial?: Partial<ModalState>) => {
  const [modals, setModals] = useState<ModalState>({
    showNameModal: false,
    showWordModal: false,
    showTurnModal: false,
    showEliminationModal: false,
    showWrongGuessModal: false,
    showWordManagementModal: false,
    showLeaveModal: false,
    showRulesModal: false,
    showChangeWordsModal: false,
    showConfirmEliminationModal: false,
    ...initial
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
      showWordManagementModal: false,
      showLeaveModal: false,
      showRulesModal: false,
      showChangeWordsModal: false,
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
    showWordManagementModal: modals.showWordManagementModal,
    showLeaveModal: modals.showLeaveModal,
    showRulesModal: modals.showRulesModal,
    showChangeWordsModal: modals.showChangeWordsModal,
    showConfirmEliminationModal: modals.showConfirmEliminationModal
  };
};