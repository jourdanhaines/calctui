import { useState, useMemo, useCallback } from "react";

export interface ScrollableListState {
    selectedIndex: number;
    scrollOffset: number;
    visibleItems: number;
    setSelectedIndex: (index: number) => void;
    moveUp: () => void;
    moveDown: () => void;
    hasMore: { up: boolean; down: boolean };
}

export function useScrollableList(itemCount: number, visibleHeight: number): ScrollableListState {
    const [selectedIndex, setSelectedIndex] = useState(0);
    const [scrollOffset, setScrollOffset] = useState(0);

    const visibleItems = Math.max(1, visibleHeight - 2); // Account for panel border

    const moveUp = useCallback(() => {
        setSelectedIndex(prev => {
            const next = Math.max(0, prev - 1);
            setScrollOffset(offset => Math.min(offset, next));
            return next;
        });
    }, []);

    const moveDown = useCallback(() => {
        setSelectedIndex(prev => {
            const next = Math.min(itemCount - 1, prev + 1);
            setScrollOffset(offset => {
                if (next >= offset + visibleItems) return next - visibleItems + 1;
                return offset;
            });
            return next;
        });
    }, [itemCount, visibleItems]);

    const handleSetIndex = useCallback((index: number) => {
        const clamped = Math.max(0, Math.min(itemCount - 1, index));
        setSelectedIndex(clamped);
        setScrollOffset(offset => {
            if (clamped < offset) return clamped;
            if (clamped >= offset + visibleItems) return clamped - visibleItems + 1;
            return offset;
        });
    }, [itemCount, visibleItems]);

    const hasMore = useMemo(() => ({
        up: scrollOffset > 0,
        down: scrollOffset + visibleItems < itemCount,
    }), [scrollOffset, visibleItems, itemCount]);

    return {
        selectedIndex,
        scrollOffset,
        visibleItems,
        setSelectedIndex: handleSetIndex,
        moveUp,
        moveDown,
        hasMore,
    };
}
