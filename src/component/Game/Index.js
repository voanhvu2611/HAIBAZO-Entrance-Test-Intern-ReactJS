import React from "react";
import Controls from "../Layout/Controls";
import StatusBar from "../Layout/StatusBar";
import NumberCircle from "./NumberCircle";
import { useGameLogic } from "../../hooks/useGameLogic";

export default function Main() {
  const {
    gameState,
    startGame,
    handleNumberClick,
    shouldShowCleared,
    points,
    setPoints,
    time,
    isAutoPlay,
    restartGame,
    toggleAutoPlay,
    numberPositions,
    hiddenNumbers,
    nextNumber,
    clickedNumbers,
    wrongNumber,
    fadingNumbers,
  } = useGameLogic(5);

  return (
    <div className="game-container">
      <div className="game-wrapper">
        <h1
          className={`game-title ${
            shouldShowCleared ? "green" : gameState === "failed" ? "red" : ""
          }`}
        >
          {shouldShowCleared
            ? "ALL CLEARED"
            : gameState === "failed"
            ? "GAME OVER"
            : "LET'S PLAY"}
        </h1>

        <Controls
          points={points}
          setPoints={setPoints}
          time={time}
          gameState={gameState}
          shouldShowCleared={shouldShowCleared}
          isAutoPlay={isAutoPlay}
          startGame={startGame}
          restartGame={restartGame}
          toggleAutoPlay={toggleAutoPlay}
        />

        {/* Game Area */}
        <div className={`game-area ${gameState === "ready" ? "ready" : ""}`}>
          {gameState !== "ready" && (
            <>
              {numberPositions
                .filter((pos) => !hiddenNumbers.includes(pos.number))
                .reverse()
                .map((pos) => (
                  <NumberCircle
                    key={pos.number}
                    pos={pos}
                    nextNumber={nextNumber}
                    clickedNumbers={clickedNumbers}
                    wrongNumber={wrongNumber}
                    fadingNumbers={fadingNumbers}
                    handleNumberClick={handleNumberClick}
                  />
                ))}
            </>
          )}
        </div>

        <StatusBar gameState={gameState} nextNumber={nextNumber} />
      </div>
    </div>
  );
}
