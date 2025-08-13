import { useState, useEffect, useRef, useCallback } from "react";
import soundManager from "../component/Audio/soundGame";

// cấu hình game
const GAME_CONFIG = {
  CIRCLE_SIZE: 48,
  MIN_DISTANCE_OFFSET: 10,
  GAME_AREA: { WIDTH: 896, HEIGHT: 600 },
  TIMER_INTERVAL: 100,
  AUTO_PLAY_INTERVAL: 800,
  FADE_DURATION: 2000,
  FADE_TIMEOUT: 2000,
};

// hook game logic
export const useGameLogic = (initialPoints = 5) => {
  const [points, setPoints] = useState(initialPoints);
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

  // function cleanup
  const cleanup = useCallback(() => {
    if (timerRef.current) {
      clearInterval(timerRef.current);
      timerRef.current = null;
    }
    if (fadingIntervalRef.current) {
      clearInterval(fadingIntervalRef.current);
      fadingIntervalRef.current = null;
    }
    if (autoPlayIntervalRef.current) {
      clearInterval(autoPlayIntervalRef.current);
      autoPlayIntervalRef.current = null;
    }
    timeoutsRef.current.forEach(clearTimeout);
    timeoutsRef.current = [];
  }, []);

  // function tạo vị trí ngẫu nhiên
  const generateRandomPositions = useCallback((count) => {
    const positions = [];
    const { CIRCLE_SIZE, MIN_DISTANCE_OFFSET, GAME_AREA } = GAME_CONFIG;
    const minDistance = Math.max(60, CIRCLE_SIZE + MIN_DISTANCE_OFFSET);

    const marginX = (CIRCLE_SIZE / 2 / GAME_AREA.WIDTH) * 100;
    const marginY = (CIRCLE_SIZE / 2 / GAME_AREA.HEIGHT) * 100;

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
            Math.pow(((newPosition.x - pos.x) * GAME_AREA.WIDTH) / 100, 2) +
              Math.pow(((newPosition.y - pos.y) * GAME_AREA.HEIGHT) / 100, 2)
          );
          return distance < minDistance;
        })
      );

      positions.push(newPosition);
    }

    return positions;
  }, []);

  // function click points
  const handleNumberClick = useCallback(
    async (number) => {
      if (gameState !== "playing") return;

      if (number === nextNumber && !clickedNumbers.includes(number)) {
        soundManager.play("click");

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
        }, GAME_CONFIG.FADE_TIMEOUT);

        timeoutsRef.current.push(timeoutId);
        setNextNumber((prev) => prev + 1);

        if (nextNumber === points) {
          setGameState("completed");
        }
      } else {
        soundManager.play("gameOver");

        setWrongNumber(number);
        setFadingNumbers((prev) => [...prev, { number, timeLeft: 3 }]);
        setGameState("failed");
        cleanup();
      }
    },
    [gameState, nextNumber, clickedNumbers, points, cleanup]
  );

  // function start game
  const startGame = useCallback(async () => {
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
    }, GAME_CONFIG.TIMER_INTERVAL);
  }, [points, generateRandomPositions, cleanup]);

  // function restart game
  const restartGame = useCallback(async () => {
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
    }, GAME_CONFIG.TIMER_INTERVAL);
  }, [points, generateRandomPositions, cleanup]);

  // Toggle auto play
  const toggleAutoPlay = useCallback(() => {
    setIsAutoPlay((prev) => !prev);
  }, []);

  // effect khi game hoàn thành
  useEffect(() => {
    if (gameState === "completed" && fadingNumbers.length === 0) {
      soundManager.play("completed");
      cleanup();
    }
  }, [gameState, fadingNumbers.length, cleanup]);

  // effect khi point đang opacity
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
      }, GAME_CONFIG.TIMER_INTERVAL);
    }

    return () => {
      if (fadingIntervalRef.current) {
        clearInterval(fadingIntervalRef.current);
        fadingIntervalRef.current = null;
      }
    };
  }, [gameState, fadingNumbers.length]);

  // effect khi auto play
  useEffect(() => {
    if (isAutoPlay && gameState === "playing") {
      autoPlayIntervalRef.current = setInterval(() => {
        const currentNext = nextNumber;
        if (currentNext <= points && !clickedNumbers.includes(currentNext)) {
          handleNumberClick(currentNext);
        }
      }, GAME_CONFIG.AUTO_PLAY_INTERVAL);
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

  // function cleanup khi unmount
  useEffect(() => {
    return cleanup;
  }, [cleanup]);

  const shouldShowCleared =
    gameState === "completed" && fadingNumbers.length === 0;

  return {
    // Game state
    gameState,
    shouldShowCleared,
    points,
    setPoints,
    time,
    isAutoPlay,
    nextNumber,
    clickedNumbers,
    hiddenNumbers,
    numberPositions,
    fadingNumbers,
    wrongNumber,

    // Actions
    startGame,
    restartGame,
    toggleAutoPlay,
    handleNumberClick,
  };
};
