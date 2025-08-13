export default function NumberCircle({
  pos,
  nextNumber,
  clickedNumbers,
  wrongNumber,
  fadingNumbers,
  handleNumberClick,
}) {
  const fading = fadingNumbers.find((f) => f.number === pos.number);
  const isClicked = clickedNumbers.includes(pos.number);
  const isWrong = wrongNumber === pos.number;
  const isPause = fading && fading.frozen;
  const shouldFade = !!fading;

  //opacity cho các số bị ẩn
  let opacity = 1;
  if (shouldFade) {
    const elapsed = 3 - fading.timeLeft;
    
    const normalDelay = 0.1;
    const pausedDelay = 1.0;
    const fadeDuration = 2.0;

    const delay = isPause ? pausedDelay : normalDelay;

    if (elapsed >= delay) {
      const fadeProgress = Math.min(1, (elapsed - delay) / fadeDuration);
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
        <span className="timer-text">{fading.timeLeft.toFixed(1)}s</span>
      )}
    </div>
  );
}
