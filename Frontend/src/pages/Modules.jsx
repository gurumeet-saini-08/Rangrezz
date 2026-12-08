import { useNavigate, useSearchParams } from "react-router-dom";
import { usePageCss } from "../hooks/usePageCss";
import { useSessionKeepAlive } from "../hooks/useSessionKeepAlive";

const MODULES_DATA = {
  introduction: {
    title: "Introduction to Computer",
    tagline: "Discover what computers are and what they can do!",
    introduction:
      "Computers are amazing machines that help us learn, create, play and do many useful things. Let's discover what computers are, what machines are and what computers can and cannot do.",
    subtopics: [
      {
        title: "Man-Made Things",
        image: "/images/points.png",
        content:
          "Things made by people are called man-made things. Houses, cars, books and computers are some examples.",
      },
      {
        title: "Machines",
        image: "/images/points.png",
        content:
          "A machine is something made by people to make work easier, faster or better. Bicycles, washing machines and computers are examples.",
      },
      {
        title: "What is a Computer?",
        image: "/images/points.png",
        content:
          "A computer is an electronic machine that takes information, works with it and gives us useful results.",
      },
      {
        title: "What Can Computers Do?",
        image: "/images/points.png",
        content:
          "Computers can help us draw pictures, play games, watch videos, learn lessons, solve problems and store information.",
      },
      {
        title: "What Can't Computers Do?",
        image: "/images/points.png",
        content:
          "Computers cannot think or feel like humans. They follow the instructions given to them.",
      },
    ],
    funFact:
      "A computer can do many tasks very quickly, but it still needs people to give it instructions!",
    game: "/Game_One",
  },

  "computer-parts": {
    title: "Basic Parts of Computer",
    tagline: "Meet the important parts that help a computer work!",
    introduction:
      "A computer is made up of different parts. Each part has a special job that helps us use the computer.",
    subtopics: [
      {
        title: "Monitor",
        image: "/images/monitor.png",
        content:
          "A monitor shows us pictures, videos, text and other information from the computer.",
      },
      {
        title: "Keyboard",
        image: "/images/keyboard.png",
        content:
          "A keyboard has keys that we use to type letters, numbers and commands.",
      },
      {
        title: "Mouse",
        image: "/images/mouse.png",
        content:
          "A mouse helps us point, select, click and move things on the computer screen.",
      },
      {
        title: "Speakers",
        image: "/images/speakers.png",
        content:
          "Speakers allow us to hear sounds, music, videos and other audio from the computer.",
      },
      {
        title: "Printer",
        image: "/images/printer.png",
        content:
          "A printer takes information from a computer and prints it on paper.",
      },
      {
        title: "CPU",
        image: "/images/cpu.png",
        content:
          "The CPU helps the computer process information and perform instructions.",
      },
    ],
    funFact:
      "A computer works like a team because each part has its own important job!",
    game: "/Game_two",
  },
};

function Modules() {
  usePageCss("/css/modules.css", "Rangrezz Module");
  useSessionKeepAlive();
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();

  const topic = searchParams.get("topic");
  const moduleData = MODULES_DATA[topic];

  return (
    <>
      <div className="pageBackground"></div>
      <header className="moduleNav display">
        <img src="/images/goldbars.png" alt="image" />
        <h2 className="font1 size2">Rangrezz</h2>
      </header>

      <main className="moduleContainer">
        <section className="moduleHero">
          <div>
            <h1 id="topicTitle">
              {moduleData ? moduleData.title : "Topic Not Found"}
            </h1>
            <p id="topicTagline">
              {moduleData
                ? moduleData.tagline
                : "Please select a valid learning topic."}
            </p>
          </div>
          <img src="/images/sun.png" className="heroIcon" alt="Sun" />
        </section>

        <section className="learningCard">
          <div className="sectionTitle">
            <span>
              <img src="/images/notebook.png" alt="image" className="image" />
            </span>
            <h2>Let's Learn!</h2>
          </div>
          <div id="introduction">
            {moduleData
              ? moduleData.introduction
              : "We couldn't find this topic."}
          </div>
        </section>

        <section className="contentSection">
          <div className="sectionTitle">
            <span>
              <img src="/images/idea.png" alt="image" className="image" />
            </span>
            <h2>Explore the Topic</h2>
          </div>
          <div id="subtopics" className="subtopicGrid">
            {moduleData &&
              moduleData.subtopics.map((item, index) => (
                <article className="subtopic" key={index}>
                  <div className="row gap0">
                    <img src={item.image} className="game-img" alt={item.title} />
                    <h3>{item.title}</h3>
                  </div>
                  <p>{item.content}</p>
                </article>
              ))}
          </div>
        </section>

        <section className="funFact">
          <span>
            <img src="/images/easy.png" alt="image" className="image" />
          </span>
          <div>
            <h2>Did You Know?</h2>
            <p id="funFactText">{moduleData ? moduleData.funFact : ""}</p>
          </div>
        </section>

        <section className="completeCard display_sb row">
          <div className="display row gap1">
            <span>
              <img src="/images/prize.png" alt="image" className="image" />
            </span>
            <div>
              <h2>Ready for the Challenge?</h2>
              <p>Complete your learning and test what you know!</p>
            </div>
          </div>
          <button
            type="button"
            id="gameButton"
            onClick={() => {
              if (moduleData) {
                navigate(moduleData.game);
              }
            }}
          >
            Play Game
          </button>
        </section>
      </main>

      <footer className="moduleFooter"></footer>
    </>
  );
}

export default Modules;
