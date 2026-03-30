import React from "react";
import { useInput } from "ink";
import { useStore } from "../../state/store";
import { HelpModal } from "./HelpModal";
import { SettingsModal } from "./SettingsModal";
import { SaveModal } from "./SaveModal";
import { HistoryModal } from "./HistoryModal";
import { SelectModal } from "./SelectModal";
import type { SelectModalData } from "../../types/ui";

export function ModalManager() {
    const modal = useStore(s => s.modal);
    const closeModal = useStore(s => s.closeModal);

    // Capture input when modal is open to prevent pass-through
    // Also handle Escape as a universal close for modals that don't have their own handler
    useInput((_input, key) => {
        if (!modal) return;
        if (key.escape) {
            closeModal();
        }
    }, { isActive: !!modal });

    if (!modal) return null;

    switch (modal.type) {
        case 'help':
            return <HelpModal onClose={closeModal} />;
        case 'settings':
            return <SettingsModal onClose={closeModal} />;
        case 'save':
            return <SaveModal data={modal.data as any} onClose={closeModal} />;
        case 'history':
            return <HistoryModal onClose={closeModal} />;
        case 'select':
            return <SelectModal {...(modal.data as SelectModalData)} onClose={closeModal} />;
        default:
            return null;
    }
}
