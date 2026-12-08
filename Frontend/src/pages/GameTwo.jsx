import { useState, useEffect, useRef, useCallback } from "react";
import { useNavigate } from "react-router-dom";
import { usePageCss } from "../hooks/usePageCss";
import { useSessionKeepAlive } from "../hooks/useSessionKeepAlive";

const COMPUTER_OBJECTS = [
  { name: "monitor", label: "Monitor", image: "/images/monitor.png" },
  { name: "cpu", label: "CPU", image: "/images/cpu.png" },
  { name: "keyboard", label: "Keyboard", image: "/images/keyboard.png" },
  { name: "mouse", label: "Mouse", image: "/images/mouse.png" },
  { name: "speakers", label: "Speakers", image: "/images/speakers.png" },
  { name: "printer", label: "Printer", image: "/images/printer.png" },
];

function GameTwo() {
  usePageCss("/css/Game_two.css", "Computer");
  useSessionKeepAlive();
  const navigate = useNavigate();

  const [score, setScore] = useState(0);
  const [stars, setStars] = useState(0);
  const [timeLeft, setTimeLeft] = useState(90);
  const [completedParts, setCompletedParts] = useState([]);
  const [finished, setFinished] = useState(false);
  const [message, setMessage] = useState("");

  const bgMusicRef = useRef(null);
  const correctSoundRef = useRef(null);
  const incorrectSoundRef = useRef(null);
  const finishSoundRef = useRef(null);
  const timerRef = useRef(null);
  const finishTimeoutRef = useRef(null);

  const scoreRef = useRef(0);
  const starsRef = useRef(0);
  const finishedRef = useRef(false);

  const saveGameResult = useCallback(async (finalScore, finalStars) => {
    const gameResult = {
      gameName: "Basic Parts Of Computers",
      score: Number(finalScore),
      stars: Number(finalStars),
      completed: true,
    };

    localStorage.setItem("GameResult", JSON.stringify(gameResult));

    try {
      const response = await fetch("/api/game-results", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        credentials: "include",
        body: JSON.stringify(gameResult),
      });

      const data = await response.json();
      if (!response.ok) {
        throw new Error(data.message || "Failed to save game result.");
      }
      console.log("Game result saved to MongoDB:", data);
    } catch (error) {
      console.error("Error saving game result:", error.message);
      setMessage(
        "Game completed, but the result could not be saved to the database."
      );
    }
  }, []);

  const playSound = useCallback((audioRef) => {
    const audio = audioRef.current;
    if (!audio) return;
    audio.pause();
    audio.currentTime = 0;
    audio.volume = 1;
    audio.play().catch((err) => {
      console.warn("Unable to play sound effect:", err);
    });
  }, []);

  const endGame = useCallback(
    (finalScore, finalStars) => {
      if (finishedRef.current) return;
      finishedRef.current = true;
      clearInterval(timerRef.current);
      setFinished(true);
      setMessage("");
      playSound(finishSoundRef);
      saveGameResult(finalScore, finalStars);
    },
    [playSound, saveGameResult]
  );

  useEffect(() => {
    let cancelled = false;
    const bgMusic = bgMusicRef.current;
    let clickHandler = null;
    if (bgMusic) {
      bgMusic.volume = 0.4;
      bgMusic.play().catch(() => {
        if (cancelled) return;
        clickHandler = () => {
          if (!cancelled) {
            bgMusic.play().catch(() => {});
          }
        };
        document.addEventListener("click", clickHandler, { once: true });
      });
    }

    timerRef.current = setInterval(() => {
      setTimeLeft((prev) => {
        if (prev <= 1) {
          clearInterval(timerRef.current);
          endGame(scoreRef.current, starsRef.current);
          return 0;
        }
        return prev - 1;
      });
    }, 1000);

    return () => {
      cancelled = true;
      clearInterval(timerRef.current);
      clearTimeout(finishTimeoutRef.current);
      if (bgMusic) {
        bgMusic.pause();
      }
      if (clickHandler) {
        document.removeEventListener("click", clickHandler);
      }
    };
  }, [endGame]);

  const handleDrop = (event, targetPart) => {
    event.preventDefault();
    if (finishedRef.current) return;

    const draggedPart = event.dataTransfer.getData("part");
    if (!draggedPart) return;

    if (draggedPart === targetPart && !completedParts.includes(targetPart)) {
      const nextCompleted = [...completedParts, targetPart];
      const nextScore = score + 10;
      scoreRef.current = nextScore;

      setCompletedParts(nextCompleted);
      setScore(nextScore);
      playSound(correctSoundRef);
      setMessage("🎉 Correct! +10 points");

      if (nextCompleted.length === COMPUTER_OBJECTS.length) {
        clearInterval(timerRef.current);
        const timeUsed = 90 - timeLeft;
        const earnedStars = timeUsed <= 45 ? 3 : timeUsed <= 60 ? 2 : 1;
        starsRef.current = earnedStars;
        setStars(earnedStars);

        finishTimeoutRef.current = setTimeout(() => {
          endGame(nextScore, earnedStars);
        }, 1200);
      }
    } else {
      playSound(incorrectSoundRef);
      setMessage("❌ Try another basket.");
    }
  };

  const minutes = Math.floor(timeLeft / 60);
  const seconds = timeLeft % 60;
  const formattedTimer = `${String(minutes).padStart(2, "0")}:${String(
    seconds
  ).padStart(2, "0")}`;

  const remainingObjects = COMPUTER_OBJECTS.filter(
    (obj) => !completedParts.includes(obj.name)
  );

  return (
    <>
      <audio ref={bgMusicRef} id="BGMusic" loop>
        <source src="/audios/Backgroundmusic_two.mp3" type="audio/mpeg" />
        Your browser does not support the audio element.
      </audio>
      <audio
        ref={correctSoundRef}
        src="/audios/Victory_two.wav"
        preload="auto"
      />
      <audio ref={incorrectSoundRef} src="/audios/lose.mp3" preload="auto" />
      <audio ref={finishSoundRef} src="/audios/finish.mp3" preload="auto" />
      <div className="mainContainer column gap1">
        <div className="phaseHeader display_sb row">
          <h1 id="phaseTitle" className="display gap1 font1">
            <img
              src="/images/idea.png"
              alt="Question Graphic"
              className="game-img"
            />
            Basic Parts of Computer
          </h1>
          <div className="gameStatus font1 size1 display row gap1">
            <span className="display">
              <img
                src="/images/timer.png"
                alt="Question Graphic"
                className="game-img"
              />
              <b className="timer">{formattedTimer}</b>
            </span>
            <span className="display">
              <img
                src="/images/star.png"
                alt="Question Graphic"
                className="game-img"
              />
              Stars: <b id="stars">{stars}</b>
            </span>
            <span className="display">
              <img
                src="/images/scores.png"
                alt="Question Graphic"
                className="game-img"
              />
              Score: <b id="score">{score}</b>
            </span>
          </div>
        </div>

        <div id="gameArea" className="font2 column">
          {!finished ? (
            <>
              <div className="computerSection">
                {COMPUTER_OBJECTS.map((obj) => {
                  const isDone = completedParts.includes(obj.name);
                  return (
                    <img
                      key={obj.name}
                      src={obj.image}
                      className={`computerPart ${obj.name}`}
                      data-part={obj.name}
                      data-completed={isDone ? "true" : undefined}
                      alt={obj.label}
                      style={
                        isDone
                          ? { opacity: 1, border: "3px solid green" }
                          : undefined
                      }
                      onDragOver={(e) => e.preventDefault()}
                      onDrop={(e) => handleDrop(e, obj.name)}
                    />
                  );
                })}
              </div>

              <div className="parts">
                {remainingObjects.map((obj) => (
                  <div
                    key={obj.name}
                    className="dragPart"
                    draggable
                    data-part={obj.name}
                    onDragStart={(e) => {
                      e.dataTransfer.setData("part", obj.name);
                    }}
                  >
                    <img src={obj.image} alt={obj.name} />
                  </div>
                ))}
              </div>
            </>
          ) : (
            <div className="result column gap0">
              <h1>🎉 Game Completed!</h1>
              <h2 className="display_normal gap1">
                <img
                  src="/images/star.png"
                  alt="Question Graphic"
                  className="game-img"
                />
                Stars: {stars}
              </h2>
              <h2 className="display_normal gap1">
                <img
                  src="/images/scores.png"
                  alt="Question Graphic"
                  className="game-img"
                />
                Score: {score}/60
              </h2>
              <p className="size2">You completed the Game</p>
              <button
                type="button"
                onClick={() => navigate("/dashboard")}
                className="button font2"
              >
                Back
              </button>
            </div>
          )}
        </div>

        <p id="message" className="font2 size1 marginTop">
          {message}
        </p>
      </div>
    </>
  );
}

export default GameTwo;
