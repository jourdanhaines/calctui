import React from "react";
import { Box, Text } from "ink";
import { useStore } from "../../state/store";

interface Props {
    tabs: { id: string; label: string }[];
    activeTab: string;
}

export function TabBar({ tabs, activeTab }: Props) {
    const theme = useStore(s => s.theme);

    return (
        <Box>
            {tabs.map((tab, index) => {
                const isActive = tab.id === activeTab;

                return (
                    <React.Fragment key={tab.id}>
                        {index > 0 && <Text color={theme.colors.modalHintText}> │ </Text>}

                        <Text
                            color={isActive ? theme.colors.focusedBorder : theme.colors.modalHintText}
                            bold={isActive}
                            underline={isActive}
                        >
                            {tab.label}
                        </Text>
                    </React.Fragment>
                );
            })}
        </Box>
    );
}
