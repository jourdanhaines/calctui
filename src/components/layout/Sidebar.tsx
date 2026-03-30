import React from "react";
import { Box } from "ink";
import { Panel } from "./Panel";
import { ModeSelector } from "../panels/ModeSelector";
import { HistoryList } from "../panels/HistoryList";

interface Props {
    width: number;
    height: number;
}

export function Sidebar({ width, height }: Props) {
    const modesHeight = Math.floor(height * 0.4);
    const historyHeight = height - modesHeight;

    return (
        <Box flexDirection="column" width={width}>
            <Panel id="modes" title="Modes" height={modesHeight}>
                <ModeSelector />
            </Panel>

            <Panel id="history" title="History" height={historyHeight}>
                <HistoryList height={historyHeight} />
            </Panel>
        </Box>
    );
}
