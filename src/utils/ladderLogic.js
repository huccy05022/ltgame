/**
 * Generates random horizontal bars for the ladder.
 * @param {number} numLines - Number of vertical lines (e.g. 4).
 * @param {number} numBars - Approximate number of horizontal bars.
 * @returns {Array} List of bars: { id, leftLineIndex, yPercent }
 */
export const generateLadder = (numLines, numBars = 10) => {
    const bars = [];
    const minGap = 5; // Minimum vertical gap %

    // Randomly place bars
    // To avoid overlapping or too close bars, we can divide vertical space into slots
    // Or just random try-and-check

    const possibleSlots = [];
    for (let i = 10; i < 90; i += minGap) {
        possibleSlots.push(i);
    }

    // Shuffle slots
    for (let i = possibleSlots.length - 1; i > 0; i--) {
        const j = Math.floor(Math.random() * (i + 1));
        [possibleSlots[i], possibleSlots[j]] = [possibleSlots[j], possibleSlots[i]];
    }

    // Take first N slots
    const usedSlots = possibleSlots.slice(0, numBars).sort((a, b) => a - b);

    usedSlots.forEach((y, index) => {
        // Pick a random line to connect to right (0 to numLines - 2)
        // Avoid having two bars at exact same Y (already handled by slots)
        // Avoid strictly adjacent bars connecting same lines? No need, Amidakuji allows it.
        const leftLineIndex = Math.floor(Math.random() * (numLines - 1));

        // Check if previous bar at this Y (not possible with slots)
        // But check if previous bar is too close and connects adjacent lines involved in a "cross"?
        // Standard Amidakuji just needs distinct Y for horizontal bars.

        bars.push({
            id: `bar-${index}`,
            leftLineIndex,
            yPercent: y
        });
    });

    return bars;
};

/**
 * Traces the path from startLine to the bottom.
 * @param {Array} bars - The generated ladder bars.
 * @param {number} startLineIndex - The starting vertical line index (0-based).
 * @param {number} numLines - Total vertical lines.
 * @returns {Object} result: { endLineIndex, pathPoints: [{x, y}] }
 * Note: pathPoints are conceptual (lineIndex, yPercent).
 */
export const tracePath = (bars, startLineIndex) => {
    let currentLine = startLineIndex;
    const pathSteps = []; // List of events: { type: 'vertical'|'horizontal', toLine, atY }

    // Sort bars by Y just in case
    const sortedBars = [...bars].sort((a, b) => a.yPercent - b.yPercent);

    let currentY = 0;

    for (const bar of sortedBars) {
        if (bar.yPercent < currentY) continue; // Should not happen if sorted

        // Check if this bar connects to our current line
        if (bar.leftLineIndex === currentLine) {
            // Bar goes to right (current -> current+1)
            pathSteps.push({ type: 'vertical', line: currentLine, fromY: currentY, toY: bar.yPercent });
            pathSteps.push({ type: 'horizontal', fromLine: currentLine, toLine: currentLine + 1, y: bar.yPercent });
            currentLine = currentLine + 1;
            currentY = bar.yPercent;
        } else if (bar.leftLineIndex === currentLine - 1) {
            // Bar comes from left (current-1 -> current)
            pathSteps.push({ type: 'vertical', line: currentLine, fromY: currentY, toY: bar.yPercent });
            pathSteps.push({ type: 'horizontal', fromLine: currentLine, toLine: currentLine - 1, y: bar.yPercent });
            currentLine = currentLine - 1;
            currentY = bar.yPercent;
        }
    }

    // Final vertical segment to bottom
    pathSteps.push({ type: 'vertical', line: currentLine, fromY: currentY, toY: 100 });

    return {
        endLineIndex: currentLine,
        pathSteps
    };
};
