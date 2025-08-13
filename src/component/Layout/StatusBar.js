export default function StatusBar({ gameState, nextNumber }) {
  return (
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
  );
} 