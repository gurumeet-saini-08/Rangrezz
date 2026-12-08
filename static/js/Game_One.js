let currentPhase = 1;

let score = 0;
let stars = 0;

let phaseCorrect = 0;
let phaseQuestion = 0;

const gameArea = document.getElementById("gameArea");
const message = document.getElementById("message");

const scoreDisplay = document.getElementById("score");
const starsDisplay = document.getElementById("stars");
const phaseTitle = document.getElementById("phaseTitle");

const CorrectSound = new Audio('/audios/Victory.wav');
const IncorrectSound = new Audio('/audios/lose.mp3');

function playcorrectsound() {
    CorrectSound.play();
}

function playincorrectsound() {
    IncorrectSound.play();
}

function backgroundsound() {
    const bgMusic = document.getElementById("BGMusic");
    bgMusic.volume = 0.5;
    bgMusic.play().catch(() => {
        document.addEventListener("click", () => bgMusic.play(), { once: true });
    });
}

function stopMusic() {
    bgMusic.pause();
}

const phase1Questions = [
    {
        question: "A tree is a ______ thing.",
        image: "/images/tree.png",
        options: ["Natural", "Man-made"],
        answer: "Natural"
    },
    {
        question: "A chair is a ______ thing.",
        image: "/images/chair.png",
        options: ["Natural", "Man-made"],
        answer: "Man-made"
    },
    {
        question: "A mountain is a ______ thing.",
        image: "/images/mountain.png",
        options: ["Natural", "Man-made"],
        answer: "Natural"
    },
    {
        question: "A car is a ______ thing.",
        image: "/images/car.png",
        options: ["Natural", "Man-made"],
        answer: "Man-made"
    },
    {
        question: "The Sun is a ______ thing.",
        image: "/images/sun.png",
        options: ["Natural", "Man-made"],
        answer: "Natural"
    }
];

const phase3Questions = [
    {
        question: "Is a Desktop Computer kept at one place?",
        image: "/images/monitor.png",
        options: ["Yes", "No"],
        answer: "Yes"
    },
    {
        question: "Can we take laptop with us?",
        image: "/images/laptop.png",
        options: ["Yes", "No"],
        answer: "Yes"
    }
];

const phase4Questions = [
    {
        question: "Can a computer calculate numbers?",
        image: "/images/calculate.png",
        options: ["Yes", "No"],
        answer: "Yes"
    },
    {
        question: "Can a computer feel happy?",
        image: "/images/happy.png",
        options: ["Yes", "No"],
        answer: "No"
    },
    {
        question: "Can a computer store pictures?",
        image: "/images/pictures.png",
        options: ["Yes", "No"],
        answer: "Yes"
    },
    {
        question: "Can a computer eat food?",
        image: "/images/food.png",
        options: ["Yes", "No"],
        answer: "No"
    }
];

window.onload = startGame;

function startGame() {
    backgroundsound();
    startPhase1();
}

function startPhase1() {
    currentPhase = 1;
    phaseCorrect = 0;
    phaseQuestion = 0;
    phaseTitle.innerText = "Natural or Man-made";
    shuffleArray(phase1Questions);
    showPhase1Question();
}

function showPhase1Question() {
    if (phaseQuestion >= 3) {
        finishPhase1();
        return;
    }

    const questionData = phase1Questions[phaseQuestion];

    gameArea.innerHTML = `
        <div class="question-box column gap1">
            <h2>Question ${phaseQuestion + 1} of 3</h2>
            <p class="size2">${questionData.question}</p>
        </div>

        <img src="${questionData.image}" alt="Question Graphic" class="question-img">

        <div class="options row gap1">
            <button onclick="checkPhase1Answer('Natural')" class="button font2">
                Natural
            </button>

            <button onclick="checkPhase1Answer('Man-made')" class="button font2">
                Man-made
            </button>
        </div>
    `;
}

function checkPhase1Answer(selectedAnswer) {
    const questionData = phase1Questions[phaseQuestion];

    if (selectedAnswer === questionData.answer) {
        phaseCorrect++;
        score += 10;
        scoreDisplay.innerText = score;
        playcorrectsound();
        message.innerText = "🎉 Correct! +10 points";
    } else {
        playincorrectsound();
        message.innerText = "❌ Not quite! Try to remember the concept.";
    }

    phaseQuestion++;

    setTimeout(() => {
        message.innerText = "";
        showPhase1Question();
    }, 1200);
}

function finishPhase1() {
    if (phaseCorrect >= 2) {
        stars = 1;
        starsDisplay.innerText = stars;
        message.innerText = "⭐ Level 1 completed! You earned 1 star.";

        setTimeout(startPhase2, 1200);
    } else {
        message.innerText =
            "You need at least 2 correct answers to continue.";

        setTimeout(() => {
            phaseCorrect = 0;
            phaseQuestion = 0;
            showPhase1Question();
        }, 1200);
    }
}

function startPhase2() {
    currentPhase = 2;
    phaseCorrect = 0;
    phaseQuestion = 0;
    phaseTitle.innerText = "Machine Detectives";
    showPhase2();
}

function showPhase2() {
    const objects = [
        {
            name: "Computer",
            image: "/images/monitor.png",
            isMachine: true
        },
        {
            name: "Chair",
            image: "/images/chair.png",
            isMachine: false
        },
        {
            name: "Washing Machine",
            image: "/images/washing_machine.png",
            isMachine: true
        }
    ];

    gameArea.innerHTML = `
        <div class="question-box">
            <p class="size2">Drag each object into the correct basket.</p>
        </div>

        <div class="objects row">
            ${objects.map((object, index) => `
                <div
                    class="object"
                    draggable="true"
                    id="object${index}"
                    data-machine="${object.isMachine}"
                >
                    <img src="${object.image}" alt="Question Graphic" class="question-img">
                </div>
            `).join("")}
        </div>

        <div class="baskets row gap1 size2">
            <div class="basket button font2" id="machineBasket" data-machine="true">Machines</div>
            <div class="basket button font2" id="notMachineBasket" data-machine="false">Not Machines</div>
        </div>
    `;

    setupDragAndDrop();
}

function setupDragAndDrop() {
    const objects = document.querySelectorAll(".object");
    const baskets = document.querySelectorAll(".basket");

    objects.forEach(object => {
        object.addEventListener("dragstart", function (event) {
            event.dataTransfer.setData(
                "objectId",
                object.id
            );
        });
    });

    baskets.forEach(basket => {
        basket.addEventListener("dragover", function (event) {
            event.preventDefault();
        });

        basket.addEventListener("drop", function (event) {
            event.preventDefault();

            const objectId = event.dataTransfer.getData("objectId");

            const object = document.getElementById(objectId);

            const correctAnswer = object.dataset.machine === basket.dataset.machine;

            if (correctAnswer) {
                phaseCorrect++;
                score += 10;
                scoreDisplay.innerText = score;
                object.remove();
                playcorrectsound();
                message.innerText = "🎉 Correct! +10 points";

                if (document.querySelectorAll(".object").length === 0) {
                    setTimeout(finishPhase2, 1200);
                }
            } else {
                playincorrectsound();
                message.innerText = "❌ Try another basket.";
            }
        });
    });
}

function finishPhase2() {
    if (phaseCorrect >= 2) {
        stars = 2;
        starsDisplay.innerText = stars;

        message.innerText =
            "⭐ Level 2 completed! You earned another star.";

        setTimeout(startPhase3, 1200);
    } else {
        message.innerText =
            "You need at least 2 correct answers.";

        setTimeout(startPhase2, 1200);
    }
}

function startPhase3() {
    currentPhase = 3;
    phaseCorrect = 0;
    phaseQuestion = 0;

    phaseTitle.innerText =
        "Computer Types";

    showPhase3Question();
}

function showPhase3Question() {
    if (phaseQuestion >= 2) {
        finishPhase3();
        return;
    }

    const questionData = phase3Questions[phaseQuestion];

    gameArea.innerHTML = `
        <div class="question-box column gap1">
            <h2>Question ${phaseQuestion + 1} of 2</h2>
            <p class="size2">${questionData.question}</p>
            <img src="${questionData.image}" alt="Question Graphic" class="question-img">
        </div>

        <div class="options row gap1">
            <button onclick="checkPhase3Answer('Yes')" class="button font2">Yes</button>

            <button onclick="checkPhase3Answer('No')" class="button font2">No</button>
        </div>
    `;
}

function checkPhase3Answer(selectedAnswer) {
    const questionData =
        phase3Questions[phaseQuestion];

    if (selectedAnswer === questionData.answer) {
        phaseCorrect++;
        score += 10;
        scoreDisplay.innerText = score;
        playcorrectsound();
        message.innerText = "🎉 Correct! +10 points";
    } else {
        playincorrectsound();
        message.innerText = "❌ Incorrect!";
    }

    phaseQuestion++;

    setTimeout(() => {
        message.innerText = "";
        showPhase3Question();
    }, 1200);
}

function finishPhase3() {
    if (phaseCorrect >= 1) {
        message.innerText =
            "🎉 Level 3 Completed!";
    } else {
        message.innerText =
            "You need at least 1 correct answer.";
    }

    setTimeout(startPhase4, 1200);
}

function startPhase4() {
    currentPhase = 4;
    phaseCorrect = 0;
    phaseQuestion = 0;

    phaseTitle.innerText = "What Can a Computer Do?";

    showPhase4Question();
}

function showPhase4Question() {
    if (phaseQuestion >= 4) {
        finishGame();
        return;
    }

    const questionData =
        phase4Questions[phaseQuestion];

    gameArea.innerHTML = `
        <div class="question-box column gap1">
            <h2>Question ${phaseQuestion + 1} of 4</h2>
            <p class="size2">${questionData.question}</p>
            <img src="${questionData.image}" alt="Question Graphic" class="question-img">
        </div>

        <div class="options row gap1">
            <button class="button font2" onclick="checkPhase4Answer('Yes')">Yes</button>
            <button class="button font2" onclick="checkPhase4Answer('No')">No</button>
        </div>
    `;
}

function checkPhase4Answer(selectedAnswer) {
    const questionData = phase4Questions[phaseQuestion];

    if (selectedAnswer === questionData.answer) {
        phaseCorrect++;
        score += 10;
        scoreDisplay.innerText = score;
        playcorrectsound();
        message.innerText = "🎉 Correct! +10 points";
    } else {
        playincorrectsound();
        message.innerText = "❌ Incorrect!";
    }

    phaseQuestion++;

    setTimeout(() => {
        message.innerText = "";
        showPhase4Question();
    }, 1200);
}

function finishGame() {
    const phase4Passed =
        phaseCorrect >= 2;

    if (phase4Passed) {
        stars = 3;
        starsDisplay.innerText = stars;
    }

    gameArea.innerHTML = `
        <div class="result column gap0">
            <h1>🎉 Game Completed!</h1>
            <h2 class="display_normal gap1"><img src="/images/star.png" alt="Question Graphic" class="game-img">Stars: ${stars}</h2>
            <h2 class="display_normal gap1"><img src="/images/scores.png" alt="Question Graphic" class="game-img">Score: ${score}/120</h2>
            <p class="size2">You completed all 12 questions!</p>
            <button onclick="window.location.href = '/dashboard';" class="button font2">Back</button>
        </div>
    `;
    playcorrectsound();
    message.innerText = "";

    saveGameResult();
}

async function saveGameResult() {
    const gameResult = {
        gameName: "Introduction to Computers",
        score: Number(score),
        stars: Number(stars),
        completed: true
    };
    localStorage.setItem(
        "introductionComputerResult",
        JSON.stringify({
            ...gameResult,
            totalQuestions: 12
        })
    );

    try {
        const response = await fetch("/api/game-results", {
            method: "POST",
            headers: {
                "Content-Type": "application/json"
            },
            credentials: "same-origin",
            body: JSON.stringify(gameResult)
        });

        const data = await response.json();

        if (!response.ok) {
            throw new Error(data.message || "Failed to save game result.");
        }

        console.log("Game result saved to MongoDB:", data);
    } catch (error) {
        console.error("Error saving game result to MongoDB:", error.message);
        message.innerText = "Game completed, but the result could not be saved to the database.";
    }
}

function shuffleArray(array) {
    for (
        let i = array.length - 1;
        i > 0;
        i--
    ) {
        const j =
            Math.floor(Math.random() * (i + 1));

        [array[i], array[j]] =
            [array[j], array[i]];
    }
}