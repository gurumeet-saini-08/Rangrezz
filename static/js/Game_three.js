let currentPhase = 1;

let score = 0;
let stars = 0;

let phaseCorrect = 0;
let phaseQuestion = 0;

const gameArea = document.getElementById("gameArea");
const message = document.getElementById("message");

const scoreDisplay = document.getElementById("score");
const starsDisplay = document.getElementById("stars");
const subPhaseTitle = document.getElementById("subPhaseTitle");
const timerDisplay = document.querySelector(".timer");

let timeLeft = 90;
let timer;
let selectedPart = null;

const plantParts = [
    { id: "root", name: "Root", image: "/static/images/root.png", explanation: "Holds the plant in the soil." },
    { id: "stem", name: "Stem", image: "/static/images/stem.png", explanation: "Carries water to different parts of the plant." },
    { id: "leaf", name: "Leaf", image: "/static/images/leaf.png", explanation: "Makes food for the plant." },
    { id: "flower", name: "Flower", image: "/static/images/flower.png", explanation: "Helps the plant make seeds." },
    { id: "fruit", name: "Fruit", image: "/static/images/fruit.png", explanation: "Protects the seeds of the plant." },
    { id:"seed", name:"Seed", image:"/static/images/seed.png", explanation:"Grows into a new plant." }
];

const plantTypes = [
    { id: "tree", name: "Tree", image: "/static/images/tree.png", explanation: "A tall plant with a strong woody stem." },
    { id: "shrub", name: "Shrub", image: "/static/images/shrub.png", explanation: "A small bushy plant with many branches." },
    { id: "herb", name: "Herb", image: "/static/images/herb.png", explanation: "A small plant with a soft green stem." },
    { id: "climber", name: "Climber", image: "/static/images/climber.png", explanation: "A plant that needs support to grow upward." },
    { id: "creeper", name: "Creeper", image: "/static/images/creeper.png", explanation: "A plant that grows along the ground." }
];

function backgroundsound() {
    const bgMusic = document.getElementById("BGMusic");
    bgMusic.volume = 0.5;
    bgMusic.play().catch(() => {
        document.addEventListener("click", () => bgMusic.play(), { once: true });
    });
}

window.onload = startGame;

function startGame() {
    backgroundsound();
    startPhase1();
}

function startPhase1() {
    clearInterval(timer);
    currentPhase = 1;
    phaseCorrect = 0;
    phaseQuestion = 0;
    timeLeft = 90;
    selectedPart = null;
    subPhaseTitle.innerText = "Match each plant part with what it does!";
    updateTimer();
    showPhase1Question();
    startTimer();
}

function showPhase1Question() {
    showMatchingGame(plantParts);
}

function startPhase2() {
    clearInterval(timer);
    currentPhase = 2;
    phaseCorrect = 0;
    phaseQuestion = 0;
    timeLeft = 90;
    selectedPart = null;
    subPhaseTitle.innerText = "Match each type of plant with its description!";
    message.innerText = "";
    updateTimer();
    setTimeout(() => {
        showPhase2Question();
        startTimer();
    }, 3000);
}

function showPhase2Question() {
    showMatchingGame(plantTypes);
}

function showMatchingGame(items) {
    const shuffledParts = [...items].sort(() => Math.random() - 0.5);

    gameArea.innerHTML = `
        <div class="matchGame">
            <div id="partRow" class="partRow">
                ${items.map(part => `
                    <div class="plantCard partCard" data-id=${part.id}>
                        <img src=${part.image} alt="${part.name}">
                        <h3>${part.name}</h3>
                    </div>
                    `).join("")}
            </div>

            <div id="explanationRow" class="explanationRow">
                ${shuffledParts.map(part => `
                    <div class="plantCard explanationCard" data-id=${part.id}>
                        <p>${part.explanation}</p>
                    </div>
                    `).join("")}
            </div>

            <svg id="connectionLines" class="connectionLines"></svg>

        </div>
    `;
    setUpMatching();
}

function setUpMatching() {
    const partCards = document.querySelectorAll(".partCard");
    const explanationCards = document.querySelectorAll(".explanationCard");

    partCards.forEach(card => {
        card.addEventListener("click", () => {
            if (card.classList.contains("matched")) {
                return;
            }
            partCards.forEach(c => c.classList.remove("selected"));

            card.classList.add("selected");
            selectedPart = card;
        });
    });

    explanationCards.forEach(card => {
        card.addEventListener("click", () => {
            if (!selectedPart || card.classList.contains("matched")) {
                return;
            }
            if (selectedPart.dataset.id == card.dataset.id) {
                card.classList.add("matched");
                selectedPart.classList.add("matched");

                drawLine(selectedPart, card);

                phaseCorrect++;
                score += 10;
                scoreDisplay.innerText = score;
                message.innerText = "🎉 Correct! +10 points";

                selectedPart = null;

                const currentItems = currentPhase === 1 ? plantParts : plantTypes;
                if (phaseCorrect == currentItems.length) {
                    clearInterval(timer);
                    calculateStars();
                    setTimeout(() => {
                        if (currentPhase === 1) {
                            startPhase2();
                        } else {
                            finishGame();
                        }
                    }, 1000);
                }
            } else {
                card.classList.add("wrong");
                message.innerText = "❌ Not Correct";

                setTimeout(() => {
                    card.classList.remove("wrong");
                }, 1000);
            }
        });
    });
}

function drawLine(card1, card2) {
    const svg = document.getElementById("connectionLines");
    const game = document.querySelector(".matchGame");

    const rect1 = card1.getBoundingClientRect();
    const rect2 = card2.getBoundingClientRect();
    const gameRect = game.getBoundingClientRect();

    const x1 = rect1.right - gameRect.left;
    const y1 = rect1.top + rect1.height / 2 - gameRect.top;

    const x2 = rect2.left - gameRect.left;
    const y2 = rect2.top + rect2.height / 2 - gameRect.top;

    const line = document.createElementNS(
        "http://www.w3.org/2000/svg",
        "line"
    );

    line.setAttribute("x1", x1);
    line.setAttribute("y1", y1);
    line.setAttribute("x2", x2);
    line.setAttribute("y2", y2);

    line.classList.add("matchLine");

    svg.appendChild(line);
}

function startTimer() {
    clearInterval(timer);
    timer = setInterval(() => {
        timeLeft--;
        updateTimer();
        if (timeLeft <= 0) {
            clearInterval(timer);

            if(phaseCorrect>=3){
                calculateStars();
                if(currentPhase===1){
                    startPhase2();
                }else{
                    finishGame();
                }
            }else{
                gameOver();
            }
            
        }
    }, 1000);
}

function updateTimer() {
    const minutes = Math.floor(timeLeft / 60);
    const seconds = timeLeft % 60;
    timerDisplay.innerText = `${String(minutes).padStart(2, "0")}:${String(
        seconds
    ).padStart(2, "0")}`;
}

function calculateStars() {
    const timeUsed = 90 - timeLeft;
    if (currentPhase === 1) {
        stars++;

        if (timeUsed <= 60) {
            stars++;
        }
    } else if (currentPhase === 2) {
        if (timeUsed <= 60) {
            stars++;
        }
    }
    starsDisplay.innerText = stars;
}

function gameOver() {
    clearInterval(timer);
    gameArea.innerHTML = `
    <div class="result">
        <h1>⏰ Time's Up!</h1>
        <p>You couldn't complete the phase in time.</p>
        <button onclick="location.reload()">Try Again</button>
    </div>
`;
    message.innerText = "";
}

function finishGame() {
    clearInterval(timer);
    gameArea.innerHTML = `
        <div class="result column gap0">
            <h1>🎉 Game Completed!</h1>
            <h2 class="display_normal gap1"><img src="/static/images/star.png" alt="Question Graphic" class="game-img">Stars: ${stars}</h2>
            <h2 class="display_normal gap1"><img src="/static/images/scores.png" alt="Question Graphic" class="game-img">Score: ${score}/110</h2>
            <p class="size2">You completed the Game</p>
            <button onclick="window.location.href = 'dashboard.html';" class="button font2">Back</button>
        </div>
    `;
    message.innerText = "";
    saveGameResult();
}

function saveGameResult() {
    const gameResult = {
        gameName: "Plants Around Us",
        score: score,
        stars: stars,
        completed: true
    };
    localStorage.setItem(
        "PlantsAroundUsGame",
        JSON.stringify(gameResult)
    );
}