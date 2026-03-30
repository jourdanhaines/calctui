import React from "react";
import { Box } from "ink";
import { Panel } from "./Panel";
import { MainPanel } from "../panels/MainPanel";

interface Props {
    height: number;
}

export function MainContent({ height }: Props) {
    return (
        <Box flexDirection="column" flexGrow={1}>
            <Panel id="main" title="Calculator" height={height}>
                <MainPanel height={height} />
            </Panel>
        </Box>
    );
}
