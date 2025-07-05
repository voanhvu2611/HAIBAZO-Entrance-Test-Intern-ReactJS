import { useState, useEffect, useRef, useCallback } from "react";

export default function Main() {
  const [points, setPoints] = useState(5);
  const [time, setTime] = useState(0);
  const [isAutoPlay, setIsAutoPlay] = useState(false);
  const [gameState, setGameState] = useState("ready");
  const [nextNumber, setNextNumber] = useState(1);
  const [clickedNumbers, setClickedNumbers] = useState([]);
  const [hiddenNumbers, setHiddenNumbers] = useState([]);
  const [numberPositions, setNumberPositions] = useState([]);
  const [fadingNumbers, setFadingNumbers] = useState([]);
  const [wrongNumber, setWrongNumber] = useState(null);

  const timeoutsRef = useRef([]);
  const timerRef = useRef(null);
  const fadingIntervalRef = useRef(null);
  const autoPlayIntervalRef = useRef(null);

  // Cleanup function
  const cleanup = useCallback(() => {
    if (timerRef.current) {
      clearInterval(timerRef.current);
      timerRef.current = null;
    }
    if (fadingIntervalRef.current) {
      clearInterval(fadingIntervalRef.current);
      fadingIntervalRef.current = null;
    }
    if (autoPlayIntervalRef.current) {~
      clearInterval(autoPlayIntervalRef.current);
      autoPlayIntervalRef.current = null;
    }
    timeoutsRef.current.forEach(clearTimeout);
    timeoutsRef.current = [];
  }, []);

  // Optimized position generation
  const generateRandomPositions = useCallback((count) => {
    const positions = [];
    const circleSize = 48;
    const minDistance = Math.max(60, circleSize + 10);
    const gameAreaWidth = 896;
    const gameAreaHeight = 600;

    const marginX = (circleSize / 2 / gameAreaWidth) * 100;
    const marginY = (circleSize / 2 / gameAreaHeight) * 100;

    for (let i = 1; i <= count; i++) {
      let newPosition;
      let attempts = 0;
      const maxAttempts = Math.min(200, count * 20);

      do {
        newPosition = {
          number: i,
          x: Math.random() * (100 - 2 * marginX) + marginX,
          y: Math.random() * (100 - 2 * marginY) + marginY,
        };
        attempts++;
      } while (
        attempts < maxAttempts &&
        positions.some((pos) => {
          const distance = Math.sqrt(
            Math.pow(((newPosition.x - pos.x) * gameAreaWidth) / 100, 2) +
              Math.pow(((newPosition.y - pos.y) * gameAreaHeight) / 100, 2)
          );
          return distance < minDistance;
        })
      );

      positions.push(newPosition);
    }

    return positions;
  }, []);

  // Optimized number click handler
  const handleNumberClick = useCallback(
    (number) => {
      if (gameState !== "playing") return;

      if (number === nextNumber && !clickedNumbers.includes(number)) {
        setClickedNumbers((prev) => [...prev, number]);
        setFadingNumbers((prev) => [...prev, { number, timeLeft: 3 }]);

        const timeoutId = setTimeout(() => {
          setFadingNumbers((prev) =>
            prev.filter((item) => item.number !== number)
          );
          setHiddenNumbers((prev) => [...prev, number]);
          timeoutsRef.current = timeoutsRef.current.filter(
            (id) => id !== timeoutId
          );
        }, 2000);

        timeoutsRef.current.push(timeoutId);
        setNextNumber((prev) => prev + 1);

        if (nextNumber === points) {
          setGameState("completed");
        }
      } else {
        setWrongNumber(number);
        setFadingNumbers((prev) => [...prev, { number, timeLeft: 3 }]);
        setGameState("failed");
        cleanup();
      }
    },
    [gameState, nextNumber, clickedNumbers, points, cleanup]
  );

  // Start game function
  const startGame = useCallback(() => {
    cleanup();

    const randomPositions = generateRandomPositions(points);
    setNumberPositions(randomPositions);
    setGameState("playing");
    setClickedNumbers([]);
    setNextNumber(1);
    setTime(0);
    setHiddenNumbers([]);
    setFadingNumbers([]);
    setWrongNumber(null);

    timerRef.current = setInterval(() => {
      setTime((prevTime) => prevTime + 0.1);
    }, 100);
  }, [points, generateRandomPositions, cleanup]);

  // Restart game function
  const restartGame = useCallback(() => {
    cleanup();

    const randomPositions = generateRandomPositions(points);
    setNumberPositions(randomPositions);
    setHiddenNumbers([]);
    setFadingNumbers([]);
    setClickedNumbers([]);
    setNextNumber(1);
    setTime(0);
    setGameState("playing");
    setIsAutoPlay(false);
    setWrongNumber(null);

    timerRef.current = setInterval(() => {
      setTime((prevTime) => prevTime + 0.1);
    }, 100);
  }, [points, generateRandomPositions, cleanup]);

  // Toggle auto play
  const toggleAutoPlay = useCallback(() => {
    setIsAutoPlay((prev) => !prev);
  }, []);

  // Effect for game completion
  useEffect(() => {
    if (gameState === "completed" && fadingNumbers.length === 0) {
      cleanup();
    }
  }, [gameState, fadingNumbers.length, cleanup]);

  // Effect for fading animation
  useEffect(() => {
    if (gameState === "failed") return;

    if (fadingNumbers.length > 0) {
      fadingIntervalRef.current = setInterval(() => {
        setFadingNumbers((prev) =>
          prev.map((item) => ({
            ...item,
            timeLeft: Math.max(0, item.timeLeft - 0.1),
          }))
        );
      }, 100);
    }

    return () => {
      if (fadingIntervalRef.current) {
        clearInterval(fadingIntervalRef.current);
        fadingIntervalRef.current = null;
      }
    };
  }, [gameState, fadingNumbers.length]);

  // Effect for auto play
  useEffect(() => {
    if (isAutoPlay && gameState === "playing") {
      autoPlayIntervalRef.current = setInterval(() => {
        const currentNext = nextNumber;
        if (currentNext <= points && !clickedNumbers.includes(currentNext)) {
          handleNumberClick(currentNext);
        }
      }, 800);
    }

    return () => {
      if (autoPlayIntervalRef.current) {
        clearInterval(autoPlayIntervalRef.current);
        autoPlayIntervalRef.current = null;
      }
    };
  }, [
    isAutoPlay,
    gameState,
    points,
    nextNumber,
    clickedNumbers,
    handleNumberClick,
  ]);

  // Cleanup on unmount
  useEffect(() => {
    return cleanup;
  }, [cleanup]);

  // Computed values
  const shouldShowCleared =
    gameState === "completed" && fadingNumbers.length === 0;
  return (
    <div className="game-container">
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

      {/* Controls */}
      <div className="controls">
        <div className="control-group">
          <label className="control-label">Points:</label>
          <input
            type="number"
            value={points}
            onChange={(e) => {
              const value = parseInt(e.target.value) || 1;
              setPoints(Math.max(1, value));
            }}
            className="points-input"
          />
        </div>

        <div className="control-group">
          <label className="control-label">Time:</label>
          <span className="time-display">{time.toFixed(1)}s</span>
        </div>

        <div className="button-group">
          {gameState === "ready" ? (
            <button onClick={startGame} className="btn btn-play">
              Play
            </button>
          ) : (
            <>
              <button onClick={restartGame} className="btn btn-restart">
                Restart
              </button>
              {(gameState === "playing" || gameState === "completed") &&
                !shouldShowCleared && (
                  <button
                    onClick={toggleAutoPlay}
                    className={`btn btn-autoplay ${isAutoPlay ? "active" : ""}`}
                  >
                    Auto Play: {isAutoPlay ? "ON" : "OFF"}
                  </button>
                )}
            </>
          )}
        </div>
      </div>

      {/* Game Area */}
      <div className={`game-area ${gameState === "ready" ? "ready" : ""}`}>
        {gameState !== "ready" && (
          <>
            {numberPositions
              .filter((pos) => !hiddenNumbers.includes(pos.number))
              .reverse()
              .map((pos) => {
                const fading = fadingNumbers.find(
                  (f) => f.number === pos.number
                );
                const isClicked = clickedNumbers.includes(pos.number);
                const isWrong = wrongNumber === pos.number;
                const isPause = fading && fading.frozen;
                const shouldFade = !!fading;
                //opacity
                let opacity = 1;
                if (shouldFade && !isPause) {
                  const elapsed = 3 - fading.timeLeft;
                  if (elapsed >= 0.1) {
                    const fadeProgress = (elapsed - 0.3) / 2;

                    const easedProgress = 1 - Math.pow(1 - fadeProgress, 3);
                    opacity = Math.max(0, 1 - easedProgress);
                  }
                } else if (isPause) {
                  const elapsed = 3 - fading.timeLeft;
                  if (elapsed >= 1) {
                    const fadeProgress = (elapsed - 1) / 2;
                    const easedProgress = 1 - Math.pow(1 - fadeProgress, 3);
                    opacity = Math.max(0, 1 - easedProgress);
                  }
                }

                return (
                  <div
                    key={pos.number}
                    className={`number-circle ${
                      shouldFade
                        ? `fade-out ${isPause ? "paused" : ""}`
                        : isClicked || isWrong
                        ? "clicked"
                        : pos.number === nextNumber
                        ? "next"
                        : "default"
                    }`}
                    style={{
                      left: `${pos.x}%`,
                      top: `${pos.y}%`,
                      transform: "translate(-50%, -50%)",
                      opacity: shouldFade ? opacity : 1,
                    }}
                    onClick={() => handleNumberClick(pos.number)}
                  >
                    {pos.number}
                    {shouldFade && (
                      <span className="timer-text">
                        {fading.timeLeft.toFixed(1)}s
                      </span>
                    )}
                  </div>
                );
              })}
          </>
        )}
      </div>

      {/* Status */}
      <div className="status-bar">
        {gameState !== "completed" && (
          <div className="status-info">
            {gameState === "playing" ? (
              <span>
                Next Point: <span className="next-number">{nextNumber}</span>
              </span>
            ) : (
              <></>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
