import React, { useState, useEffect, useRef } from 'react';
import ReactDOM from 'react-dom';
import { useNavigate } from 'react-router-dom';
import Layout from '../components/Layout';
import Button from '../components/Button';
import { useGame } from '../contexts/GameContext';
import { generateLadder, tracePath } from '../utils/ladderLogic';


const SVG_WIDTH = 600;
const SVG_HEIGHT = 400;

const Game = () => {
    const navigate = useNavigate();
    const { currentUser, activeCampaign, deductDraw, getRemainingDraws, addLog, currentTheme, recordWin } = useGame();

    const [gameState, setGameState] = useState('CHOOSING'); // CHOOSING, ANIMATING, REVEALED
    const [ladderData, setLadderData] = useState([]);
    const [selectedLine, setSelectedLine] = useState(null);
    const [prizesAtBottom, setPrizesAtBottom] = useState([]); // Array of Prizes
    const [wonPrize, setWonPrize] = useState(null);

    // Dynamic Layout Props
    const numLines = activeCampaign?.prizes?.length || 5;
    const lineSpacing = SVG_WIDTH / numLines;
    const paddingX = lineSpacing / 2;

    const remainingDraws = activeCampaign ? getRemainingDraws(activeCampaign.id) : 0;
    const isKawaii = currentTheme.id === 'kawaii';

    const [avatarPos, setAvatarPos] = useState({ x: 0, y: 0 });
    const [avatarTransition, setAvatarTransition] = useState('0.3s linear');
    const [showResultPopup, setShowResultPopup] = useState(false);
    const [avatarFacing, setAvatarFacing] = useState(1);
    const hasLogged = useRef(false);

    // Safety check
    useEffect(() => {
        if (!currentUser) {
            navigate('/');
        }
    }, [currentUser, navigate]);

    // Logging & Deduction Effect (Runs once when Revealed)
    useEffect(() => {
        if (gameState === 'REVEALED' && wonPrize && !hasLogged.current) {
            hasLogged.current = true;

            console.log('Game Revealed. Processing result...', { currentUser, activeCampaign, wonPrize });

            if (currentUser && activeCampaign) {
                const logData = {
                    campaignId: activeCampaign.id,
                    campaignName: activeCampaign.name,
                    customerId: currentUser.id,
                    orderNumber: currentUser.orderNumber,
                    prizeId: wonPrize.id,
                    prizeName: wonPrize.name,
                    timestamp: new Date().toISOString()
                };

                // 1. Log to Local Admin
                console.log('Adding local log...');
                addLog(logData);

                // 1.5 Record Win (Update Quantity)
                recordWin(activeCampaign.id, wonPrize.id);

                // 2. Log to Google Sheet


                // 3. Deduct Draw Count
                console.log('Deducting draw...');
                deductDraw(activeCampaign.id);
            } else {
                console.error('Missing core data for logging', { currentUser, activeCampaign });
            }
        }
    }, [gameState, wonPrize, currentUser, activeCampaign, addLog, deductDraw, recordWin]);

    // Initialize prizes
    useEffect(() => {
        if (gameState === 'CHOOSING' && prizesAtBottom.length === 0 && activeCampaign) {
            // ... (existing helper code logic kept implicit via diff, assuming line alignment) ...
            if (activeCampaign.prizes && activeCampaign.prizes.length > 0) {
                const shuffled = [...activeCampaign.prizes];
                while (shuffled.length < numLines) {
                    shuffled.push({ id: `dummy-${shuffled.length}`, name: '銘謝惠顧', probability: 0 });
                }
                const finalPrizes = shuffled.sort(() => Math.random() - 0.5).slice(0, numLines);
                setPrizesAtBottom(finalPrizes);
            }
        }
    }, [gameState, prizesAtBottom.length, activeCampaign, numLines]);

    const handleSelectStart = (lineIndex) => {
        if (gameState !== 'CHOOSING') return;
        if (remainingDraws <= 0) {
            alert('您在此活動的抽獎次數已用完！');
            return;
        }
        hasLogged.current = false; // Reset log flag
        setSelectedLine(lineIndex);
        startGame(lineIndex);
    };

    const startGame = (startLine) => {
        if (!activeCampaign || !activeCampaign.prizes) return;

        // Filter valid prizes (where wonCount < quantity)
        // Also handle cases where wonCount might be undefined (treat as 0)
        let availablePrizes = activeCampaign.prizes.filter(p => {
            const won = p.wonCount || 0;
            return won < p.quantity;
        });

        // Fallback if NO prizes are available (shouldn't happen if config is good, but just in case)
        // We'll create a temporary "Out of Stock" dummy prize
        if (availablePrizes.length === 0) {
            availablePrizes = [{ id: 'oos-1', name: '銘謝惠顧', probability: 1, quantity: 9999 }];
        }

        const rand = Math.random();

        // Use availablePrizes for logic
        // We need to re-normalize probabilities OR just run through them?
        // Logic: The original probabilities sum to 1. If we remove some, the sum is < 1.
        // If rand > sum(available), we win nothing? Or re-roll?
        // Better approach: Re-normalize available prizes so they sum to 1?
        // Or simpler: Just iterate. If rand falls in a gap (missing prize), we give the *last* available prize or a default?
        // Let's try re-calibrating "cumulative" logic.

        // If we strictly follow probabilities, if a 0.5 prob prize is gone, 50% of the time we might get "nothing"? 
        // Admin usually expects the probabilities to dynamically adjust or fall into a "consolation" bucket.
        // Let's assume if it hits a missing prize, it falls through to the next available or the last one (Consolation).

        // But `availablePrizes` ONLY has valid items.
        // We need to map `activeCampaign.prizes` original probability distribution?
        // If we only use `availablePrizes`, we might mess up the "intended" rarity.
        // Example: A (0.1), B (0.9). A is gone. B becomes 100%? Yes, that makes sense for "draw until finish".

        // Let's Sum the probabilities of AVAILABLE prizes
        const totalAvailableProb = availablePrizes.reduce((sum, p) => sum + p.probability, 0);

        // Generate a random number between 0 and totalAvailableProb
        // This effectively scales the remaining prizes to fill 100%
        const scaledRand = Math.random() * totalAvailableProb;

        let cumulative = 0;
        let won = null;
        for (const prize of availablePrizes) {
            cumulative += prize.probability;
            if (scaledRand < cumulative) {
                won = prize;
                break;
            }
        }

        // Fallback
        if (!won) won = availablePrizes[availablePrizes.length - 1];
        setWonPrize(won);

        let targetIndex = prizesAtBottom.findIndex(p => p.id === won.id);
        if (targetIndex === -1) {
            const newPrizes = [...prizesAtBottom];
            targetIndex = Math.floor(Math.random() * numLines);
            newPrizes[targetIndex] = won;
            setPrizesAtBottom(newPrizes);
        }

        let finalLadder = [];
        let finalTrace = null;
        let found = false;
        let attempts = 0;
        while (!found && attempts < 3000) {
            const ladder = generateLadder(numLines, 10);
            const trace = tracePath(ladder, startLine);
            if (trace.endLineIndex === targetIndex) {
                finalLadder = ladder;
                finalTrace = trace;
                found = true;
            }
            attempts++;
        }

        if (!found) {
            finalLadder = generateLadder(numLines, 10);
            finalTrace = tracePath(finalLadder, startLine);
            const landedIndex = finalTrace.endLineIndex;
            const newPrizes = [...prizesAtBottom];
            newPrizes[landedIndex] = won;
            setPrizesAtBottom(newPrizes);
        }

        setLadderData(finalLadder);
        setGameState('ANIMATING');
        animateAvatar(startLine, finalTrace.pathSteps, won);
    };

    const animateAvatar = (startLine, steps, winningPrize) => {
        let currentX = paddingX + startLine * lineSpacing;
        let currentY = 0;
        // Adjust Avatar Start Pos relative to Paw
        // If Kawaii, bell starts a bit higher
        const startYOffset = isKawaii ? -15 : 0;
        setAvatarPos({ x: currentX, y: startYOffset });

        let stepIndex = 0;
        const animateStep = () => {
            if (stepIndex >= steps.length) {
                setGameState('REVEALED');
                setTimeout(() => setShowResultPopup(true), 500);
                return;
            }

            const step = steps[stepIndex];
            let targetX = currentX;
            let targetY = currentY;

            if (step.type === 'vertical') {
                targetY = (step.toY / 100) * SVG_HEIGHT;
                targetX = paddingX + step.line * lineSpacing;
            } else if (step.type === 'horizontal') {
                targetY = (step.y / 100) * SVG_HEIGHT;
                targetX = paddingX + step.toLine * lineSpacing;
            }

            const pixelDist = step.type === 'vertical' ? Math.abs(targetY - currentY) : lineSpacing;
            // Slightly slower animation for Kawaii feel
            const duration = Math.max((pixelDist * 3.5), 200);

            setAvatarTransition(`${duration}ms linear`);
            setAvatarPos({ x: targetX, y: targetY });

            if (targetX > currentX) setAvatarFacing(1);
            if (targetX < currentX) setAvatarFacing(-1);

            currentX = targetX;
            currentY = targetY;

            setTimeout(() => {
                stepIndex++;
                animateStep();
            }, duration);
        };
        setTimeout(animateStep, 100);
    };

    const resetGame = () => {
        setGameState('CHOOSING');
        setLadderData([]);
        setSelectedLine(null);
        setWonPrize(null);
        setAvatarPos({ x: 0, y: 0 });
        setShowResultPopup(false);
        hasLogged.current = false;
    };

    if (!currentUser) return <div style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', height: '100vh', background: '#FFF8E7' }}>Loading...</div>;

    return (
        <Layout title="" hideHeader={true}>
            <div className="game-container" style={{
                background: currentTheme.pattern ? currentTheme.pattern : currentTheme.colors.background,
                backgroundColor: currentTheme.colors.background // Fallback
            }}>
                {/* --- HEADER --- */}
                <div className="game-header animate-pop">
                    <h1 className="game-title" style={{ color: currentTheme.colors.text }}>大掃除活動!</h1>
                    <div className="user-info-bubble" style={{ borderColor: currentTheme.colors.primary }}>
                        Hi, <b>{currentUser.id}</b> | 剩餘: <b>{remainingDraws}</b>
                    </div>
                </div>

                <div className="ladder-area">
                    {/* --- START POINTS --- */}
                    <div className="start-points">
                        {Array(numLines).fill(0).map((_, i) => (
                            <button
                                key={i}
                                className={`start-node ${selectedLine === i ? 'selected' : ''}`}
                                style={{
                                    left: paddingX + i * lineSpacing - 25,
                                    backgroundColor: currentTheme.colors.primary,
                                    color: currentTheme.colors.buttonText,
                                    borderColor: currentTheme.colors.secondary
                                }}
                                onClick={() => handleSelectStart(i)}
                                disabled={gameState !== 'CHOOSING'}
                            >
                                {i + 1}
                            </button>
                        ))}
                    </div>

                    {/* --- SVG LADDER --- */}
                    <div className="svg-container" style={{
                        borderColor: currentTheme.colors.secondary
                    }}>
                        <svg width="100%" height="100%" viewBox={`0 0 ${SVG_WIDTH} ${SVG_HEIGHT}`} style={{ overflow: 'visible' }}>
                            {/* Vertical Lines */}
                            {Array(numLines).fill(0).map((_, i) => (
                                <line
                                    key={`v-${i}`}
                                    x1={paddingX + i * lineSpacing} y1={0}
                                    x2={paddingX + i * lineSpacing} y2={SVG_HEIGHT}
                                    stroke={currentTheme.ladderLine || currentTheme.colors.text}
                                    strokeWidth="4"
                                    strokeLinecap="round"
                                />
                            ))}

                            {/* Horizontal Bars */}
                            {ladderData.map((bar) => {
                                const x1 = paddingX + bar.leftLineIndex * lineSpacing;
                                const x2 = paddingX + (bar.leftLineIndex + 1) * lineSpacing;
                                const y = (bar.yPercent / 100) * SVG_HEIGHT;
                                return (
                                    <line
                                        key={bar.id}
                                        x1={x1} y1={y} x2={x2} y2={y}
                                        stroke={currentTheme.ladderLine || currentTheme.colors.text}
                                        strokeWidth="6"
                                        strokeLinecap="round"
                                    />
                                );
                            })}

                            {/* Avatar */}
                            {gameState !== 'CHOOSING' && (
                                <g transform={`translate(${avatarPos.x}, ${avatarPos.y})`} style={{ transition: `transform ${avatarTransition}` }}>
                                    <g transform={`translate(-20, -20)`}>
                                        {(currentTheme.decoration && (currentTheme.decoration.includes('/') || currentTheme.decoration.includes('data:'))) ? (
                                            <image
                                                href={currentTheme.decoration}
                                                x="0" y="0"
                                                width="40" height="40"
                                                preserveAspectRatio="xMidYMid slice"
                                            />
                                        ) : (
                                            <text fontSize="30" x="0" y="30">{currentTheme.decoration || '🐱'}</text>
                                        )}
                                    </g>
                                </g>
                            )}
                        </svg>
                    </div>

                    {/* --- END PRIZES --- */}
                    <div className="end-points">
                        {Array(numLines).fill(0).map((_, i) => (
                            <div
                                key={i}
                                className="end-node"
                                style={{
                                    left: paddingX + i * lineSpacing - (lineSpacing * 0.45),
                                    width: lineSpacing * 0.9,
                                }}
                            >
                                {prizesAtBottom[i] ? (
                                    <span
                                        className={`prize-label ${gameState === 'REVEALED' && wonPrize?.id === prizesAtBottom[i].id ? 'highlight' : ''}`}
                                        style={{
                                            borderColor: currentTheme.colors.primary,
                                            color: currentTheme.colors.text
                                        }}
                                    >
                                        {prizesAtBottom[i].name}
                                    </span>
                                ) : <span className="question-mark">?</span>}
                            </div>
                        ))}
                    </div>
                </div>

                {/* RESULT POPUP - PORTALED */}
                {showResultPopup && wonPrize && ReactDOM.createPortal(
                    <div className="popup-overlay">
                        <div className="popup-content animate-pop" style={{ border: `4px solid ${currentTheme.colors.primary}` }}>
                            <h2>🎉 恭喜獲得 🎉</h2>
                            <h3 className="prize-name" style={{ color: currentTheme.colors.primary }}>{wonPrize.name}</h3>
                            <Button onClick={remainingDraws > 0 ? resetGame : () => navigate('/')} variant="primary">
                                {remainingDraws > 0 ? `再抽一次 (${remainingDraws})` : '回首頁'}
                            </Button>
                        </div>
                    </div>,
                    document.body
                )}
            </div>

            <style>{`
                /* === GLOBAL GAME STYLES === */
                .game-container {
                    width: 100%; display: flex; flex-direction: column; align-items: center; padding-top: 20px;
                    min-height: 100vh;
                    transition: all 0.3s ease;
                }
                
                /* HEADER */
                .game-header { margin-bottom: 80px; text-align: center; } /* Increased margin to 80px */
                .game-title { 
                    font-size: 2.5rem; margin: 0 0 10px 0; 
                    /* Color handled inline */
                    font-family: "Rounded Mplus 1c", sans-serif;
                }
                .user-info-bubble {
                    background: white; border-width: 2px; border-style: solid; /* Color inline */
                    border-radius: 30px;
                    padding: 8px 24px; display: inline-block; font-size: 1.1rem;
                    box-shadow: 0 2px 8px rgba(0,0,0,0.1);
                    position: relative; z-index: 5; /* Ensure above lines if close */
                }

                .ladder-area {
                    width: ${SVG_WIDTH}px; height: ${SVG_HEIGHT}px; position: relative; margin-bottom: 120px;
                }
                .start-points, .end-points {
                    position: absolute; top: 0; left: 0; width: 100%; height: 100%; pointer-events: none;
                }

                /* START NODES */
                .start-node {
                    position: absolute; top: -60px;
                    width: 50px; height: 50px;
                    border-radius: 50%;
                    border-width: 4px; border-style: solid; /* Color inline */
                    /* bg color inline */
                    font-weight: bold; font-size: 1.2rem;
                    cursor: pointer; pointer-events: auto;
                    display: flex; justify-content: center; align-items: center;
                    box-shadow: 0 4px 6px rgba(0,0,0,0.1);
                    transition: transform 0.2s, background-color 0.2s;
                }
                .start-node:hover { transform: translateY(-3px); }
                .start-node.selected { transform: scale(1.2); filter: brightness(1.1); } /* Simple highlight */
                
                .svg-container {
                    width: 100%; height: 100%; 
                    background: rgba(255,255,255,0.7); border-radius: 20px; 
                    padding: 10px;
                    box-sizing: content-box; left: -10px; top: -10px;
                    border: 4px solid white; /* Override inline if needed, but inline uses secondary */
                    box-shadow: 0 8px 16px rgba(0,0,0,0.1);
                }

                /* END NODES (PRIZES) */
                .end-node {
                    position: absolute; bottom: -80px;
                    pointer-events: auto;
                    display: flex; justify-content: center;
                }
                .prize-label {
                    background: white; padding: 5px 10px; border-radius: 8px;
                    border-width: 2px; border-style: solid; /* Color inline */
                    font-size: 0.9rem; font-weight: bold;
                    text-align: center; width: 100%;
                    box-shadow: 0 2px 4px rgba(0,0,0,0.1);
                    transition: all 0.3s ease;
                }
                .prize-label.highlight {
                    transform: scale(1.25);
                    background-color: #FFF9C4; /* Light yellow highlight */
                    border-width: 4px; /* Thicker border */
                    z-index: 10;
                    box-shadow: 0 0 15px rgba(255, 235, 59, 0.6);
                }
                .question-mark {
                    font-size: 2rem; color: #CCC;
                }
                
                /* POPUP (FIXED CENTER) */
                .popup-overlay {
                    position: fixed; top: 0; left: 0; width: 100vw; height: 100vh;
                    background: rgba(0,0,0,0.6);
                    display: flex; align-items: center; justify-content: center;
                    z-index: 9999;
                    backdrop-filter: blur(2px);
                }
                .popup-content {
                    background: white; padding: 30px 50px; border-radius: 20px;
                    text-align: center; box-shadow: 0 10px 25px rgba(0,0,0,0.2);
                    animation: popIn 0.3s cubic-bezier(0.175, 0.885, 0.32, 1.275);
                    min-width: 300px;
                }
                .prize-name { font-size: 2rem; margin: 10px 0 20px; }

                @keyframes popIn {
                    0% { transform: scale(0.8); opacity: 0; }
                    100% { transform: scale(1); opacity: 1; }
                }

                @media (max-width: 600px) {
                    .game-title { font-size: 2rem; }
                    .ladder-area { transform: scale(0.8); transform-origin: top center; }
                }
            `}</style>
        </Layout>
    );
};

export default Game;
