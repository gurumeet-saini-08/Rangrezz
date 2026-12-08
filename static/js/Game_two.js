let score = 0;
let stars = 0;
let phaseCorrect=0;
let phaseQuestion=0;

let timeLeft=90;
let timer;

const gameArea = document.getElementById("gameArea");
const message = document.getElementById("message");
const scoreDisplay = document.getElementById("score");
const starsDisplay = document.getElementById("stars");

const CorrectSound = new Audio('/audios/Victory_two.wav');
const IncorrectSound = new Audio('/audios/lose.mp3');
const finishGameSound=new Audio('/audios/finish.mp3');

function playcorrectsound(){
    CorrectSound.play();
}

function playfinishsound(){
    finishGameSound.play();
}

function playincorrectsound(){
    IncorrectSound.play();
}

function backgroundsound() {
    const bgMusic = document.getElementById("BGMusic");
    bgMusic.volume = 0.5;
    bgMusic.play().catch(() => {
        document.addEventListener("click", () => bgMusic.play(), { once: true });
    });
}

window.onload = startGame;

function startGame(){
    phaseCorrect=0;
    phaseQuestion=0;
    timeLeft=90;
    backgroundsound();
    showGame();
    startTimer();
}
function showGame(){
    const objects=[
        {
            name:"monitor",
            image:"/images/monitor.png",
        },
        {
            name:"cpu",
            image:"/images/cpu.png",
        },
        {
            name:"keyboard",
            image:"/images/keyboard.png",
        },
        {
            name:"mouse",
            image:"/images/mouse.png",
        },
        {
            name:"speakers",
            image:"/images/speakers.png",
        },
        {
            name:"printer",
            image:"/images/printer.png",
        }
    ];

    gameArea.innerHTML=`
        <div class="computerSection">
            <img src="${objects[0].image}" class="computerPart monitor" data-part="${objects[0].name}" alt="Monitor">
            <img src="${objects[1].image}" class="computerPart cpu" data-part="${objects[1].name}" alt="CPU">
            <img src="${objects[2].image}" class="computerPart keyboard" data-part="${objects[2].name}" alt="Keyboard">
            <img src="${objects[3].image}" class="computerPart mouse" data-part="${objects[3].name}" alt="Mouse">
            <img src="${objects[4].image}" class="computerPart speakers" data-part="${objects[4].name}" alt="Speakers">
            <img src="${objects[5].image}" class="computerPart printer" data-part="${objects[5].name}" alt="Printer">
        </div>
        <div class="parts">
            ${objects.map(object=>`
                <div class="dragPart" draggable="true" data-part="${object.name}">
                    <img src="${object.image}" alt="${object.name}">
                </div>
            `).join("")}
        </div>
    `;
    setupDragAndDrop();
}
function setupDragAndDrop(){
    const parts=document.querySelectorAll(".dragPart");
    const zones=document.querySelectorAll(".computerPart");

    parts.forEach(part=>{
        part.addEventListener("dragstart",e=>{
            e.dataTransfer.setData("part",part.dataset.part);
        });
    });

    zones.forEach(zone=>{
        zone.addEventListener("dragover",e=>{
            e.preventDefault();
        });

        zone.addEventListener("drop",e=>{
            e.preventDefault();

            const draggedPart=e.dataTransfer.getData("part");
            const targetPart=zone.dataset.part;

            if(draggedPart===targetPart){
                const part=document.querySelector(`.dragPart[data-part="${draggedPart}"]`);
                zone.style.opacity="1";
                zone.style.border="3px solid green";
                zone.dataset.completed="true";
                phaseCorrect++;
                score += 10;
                scoreDisplay.innerText = score;
                part.remove();
                playcorrectsound();
                message.innerText ="🎉 Correct! +10 points";
                if (document.querySelectorAll(".dragPart").length === 0) {
                    clearInterval(timer);
                    calculateStars();
                    setTimeout(finishGame,1200);
                }
            } else {
                playincorrectsound();
                message.innerText ="❌ Try another basket.";
            }
        });
    });
}
function startTimer(){
    timer=setInterval(()=>{
        timeLeft--;

        const minutes=Math.floor(timeLeft/60);
        const seconds=timeLeft%60;

        document.querySelector(".timer").textContent=
            `${String(minutes).padStart(2,"0")}:${String(seconds).padStart(2,"0")}`;

        if(timeLeft<=0){
            clearInterval(timer);
            finishGame();
        }
    },1000);
}
function calculateStars(){
    const timeUsed=90-timeLeft;

    if(timeUsed<=45){
        stars=3;
    }else if(timeUsed<=60){
        stars=2;
    }else{
        stars=1;
    }
    starsDisplay.innerText=stars;
}
function finishGame() {
    gameArea.innerHTML = `
        <div class="result column gap0">
            <h1>🎉 Game Completed!</h1>
            <h2 class="display_normal gap1"><img src="/images/star.png" alt="Question Graphic" class="game-img">Stars: ${stars}</h2>
            <h2 class="display_normal gap1"><img src="/images/scores.png" alt="Question Graphic" class="game-img">Score: ${score}/60</h2>
            <p class="size2">You completed the Game</p>
            <button onclick="window.location.href = '/dashboard';" class="button font2">Back</button>
        </div>
    `;
    playfinishsound();
    message.innerText = "";
    saveGameResult();
}

async function saveGameResult() {
    const gameResult = {
        gameName: "Basic Parts Of Computers",
        score: Number(score),
        stars: Number(stars),
        completed: true
    };

    localStorage.setItem(
        "GameResult",
        JSON.stringify(gameResult)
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
        console.error("Error saving game result:", error.message);
        message.innerText = "Game completed, but the result could not be saved to the database.";
    }
}