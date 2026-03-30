import React, { useState, useEffect, useRef, useCallback } from "react";
import { Box, Text, useInput } from "ink";
import { dirname } from "node:path";
import { Modal } from "./Modal";
import { useStore } from "../../state/store";
import { configManager } from "../../services/ConfigManager";
import { storageManager } from "../../services/StorageManager";
import { themeManager } from "../../services/ThemeManager";
import { BUILTIN_THEMES } from "../../types/theme";
import { CALCULATOR_MODES, MODE_LABELS } from "../../types/ui";
import { VERSION } from "../../version";
import type { AngleUnit } from "../../types/ui";

const SETTINGS_TABS = ['general', 'theme', 'info'] as const;
type SettingsTab = (typeof SETTINGS_TABS)[number];

const TAB_LABELS: Record<SettingsTab, string> = {
    general: 'General',
    theme: 'Theme',
    info: 'Info',
};

interface Props {
    onClose: () => void;
}

export function SettingsModal({ onClose }: Props) {
    const theme = useStore(s => s.theme);
    const config = useStore(s => s.config);
    const originalThemeRef = useRef(theme);
    const confirmedThemeRef = useRef(config.ui.theme);

    const [activeTab, setActiveTab] = useState<SettingsTab>('general');
    const [themeNames, setThemeNames] = useState<string[]>([]);
    const [themeKeys, setThemeKeys] = useState<string[]>([]);
    const [themeIndex, setThemeIndex] = useState(0);
    const [generalIndex, setGeneralIndex] = useState(0);
    const [latestVersion, setLatestVersion] = useState<string | null>(null);
    const [isCheckingVersion, setIsCheckingVersion] = useState(true);
    const [hasVersionError, setHasVersionError] = useState(false);

    const previewTheme = useCallback(async (index: number) => {
        const key = themeKeys[index];
        if (!key) return;
        const t = await themeManager.loadTheme(key);
        useStore.getState().setTheme(t);
    }, [themeKeys]);

    useEffect(() => {
        (async () => {
            const available = await themeManager.listAvailable();
            const names = available.map(key => {
                const builtin = BUILTIN_THEMES[key];
                return builtin ? builtin.name : key;
            });
            setThemeKeys(available);
            setThemeNames(names);
            const currentIdx = available.indexOf(config.ui.theme);
            setThemeIndex(currentIdx >= 0 ? currentIdx : 0);
        })();
    }, []);

    useEffect(() => {
        if (activeTab === 'theme' && themeKeys.length > 0) {
            previewTheme(themeIndex);
        }
    }, [themeIndex, activeTab, themeKeys]);

    useEffect(() => {
        (async () => {
            try {
                const res = await fetch('https://api.github.com/repos/jourdanhaines/calctui/releases/latest');
                if (!res.ok) throw new Error('fetch failed');
                const data = await res.json();
                const tag = (data.tag_name as string).replace(/^v/, '');
                setLatestVersion(tag);
            } catch {
                setHasVersionError(true);
            } finally {
                setIsCheckingVersion(false);
            }
        })();
    }, []);

    const isUpdateAvailable = latestVersion !== null && latestVersion !== VERSION;

    useInput((input, key) => {
        if (key.escape) {
            // Revert to last confirmed theme
            const revertKey = confirmedThemeRef.current;
            (async () => {
                const t = await themeManager.loadTheme(revertKey);
                useStore.getState().setTheme(t);
            })();
            onClose();
            return;
        }

        // Tab switching: [, ], left, right
        if (input === '[' || key.leftArrow) {
            setActiveTab(prev => {
                const idx = SETTINGS_TABS.indexOf(prev);
                return SETTINGS_TABS[(idx - 1 + SETTINGS_TABS.length) % SETTINGS_TABS.length];
            });
            return;
        }
        if (input === ']' || key.rightArrow) {
            setActiveTab(prev => {
                const idx = SETTINGS_TABS.indexOf(prev);
                return SETTINGS_TABS[(idx + 1) % SETTINGS_TABS.length];
            });
            return;
        }

        if (activeTab === 'general') {
            handleGeneralInput(input, key);
        } else if (activeTab === 'theme') {
            handleThemeInput(input, key);
        } else if (activeTab === 'info') {
            if (input === 'u' && isUpdateAvailable) {
                useStore.getState().setStatusMessage('Run: curl -fsSL https://raw.githubusercontent.com/jourdanhaines/calctui/main/install.sh | bash');
                onClose();
            }
        }
    });

    function handleGeneralInput(input: string, key: any) {
        const generalItems = ['defaultMode', 'precision', 'angleUnit', 'historyLimit', 'appBackground', 'debugAst'];

        if (input === 'j' || key.downArrow) {
            setGeneralIndex(prev => Math.min(prev + 1, generalItems.length - 1));
            return;
        }
        if (input === 'k' || key.upArrow) {
            setGeneralIndex(prev => Math.max(prev - 1, 0));
            return;
        }

        if (key.return || input === ' ') {
            const item = generalItems[generalIndex];
            const store = useStore.getState();
            switch (item) {
                case 'defaultMode': {
                    const modes = CALCULATOR_MODES;
                    const idx = modes.indexOf(config.defaultMode);
                    const newMode = modes[(idx + 1) % modes.length];
                    updateConfig({ defaultMode: newMode });
                    break;
                }
                case 'precision': {
                    const newPrecision = config.precision >= 15 ? 2 : config.precision + 1;
                    updateConfig({ precision: newPrecision });
                    break;
                }
                case 'angleUnit': {
                    const newUnit: AngleUnit = config.angleUnit === 'degrees' ? 'radians' : 'degrees';
                    updateConfig({ angleUnit: newUnit });
                    store.setAngleUnit(newUnit);
                    break;
                }
                case 'historyLimit': {
                    const newLimit = config.historyLimit >= 500 ? 10 : config.historyLimit + 10;
                    updateConfig({ historyLimit: newLimit });
                    break;
                }
                case 'appBackground': {
                    const newUi = { ...config.ui, showAppBackground: !config.ui.showAppBackground };
                    store.updateConfig({ ui: newUi } as any);
                    configManager.save({ ...config, ui: newUi });
                    break;
                }
                case 'debugAst': {
                    updateConfig({ debugMode: !config.debugMode });
                    break;
                }
            }
        }
    }

    function handleThemeInput(input: string, key: any) {
        if (input === 'j' || key.downArrow) {
            setThemeIndex(prev => Math.min(themeNames.length - 1, prev + 1));
        } else if (input === 'k' || key.upArrow) {
            setThemeIndex(prev => Math.max(0, prev - 1));
        } else if (key.return) {
            const selectedKey = themeKeys[themeIndex];
            if (selectedKey) {
                confirmedThemeRef.current = selectedKey;
                (async () => {
                    const t = await themeManager.loadTheme(selectedKey);
                    useStore.getState().setTheme(t);
                    const cfg = await configManager.load();
                    cfg.ui.theme = selectedKey;
                    await configManager.save(cfg);
                    useStore.getState().updateConfig({ ui: { ...cfg.ui } });
                })();
                onClose();
            }
        }
    }

    function updateConfig(updates: Record<string, any>) {
        useStore.getState().updateConfig(updates);
        configManager.save({ ...config, ...updates });
    }

    return (
        <Modal title="Settings" width={50}>
            <Box>
                {SETTINGS_TABS.map((tab, index) => {
                    const isActive = tab === activeTab;
                    return (
                        <React.Fragment key={tab}>
                            <Box marginRight={1}>
                                <Text
                                    color={isActive ? theme.colors.modalTitleText : theme.colors.modalHintText}
                                    bold={isActive}
                                    underline={isActive}
                                >
                                    {TAB_LABELS[tab]}
                                </Text>
                            </Box>

                            {index < SETTINGS_TABS.length - 1 && (
                                <Box marginRight={1}>
                                    <Text color={theme.colors.modalHintText}>|</Text>
                                </Box>
                            )}
                        </React.Fragment>
                    );
                })}
            </Box>

            <Box flexDirection="column" marginTop={1}>
                {activeTab === 'general' && (
                    <Box flexDirection="column">
                        <SettingRow idx={0} sel={generalIndex} label="Default Mode" value={MODE_LABELS[config.defaultMode]} theme={theme} />
                        <SettingRow idx={1} sel={generalIndex} label="Precision" value={`${config.precision} decimals`} theme={theme} />
                        <SettingRow idx={2} sel={generalIndex} label="Angle Unit" value={config.angleUnit} theme={theme} />
                        <SettingRow idx={3} sel={generalIndex} label="History Limit" value={String(config.historyLimit)} theme={theme} />
                        <SettingRow idx={4} sel={generalIndex} label="App Background" value={config.ui.showAppBackground ? 'On' : 'Off'} theme={theme} />
                        <SettingRow idx={5} sel={generalIndex} label="Debug Mode" value={config.debugMode ? 'On' : 'Off'} theme={theme} />
                    </Box>
                )}

                {activeTab === 'theme' && (
                    <Box flexDirection="column">
                        {themeNames.map((name, index) => (
                            <Box
                                key={name}
                                backgroundColor={index === themeIndex ? theme.colors.selectedItemBg : undefined}
                            >
                                <Text color={index === themeIndex ? theme.colors.selectedItem : theme.colors.modalText}>
                                    {` ${name} `}
                                </Text>
                            </Box>
                        ))}
                    </Box>
                )}

                {activeTab === 'info' && (
                    <Box flexDirection="column" gap={1}>
                        <Box>
                            <Text color={theme.colors.modalText}>Version:     </Text>
                            <Text color={theme.colors.modalTitleText}>{VERSION} </Text>
                            {isCheckingVersion && <Text color="gray">(checking...)</Text>}
                            {hasVersionError && <Text color="gray">(unable to check)</Text>}
                            {!isCheckingVersion && !hasVersionError && !isUpdateAvailable && (
                                <Text color="green">(latest)</Text>
                            )}
                            {isUpdateAvailable && (
                                <Text color="yellow">(v{latestVersion} available)</Text>
                            )}
                        </Box>

                        <Box>
                            <Text color={theme.colors.modalText}>Author:      </Text>
                            <Text color={theme.colors.modalText}>Jourdan Haines</Text>
                        </Box>

                        <Box>
                            <Text color={theme.colors.modalText}>Install Dir: </Text>
                            <Text color={theme.colors.modalText}>{dirname(process.execPath)}</Text>
                        </Box>

                        <Box>
                            <Text color={theme.colors.modalText}>Config Dir:  </Text>
                            <Text color={theme.colors.modalText}>{storageManager.getBaseDir()}</Text>
                        </Box>
                    </Box>
                )}
            </Box>

            <Box marginTop={1}>
                <Text color={theme.colors.modalHintText}>
                    {activeTab === 'general' && '[/]: tabs  Enter/Space: toggle  Esc: close'}
                    {activeTab === 'theme' && '[/]: tabs  j/k: navigate  Enter: select  Esc: cancel'}
                    {activeTab === 'info' && isUpdateAvailable && '[/]: tabs  u: update  Esc: close'}
                    {activeTab === 'info' && !isUpdateAvailable && '[/]: tabs  Esc: close'}
                </Text>
            </Box>
        </Modal>
    );
}

function SettingRow({ idx, sel, label, value, theme }: {
    idx: number; sel: number; label: string; value: string; theme: { colors: any };
}) {
    const isSelected = idx === sel;

    return (
        <Box>
            <Text
                color={isSelected ? theme.colors.selectedItem : theme.colors.modalText}
                backgroundColor={isSelected ? theme.colors.selectedItemBg : undefined}
            >
                {isSelected ? '> ' : '  '}{label.padEnd(18)}{value}
            </Text>
        </Box>
    );
}
