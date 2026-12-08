import { useState, useEffect, useRef, useCallback } from "react";
import { useNavigate } from "react-router-dom";
import { usePageCss } from "../hooks/usePageCss";
import { useSessionKeepAlive } from "../hooks/useSessionKeepAlive";

const PLANT_PARTS = [
  {
    id: "root",
    name: "Root",
    image: "/images/root.png",
    explanation: "Holds the plant in the soil.",
  },
  {
    id: "stem",
    name: "Stem",
    image: "/images/stem.png",
    explanation: "Carries water to different parts of the plant.",
  },
  {
    id: "leaf",
    name: "Leaf",
    image: "/images/leaf.png",
    explanation: "Makes food for the plant.",
  },
  {
    id: "flower",
    name: "Flower",
    image: "/images/flower.png",
    explanation: "Helps the plant make seeds.",
  },
  {
    id: "fruit",
    name: "Fruit",
    image: "/images/fruit.png",
    explanation: "Protects the seeds of the plant.",
  },
  {
    id: "seed",
    name: "Seed",
    image: "/images/seed.png",
    explanation: "Grows into a new plant.",
  },
];

const PLANT_TYPES = [
  {
    id: "tree",
    name: "Tree",
    image: "/images/tree.png",
    explanation: "A tall plant with a strong woody stem.",
  },
  {
    id: "shrub",
    name: "Shrub",
    image: "/images/shrub.png",
    explanation: "A small bushy plant with many branches.",
  },
  {
    id: "herb",
    name: "Herb",
    image: "/images/herb.png",
    explanation: "A small plant with a soft green stem.",
  },
  {
    id: "climber",
    name: "Climber",
    image: "/images/climber.png",
    explanation: "A plant that needs support to grow upward.",
  },
  {
    id: "creeper",
    name: "Creeper",
    image: "/images/creeper.png",
    explanation: "A plant that grows along the ground.",
  },
];

function shuffleItems(items) {
  return [...items].sort(() => Math.random() - 0.5);
}

function GameThree() {
  usePageCss("/css/Game_three.css", "Environment");
  useSessionKeepAlive();
  const navigate = useNavigate();

  const [currentPhase, setCurrentPhase] = useState(1);
  const [status, setStatus] = useState("playing"); // "playing" | "waitingPhase2" | "gameover" | "finished"
  const [score, setScore] = useState(0);
  const [stars, setStars] = useState(0);
  const [timeLeft, setTimeLeft] = useState(90);
  const [shuffledExplanations, setShuffledExplanations] = useState(() =>
    shuffleItems(PLANT_PARTS)
  );
  const [selectedPartId, setSelectedPartId] = useState(null);
  const [matchedIds, setMatchedIds] = useState([]);
  const [wrongId, setWrongId] = useState(null);
  const [lines, setLines] = useState([]);
  const [message, setMessage] = useState("");

  const bgMusicRef = useRef(null);
  const timerRef = useRef(null);
  const phaseTimeoutRef = useRef(null);
  const wrongTimeoutRef = useRef(null);

  const matchGameRef = useRef(null);
  const partCardRefs = useRef({});
  const explanationCardRefs = useRef({});

  const scoreRef = useRef(0);
  const starsRef = useRef(0);
  const matchedCountRef = useRef(0);
  const currentPhaseRef = useRef(1);
  const timeLeftRef = useRef(90);

  const saveGameResult = useCallback(async (finalScore, finalStars) => {
    const gameResult = {
      gameName: "Plants Around Us",
      score: finalScore,
      stars: finalStars,
      completed: true,
    };

    localStorage.setItem("PlantsAroundUsGame", JSON.stringify(gameResult));

    try {
      await fetch("/api/game-results", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        credentials: "include",
        body: JSON.stringify(gameResult),
      });
    } catch (error) {
      // Optional backend save when logged in
    }
  }, []);

  const calculateEarnedStars = useCallback((phase, remainingTime) => {
    const timeUsed = 90 - remainingTime;
    let added = 0;
    if (phase === 1) {
      added += 1;
      if (timeUsed <= 60) {
        added += 1;
      }
    } else if (phase === 2) {
      if (timeUsed <= 60) {
        added += 1;
      }
    }
    const nextStars = starsRef.current + added;
    starsRef.current = nextStars;
    setStars(nextStars);
    return nextStars;
  }, []);

  const startCountdown = useCallback(() => {
    clearInterval(timerRef.current);
    timerRef.current = setInterval(() => {
      setTimeLeft((prev) => {
        const next = prev - 1;
        timeLeftRef.current = next;

        if (next <= 0) {
          clearInterval(timerRef.current);
          if (matchedCountRef.current >= 3) {
            const updatedStars = calculateEarnedStars(
              currentPhaseRef.current,
              0
            );
            if (currentPhaseRef.current === 1) {
              beginPhase2();
            } else {
              setStatus("finished");
              setMessage("");
              saveGameResult(scoreRef.current, updatedStars);
            }
          } else {
            setStatus("gameover");
            setMessage("");
          }
          return 0;
        }
        return next;
      });
    }, 1000);
  }, [calculateEarnedStars, saveGameResult]);

  const beginPhase2 = useCallback(() => {
    clearInterval(timerRef.current);
    currentPhaseRef.current = 2;
    setCurrentPhase(2);
    matchedCountRef.current = 0;
    setMatchedIds([]);
    setSelectedPartId(null);
    setLines([]);
    timeLeftRef.current = 90;
    setTimeLeft(90);
    setMessage("");
    setStatus("waitingPhase2");

    phaseTimeoutRef.current = setTimeout(() => {
      partCardRefs.current = {};
      explanationCardRefs.current = {};
      setShuffledExplanations(shuffleItems(PLANT_TYPES));
      setStatus("playing");
      startCountdown();
    }, 3000);
  }, [startCountdown]);

  const resetGame = useCallback(() => {
    clearInterval(timerRef.current);
    clearTimeout(phaseTimeoutRef.current);
    clearTimeout(wrongTimeoutRef.current);

    currentPhaseRef.current = 1;
    scoreRef.current = 0;
    starsRef.current = 0;
    matchedCountRef.current = 0;
    timeLeftRef.current = 90;
    partCardRefs.current = {};
    explanationCardRefs.current = {};

    setCurrentPhase(1);
    setScore(0);
    setStars(0);
    setTimeLeft(90);
    setMatchedIds([]);
    setSelectedPartId(null);
    setWrongId(null);
    setLines([]);
    setMessage("");
    setShuffledExplanations(shuffleItems(PLANT_PARTS));
    setStatus("playing");
    startCountdown();
  }, [startCountdown]);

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

    startCountdown();

    return () => {
      cancelled = true;
      clearInterval(timerRef.current);
      clearTimeout(phaseTimeoutRef.current);
      clearTimeout(wrongTimeoutRef.current);
      if (bgMusic) {
        bgMusic.pause();
      }
      if (clickHandler) {
        document.removeEventListener("click", clickHandler);
      }
    };
  }, [startCountdown]);

  const currentItems = currentPhase === 1 ? PLANT_PARTS : PLANT_TYPES;

  const drawConnectionLine = (id) => {
    const card1 = partCardRefs.current[id];
    const card2 = explanationCardRefs.current[id];
    const gameEl = matchGameRef.current;
    if (!card1 || !card2 || !gameEl) return;

    const rect1 = card1.getBoundingClientRect();
    const rect2 = card2.getBoundingClientRect();
    const gameRect = gameEl.getBoundingClientRect();

    const x1 = rect1.right - gameRect.left;
    const y1 = rect1.top + rect1.height / 2 - gameRect.top;
    const x2 = rect2.left - gameRect.left;
    const y2 = rect2.top + rect2.height / 2 - gameRect.top;

    setLines((prev) => [...prev, { id, x1, y1, x2, y2 }]);
  };

  const handleSelectPart = (id) => {
    if (matchedIds.includes(id) || status !== "playing") return;
    setSelectedPartId(id);
  };

  const handleSelectExplanation = (id) => {
    if (!selectedPartId || matchedIds.includes(id) || status !== "playing") {
      return;
    }

    if (selectedPartId === id) {
      const nextMatched = [...matchedIds, id];
      matchedCountRef.current = nextMatched.length;
      const nextScore = scoreRef.current + 10;
      scoreRef.current = nextScore;

      setMatchedIds(nextMatched);
      setScore(nextScore);
      setMessage("🎉 Correct! +10 points");
      setSelectedPartId(null);
      drawConnectionLine(id);

      if (nextMatched.length === currentItems.length) {
        clearInterval(timerRef.current);
        const updatedStars = calculateEarnedStars(
          currentPhase,
          timeLeftRef.current
        );

        phaseTimeoutRef.current = setTimeout(() => {
          if (currentPhase === 1) {
            beginPhase2();
          } else {
            setStatus("finished");
            setMessage("");
            saveGameResult(nextScore, updatedStars);
          }
        }, 1000);
      }
    } else {
      setWrongId(id);
      setMessage("❌ Not Correct");
      clearTimeout(wrongTimeoutRef.current);
      wrongTimeoutRef.current = setTimeout(() => {
        setWrongId(null);
      }, 1000);
    }
  };

  const minutes = Math.floor(timeLeft / 60);
  const seconds = timeLeft % 60;
  const formattedTimer = `${String(minutes).padStart(2, "0")}:${String(
    seconds
  ).padStart(2, "0")}`;

  const subPhaseTitle =
    currentPhase === 1
      ? "Match each plant part with what it does!"
      : "Match each type of plant with its description!";

  return (
    <>
      <audio ref={bgMusicRef} id="BGMusic" loop>
        <source src="/audios/Backgroundmusic_two.mp3" type="audio/mpeg" />
        Your browser does not support the audio element.
      </audio>
      <div className="mainContainer column gap1">
        <div className="headingSection display_sb row">
          <div className="phaseHeader display gap1">
            <img
              src="/images/idea.png"
              alt="Question Graphic"
              className="heading-img"
            />
            <div className="column">
              <h1 id="phaseTitle" className="font1">
                Plants Around Us
              </h1>
              <h3 id="subPhaseTitle" className="font2">
                {subPhaseTitle}
              </h3>
            </div>
          </div>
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
          {status === "playing" && (
            <div className="matchGame" ref={matchGameRef}>
              <div id="partRow" className="partRow">
                {currentItems.map((part) => {
                  const isMatched = matchedIds.includes(part.id);
                  const isSelected = selectedPartId === part.id;
                  return (
                    <div
                      key={part.id}
                      ref={(el) => {
                        partCardRefs.current[part.id] = el;
                      }}
                      className={`plantCard partCard${
                        isSelected ? " selected" : ""
                      }${isMatched ? " matched" : ""}`}
                      data-id={part.id}
                      onClick={() => handleSelectPart(part.id)}
                    >
                      <img src={part.image} alt={part.name} />
                      <h3>{part.name}</h3>
                    </div>
                  );
                })}
              </div>

              <div id="explanationRow" className="explanationRow">
                {shuffledExplanations.map((part) => {
                  const isMatched = matchedIds.includes(part.id);
                  const isWrong = wrongId === part.id;
                  return (
                    <div
                      key={part.id}
                      ref={(el) => {
                        explanationCardRefs.current[part.id] = el;
                      }}
                      className={`plantCard explanationCard${
                        isMatched ? " matched" : ""
                      }${isWrong ? " wrong" : ""}`}
                      data-id={part.id}
                      onClick={() => handleSelectExplanation(part.id)}
                    >
                      <p>{part.explanation}</p>
                    </div>
                  );
                })}
              </div>

              <svg id="connectionLines" className="connectionLines">
                {lines.map((line) => (
                  <line
                    key={line.id}
                    x1={line.x1}
                    y1={line.y1}
                    x2={line.x2}
                    y2={line.y2}
                    className="matchLine"
                  />
                ))}
              </svg>
            </div>
          )}

          {status === "gameover" && (
            <div className="result">
              <h1>⏰ Time's Up!</h1>
              <p>You couldn't complete the phase in time.</p>
              <button type="button" onClick={resetGame}>
                Try Again
              </button>
            </div>
          )}

          {status === "finished" && (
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
                Score: {score}/110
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

export default GameThree;
