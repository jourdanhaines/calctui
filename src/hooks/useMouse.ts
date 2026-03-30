import { useEffect } from "react";
import { useStdin } from "ink";

export interface MouseEvent {
    type: 'press' | 'release' | 'scroll-up' | 'scroll-down' | 'move';
    button: number;
    col: number;
    row: number;
}

interface MouseOptions {
    isActive: boolean;
    onMouseEvent: (event: MouseEvent) => void;
}

export function useMouse({ isActive, onMouseEvent }: MouseOptions) {
    const { stdin } = useStdin();

    useEffect(() => {
        if (!isActive) return;

        // Enable SGR mouse mode:
        // ?1000h = button tracking (press/release)
        // ?1002h = button-event tracking (press/release/drag)
        // ?1006h = SGR extended coordinates (allows coordinates > 223)
        process.stdout.write("\x1b[?1000h\x1b[?1002h\x1b[?1006h");

        function handleData(data: Buffer) {
            const str = data.toString();

            // SGR mouse format: \x1b[<button;col;rowM (press) or \x1b[<button;col;rowm (release)
            const regex = /\x1b\[<(\d+);(\d+);(\d+)([Mm])/g;
            let match: RegExpExecArray | null;

            while ((match = regex.exec(str)) !== null) {
                const button = parseInt(match[1], 10);
                const col = parseInt(match[2], 10);
                const row = parseInt(match[3], 10);
                const isRelease = match[4] === 'm';

                // Scroll events
                if (button === 64) {
                    onMouseEvent({ type: 'scroll-up', button: 64, col, row });
                    continue;
                }
                if (button === 65) {
                    onMouseEvent({ type: 'scroll-down', button: 65, col, row });
                    continue;
                }

                // Movement events (button + 32)
                if (button >= 32 && button <= 34) {
                    onMouseEvent({ type: 'move', button: button - 32, col, row });
                    continue;
                }

                // Button press/release (0=left, 1=middle, 2=right)
                if (isRelease) {
                    onMouseEvent({ type: 'release', button, col, row });
                } else {
                    onMouseEvent({ type: 'press', button, col, row });
                }
            }
        }

        stdin.on("data", handleData);

        return () => {
            stdin.off("data", handleData);
            process.stdout.write("\x1b[?1000l\x1b[?1002l\x1b[?1006l");
        };
    }, [isActive, onMouseEvent, stdin]);
}
