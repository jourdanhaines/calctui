import React from "react";
import { Box, Text } from "ink";
import { useStore } from "../../state/store";

interface Props {
    items: { id: string; label: string; detail?: string }[];
    selectedIndex: number;
    scrollOffset: number;
    visibleItems: number;
    hasMore: { up: boolean; down: boolean };
}

export function ScrollableList({ items, selectedIndex, scrollOffset, visibleItems, hasMore }: Props) {
    const theme = useStore(s => s.theme);

    const visible = items.slice(scrollOffset, scrollOffset + visibleItems);

    return (
        <Box flexDirection="column">
            {hasMore.up && <Text color={theme.colors.modalHintText}>↑ more</Text>}

            {visible.map((item, index) => {
                const actualIndex = scrollOffset + index;
                const isSelected = actualIndex === selectedIndex;

                return (
                    <Box key={item.id}>
                        <Text
                            color={isSelected ? theme.colors.selectedItem : undefined}
                            backgroundColor={isSelected ? theme.colors.selectedItemBg : undefined}
                            wrap="truncate-end"
                        >
                            {isSelected ? '▸ ' : '  '}
                            {item.label}
                            {item.detail && <Text color={theme.colors.modalHintText}> {item.detail}</Text>}
                        </Text>
                    </Box>
                );
            })}

            {hasMore.down && <Text color={theme.colors.modalHintText}>↓ more</Text>}
        </Box>
    );
}
