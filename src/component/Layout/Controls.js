export default function Controls({
  points,
  setPoints,
  time,
  gameState,
  shouldShowCleared,
  isAutoPlay,
  startGame,
  restartGame,
  toggleAutoPlay
}) {
  return (
    <div className="controls">
      <div className="control-group">
        <label className="control-label">Points:</label>
        <input
          type="number"
          min={1}
          max={5000}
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
  );
} 