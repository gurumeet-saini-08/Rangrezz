const modules={
    "introduction":{
        title:"Introduction to Computer",
        tagline:"Discover what computers are and what they can do!",
        introduction:"Computers are amazing machines that help us learn, create, play and do many useful things. Let's discover what computers are, what machines are and what computers can and cannot do.",
        subtopics:[
            {
                title:"Man-Made Things",
                image:"/static/images/points.png",
                content:"Things made by people are called man-made things. Houses, cars, books and computers are some examples."
            },
            {
                title:"Machines",
                image:"/static/images/points.png",
                content:"A machine is something made by people to make work easier, faster or better. Bicycles, washing machines and computers are examples."
            },
            {
                title:"What is a Computer?",
                image:"/static/images/points.png",
                content:"A computer is an electronic machine that takes information, works with it and gives us useful results."
            },
            {
                title:"What Can Computers Do?",
                image:"/static/images/points.png",
                content:"Computers can help us draw pictures, play games, watch videos, learn lessons, solve problems and store information."
            },
            {
                title:"What Can't Computers Do?",
                image:"/static/images/points.png",
                content:"Computers cannot think or feel like humans. They follow the instructions given to them."
            }
        ],
        funFact:"A computer can do many tasks very quickly, but it still needs people to give it instructions!",
        game:"Game_One.html"
    },

    "computer-parts":{
        title:"Basic Parts of Computer",
        tagline:"Meet the important parts that help a computer work!",
        introduction:"A computer is made up of different parts. Each part has a special job that helps us use the computer.",
        subtopics:[
            {
                title:"Monitor",
                image:"/static/images/monitor.png",
                content:"A monitor shows us pictures, videos, text and other information from the computer."
            },
            {
                title:"Keyboard",
                image:"/static/images/keyboard.png",
                content:"A keyboard has keys that we use to type letters, numbers and commands."
            },
            {
                title:"Mouse",
                image:"/static/images/mouse.png",
                content:"A mouse helps us point, select, click and move things on the computer screen."
            },
            {
                title:"Speakers",
                image:"/static/images/speakers.png",
                content:"Speakers allow us to hear sounds, music, videos and other audio from the computer."
            },
            {
                title:"Printer",
                image:"/static/images/printer.png",
                content:"A printer takes information from a computer and prints it on paper."
            },
            {
                title:"CPU",
                image:"/static/images/cpu.png",
                content:"The CPU helps the computer process information and perform instructions."
            }
        ],
        funFact:"A computer works like a team because each part has its own important job!",
        game:"Game_two.html"
    }
};

const params=new URLSearchParams(window.location.search);
const topic=params.get("topic");
const module=modules[topic];

if(module){
    document.getElementById("topicTitle").textContent=module.title;
    document.getElementById("topicTagline").textContent=module.tagline;
    document.getElementById("introduction").textContent=module.introduction;
    document.getElementById("funFactText").textContent=module.funFact;

    document.getElementById("subtopics").innerHTML=module.subtopics.map(item=>`
        <article class="subtopic">
            <div class="row gap0">
                <img src="${item.image}" class="game-img">
                <h3>${item.title}</h3>
            </div>
            <p>${item.content}</p>
        </article>
    `).join("");

    document.getElementById("gameButton").addEventListener("click",()=>{
        window.location.href=module.game;
    });
}else{
    document.getElementById("topicTitle").textContent="Topic Not Found";
    document.getElementById("topicTagline").textContent="Please select a valid learning topic.";
    document.getElementById("introduction").textContent="We couldn't find this topic.";
    document.getElementById("subtopics").innerHTML="";
    document.getElementById("funFactText").textContent="";
}