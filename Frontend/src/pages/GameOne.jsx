import { useState, useEffect, useRef } from "react";
import { useNavigate } from "react-router-dom";
import { usePageCss } from "../hooks/usePageCss";
import { useSessionKeepAlive } from "../hooks/useSessionKeepAlive";

const PHASE1_QUESTIONS = [
  {
    question: "A tree is a ______ thing.",
    image: "/images/tree.png",
    options: ["Natural", "Man-made"],
    answer: "Natural",
  },
  {
    question: "A chair is a ______ thing.",
    image: "/images/chair.png",
    options: ["Natural", "Man-made"],
    answer: "Man-made",
  },
  {
    question: "A mountain is a ______ thing.",
    image: "/images/mountain.png",
    options: ["Natural", "Man-made"],
    answer: "Natural",
  },
  {
    question: "A car is a ______ thing.",
    image: "/images/car.png",
    options: ["Natural", "Man-made"],
    answer: "Man-made",
  },
  {
    question: "The Sun is a ______ thing.",
    image: "/images/sun.png",
    options: ["Natural", "Man-made"],
    answer: "Natural",
  },
];

const PHASE2_OBJECTS = [
  {
    id: "object0",
    name: "Computer",
    image: "/images/monitor.png",
    isMachine: true,
  },
  {
    id: "object1",
    name: "Chair",
    image: "/images/chair.png",
    isMachine: false,
  },
  {
    id: "object2",
    name: "Washing Machine",
    image: "/images/washing_machine.png",
    isMachine: true,
  },
];

const PHASE3_QUESTIONS = [
  {
    question: "Is a Desktop Computer kept at one place?",
    image: "/images/monitor.png",
    options: ["Yes", "No"],
    answer: "Yes",
  },
  {
    question: "Can we take laptop with us?",
    image: "/images/laptop.png",
    options: ["Yes", "No"],
    answer: "Yes",
  },
];

const PHASE4_QUESTIONS = [
  {
    question: "Can a computer calculate numbers?",
    image: "/images/calculate.png",
    options: ["Yes", "No"],
    answer: "Yes",
  },
  {
    question: "Can a computer feel happy?",
    image: "/images/happy.png",
    options: ["Yes", "No"],
    answer: "No",
  },
  {
    question: "Can a computer store pictures?",
    image: "/images/pictures.png",
    options: ["Yes", "No"],
    answer: "Yes",
  },
  {
    question: "Can a computer eat food?",
    image: "/images/food.png",
    options: ["Yes", "No"],
    answer: "No",
  },
];

function shuffleArray(items) {
  const copy = [...items];
  for (let i = copy.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
}

function GameOne() {
  usePageCss("/css/Game_One.css", "Computer");
  useSessionKeepAlive();
  const navigate = useNavigate();

  const [currentPhase, setCurrentPhase] = useState(1);
  const [score, setScore] = useState(0);
  const [stars, setStars] = useState(0);
  const [phaseCorrect, setPhaseCorrect] = useState(0);
  const [phaseQuestion, setPhaseQuestion] = useState(0);
  const [phase1List, setPhase1List] = useState(() =>
    shuffleArray(PHASE1_QUESTIONS)
  );
  const [phase2Remaining, setPhase2Remaining] = useState(PHASE2_OBJECTS);
  const [message, setMessage] = useState("");
  const [locked, setLocked] = useState(false);

  const bgMusicRef = useRef(null);
  const correctSoundRef = useRef(null);
  const incorrectSoundRef = useRef(null);
  const timeoutRef = useRef(null);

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

    return () => {
      cancelled = true;
      clearTimeout(timeoutRef.current);
      if (bgMusic) {
        bgMusic.pause();
      }
      if (clickHandler) {
        document.removeEventListener("click", clickHandler);
      }
    };
  }, []);

  const playSound = (audioRef) => {
    const audio = audioRef.current;
    if (!audio) return;
    audio.pause();
    audio.currentTime = 0;
    audio.volume = 1;
    audio.play().catch((err) => {
      console.warn("Unable to play sound effect:", err);
    });
  };

  const playCorrect = () => {
    playSound(correctSoundRef);
  };

  const playIncorrect = () => {
    playSound(incorrectSoundRef);
  };

  const saveGameResult = async (finalScore, finalStars) => {
    const gameResult = {
      gameName: "Introduction to Computers",
      score: Number(finalScore),
      stars: Number(finalStars),
      completed: true,
    };

    localStorage.setItem(
      "introductionComputerResult",
      JSON.stringify({
        ...gameResult,
        totalQuestions: 12,
      })
    );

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
      console.error("Error saving game result to MongoDB:", error.message);
      setMessage(
        "Game completed, but the result could not be saved to the database."
      );
    }
  };

  const handlePhase1Answer = (selectedAnswer) => {
    if (locked) return;
    setLocked(true);

    const questionData = phase1List[phaseQuestion];
    const isRight = selectedAnswer === questionData.answer;
    const nextCorrect = isRight ? phaseCorrect + 1 : phaseCorrect;

    if (isRight) {
      setPhaseCorrect(nextCorrect);
      setScore((prev) => prev + 10);
      playCorrect();
      setMessage("🎉 Correct! +10 points");
    } else {
      playIncorrect();
      setMessage("❌ Not quite! Try to remember the concept.");
    }

    const nextIndex = phaseQuestion + 1;

    timeoutRef.current = setTimeout(() => {
      setMessage("");
      if (nextIndex >= 3) {
        if (nextCorrect >= 2) {
          setStars(1);
          setMessage("⭐ Level 1 completed! You earned 1 star.");
          timeoutRef.current = setTimeout(() => {
            setMessage("");
            setCurrentPhase(2);
            setPhaseCorrect(0);
            setPhaseQuestion(0);
            setPhase2Remaining(PHASE2_OBJECTS);
            setLocked(false);
          }, 1200);
        } else {
          setMessage("You need at least 2 correct answers to continue.");
          timeoutRef.current = setTimeout(() => {
            setMessage("");
            setPhaseCorrect(0);
            setPhaseQuestion(0);
            setPhase1List(shuffleArray(PHASE1_QUESTIONS));
            setLocked(false);
          }, 1200);
        }
      } else {
        setPhaseQuestion(nextIndex);
        setLocked(false);
      }
    }, 1200);
  };

  const handlePhase2Drop = (event, basketMachine) => {
    event.preventDefault();
    if (locked) return;

    const objectId = event.dataTransfer.getData("objectId");
    const draggedObj = phase2Remaining.find((obj) => obj.id === objectId);
    if (!draggedObj) return;

    if (draggedObj.isMachine === basketMachine) {
      const nextCorrect = phaseCorrect + 1;
      const nextRemaining = phase2Remaining.filter((o) => o.id !== objectId);

      setPhaseCorrect(nextCorrect);
      setScore((prev) => prev + 10);
      setPhase2Remaining(nextRemaining);
      playCorrect();
      setMessage("🎉 Correct! +10 points");

      if (nextRemaining.length === 0) {
        setLocked(true);
        timeoutRef.current = setTimeout(() => {
          if (nextCorrect >= 2) {
            setStars(2);
            setMessage("⭐ Level 2 completed! You earned another star.");
            timeoutRef.current = setTimeout(() => {
              setMessage("");
              setCurrentPhase(3);
              setPhaseCorrect(0);
              setPhaseQuestion(0);
              setLocked(false);
            }, 1200);
          } else {
            setMessage("You need at least 2 correct answers.");
            timeoutRef.current = setTimeout(() => {
              setMessage("");
              setPhaseCorrect(0);
              setPhase2Remaining(PHASE2_OBJECTS);
              setLocked(false);
            }, 1200);
          }
        }, 1200);
      }
    } else {
      playIncorrect();
      setMessage("❌ Try another basket.");
    }
  };

  const handlePhase3Answer = (selectedAnswer) => {
    if (locked) return;
    setLocked(true);

    const questionData = PHASE3_QUESTIONS[phaseQuestion];
    const isRight = selectedAnswer === questionData.answer;
    const nextCorrect = isRight ? phaseCorrect + 1 : phaseCorrect;

    if (isRight) {
      setPhaseCorrect(nextCorrect);
      setScore((prev) => prev + 10);
      playCorrect();
      setMessage("🎉 Correct! +10 points");
    } else {
      playIncorrect();
      setMessage("❌ Incorrect!");
    }

    const nextIndex = phaseQuestion + 1;

    timeoutRef.current = setTimeout(() => {
      setMessage("");
      if (nextIndex >= 2) {
        if (nextCorrect >= 1) {
          setMessage("🎉 Level 3 Completed!");
        } else {
          setMessage("You need at least 1 correct answer.");
        }
        timeoutRef.current = setTimeout(() => {
          setMessage("");
          setCurrentPhase(4);
          setPhaseCorrect(0);
          setPhaseQuestion(0);
          setLocked(false);
        }, 1200);
      } else {
        setPhaseQuestion(nextIndex);
        setLocked(false);
      }
    }, 1200);
  };

  const handlePhase4Answer = (selectedAnswer) => {
    if (locked) return;
    setLocked(true);

    const questionData = PHASE4_QUESTIONS[phaseQuestion];
    const isRight = selectedAnswer === questionData.answer;
    const nextCorrect = isRight ? phaseCorrect + 1 : phaseCorrect;
    const nextScore = isRight ? score + 10 : score;

    if (isRight) {
      setPhaseCorrect(nextCorrect);
      setScore(nextScore);
      playCorrect();
      setMessage("🎉 Correct! +10 points");
    } else {
      playIncorrect();
      setMessage("❌ Incorrect!");
    }

    const nextIndex = phaseQuestion + 1;

    timeoutRef.current = setTimeout(() => {
      setMessage("");
      if (nextIndex >= 4) {
        const finalStars = nextCorrect >= 2 ? 3 : stars;
        setStars(finalStars);
        setCurrentPhase(5);
        playCorrect();
        saveGameResult(nextScore, finalStars);
      } else {
        setPhaseQuestion(nextIndex);
        setLocked(false);
      }
    }, 1200);
  };

  const getPhaseTitle = () => {
    if (currentPhase === 1) return "Natural or Man-made";
    if (currentPhase === 2) return "Machine Detectives";
    if (currentPhase === 3) return "Computer Types";
    return "What Can a Computer Do?";
  };

  return (
    <>
      <audio ref={bgMusicRef} id="BGMusic" loop>
        <source src="/audios/Backgroundmusic.mp3" type="audio/mpeg" />
        Your browser does not support the audio element.
      </audio>
      <audio ref={correctSoundRef} src="/audios/Victory.wav" preload="auto" />
      <audio ref={incorrectSoundRef} src="/audios/lose.mp3" preload="auto" />
      <div className="mainContainer">
        <div className="phaseHeader display_sb row">
          <h1 id="phaseTitle" className="display gap1 font1">
            {currentPhase === 1 && phaseQuestion === 0 && (
              <img
                src="/images/idea.png"
                alt="Question Graphic"
                className="game-img"
              />
            )}
            {getPhaseTitle()}
          </h1>
          <div className="gameStatus font1 size1 display row gap1">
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

        <div id="gameArea" className="font2 column gap1">
          {currentPhase === 1 && phaseQuestion < 3 && (
            <>
              <div className="question-box column gap1">
                <h2>Question {phaseQuestion + 1} of 3</h2>
                <p className="size2">{phase1List[phaseQuestion].question}</p>
              </div>

              <img
                src={phase1List[phaseQuestion].image}
                alt="Question Graphic"
                className="question-img"
              />

              <div className="options row gap1">
                <button
                  type="button"
                  onClick={() => handlePhase1Answer("Natural")}
                  className="button font2"
                >
                  Natural
                </button>
                <button
                  type="button"
                  onClick={() => handlePhase1Answer("Man-made")}
                  className="button font2"
                >
                  Man-made
                </button>
              </div>
            </>
          )}

          {currentPhase === 2 && (
            <>
              <div className="question-box">
                <p className="size2">
                  Drag each object into the correct basket.
                </p>
              </div>

              <div className="objects row">
                {phase2Remaining.map((obj) => (
                  <div
                    key={obj.id}
                    className="object"
                    draggable
                    id={obj.id}
                    data-machine={String(obj.isMachine)}
                    onDragStart={(e) => {
                      e.dataTransfer.setData("objectId", obj.id);
                    }}
                  >
                    <img
                      src={obj.image}
                      alt="Question Graphic"
                      className="question-img"
                    />
                  </div>
                ))}
              </div>

              <div className="baskets row gap1 size2">
                <div
                  className="basket button font2"
                  id="machineBasket"
                  data-machine="true"
                  onDragOver={(e) => e.preventDefault()}
                  onDrop={(e) => handlePhase2Drop(e, true)}
                >
                  Machines
                </div>
                <div
                  className="basket button font2"
                  id="notMachineBasket"
                  data-machine="false"
                  onDragOver={(e) => e.preventDefault()}
                  onDrop={(e) => handlePhase2Drop(e, false)}
                >
                  Not Machines
                </div>
              </div>
            </>
          )}

          {currentPhase === 3 && phaseQuestion < 2 && (
            <>
              <div className="question-box column gap1">
                <h2>Question {phaseQuestion + 1} of 2</h2>
                <p className="size2">
                  {PHASE3_QUESTIONS[phaseQuestion].question}
                </p>
                <img
                  src={PHASE3_QUESTIONS[phaseQuestion].image}
                  alt="Question Graphic"
                  className="question-img"
                />
              </div>

              <div className="options row gap1">
                <button
                  type="button"
                  onClick={() => handlePhase3Answer("Yes")}
                  className="button font2"
                >
                  Yes
                </button>
                <button
                  type="button"
                  onClick={() => handlePhase3Answer("No")}
                  className="button font2"
                >
                  No
                </button>
              </div>
            </>
          )}

          {currentPhase === 4 && phaseQuestion < 4 && (
            <>
              <div className="question-box column gap1">
                <h2>Question {phaseQuestion + 1} of 4</h2>
                <p className="size2">
                  {PHASE4_QUESTIONS[phaseQuestion].question}
                </p>
                <img
                  src={PHASE4_QUESTIONS[phaseQuestion].image}
                  alt="Question Graphic"
                  className="question-img"
                />
              </div>

              <div className="options row gap1">
                <button
                  type="button"
                  className="button font2"
                  onClick={() => handlePhase4Answer("Yes")}
                >
                  Yes
                </button>
                <button
                  type="button"
                  className="button font2"
                  onClick={() => handlePhase4Answer("No")}
                >
                  No
                </button>
              </div>
            </>
          )}

          {currentPhase === 5 && (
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
                Score: {score}/120
              </h2>
              <p className="size2">You completed all 12 questions!</p>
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

export default GameOne;
