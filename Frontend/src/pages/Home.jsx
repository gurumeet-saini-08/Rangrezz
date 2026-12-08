import { useState } from "react";
import { Link } from "react-router-dom";
import { usePageCss } from "../hooks/usePageCss";

const SCHOOL_CARDS = [
  {
    img: "/images/points.png",
    title: "Designed for Better Learning",
    text: "Rangrezz turns traditional learning into an interactive experience. Students don't just read a concept — they explore it, play with it, answer questions and learn from their experience.",
  },
  {
    img: "/images/happy.png",
    title: "Learning Through Gamification",
    text: "Games encourage students to actively participate in learning. Completing activities, earning stars, collecting coins and achieving scores gives students a sense of progress.",
  },
  {
    img: "/images/points.png",
    title: "Perfect for Computer Lab Classes",
    text: "Rangrezz can be used during computer lab classes to give students an interactive learning experience through modules, educational games and quizzes.",
  },
  {
    img: "/images/happy.png",
    title: "Learning Beyond the Internet",
    text: "Learning should not stop when the internet does. Modules and quizzes can be downloaded for offline revision, while games can also be made available offline.",
  },
  {
    img: "/images/points.png",
    title: "Track Student Progress",
    text: "Rangrezz tracks important activities such as completed modules, game achievements, quiz scores, coins and other learning progress.",
  },
  {
    img: "/images/happy.png",
    title: "Encourage Healthy Competition",
    text: "The leaderboard uses scores to show student performance. Students can track their position, compare progress and challenge themselves to improve.",
  },
  {
    img: "/images/points.png",
    title: "Suitable for Different Classes",
    text: "Rangrezz can be organized according to different classes and learning levels, allowing students to learn content that matches their class.",
  },
  {
    img: "/images/happy.png",
    title: "Built to Grow",
    text: "More classes, subjects, modules, games, quizzes and learning activities can be added in the future, allowing Rangrezz to grow with more students.",
  },
  {
    img: "/images/points.png",
    title: "Useful for Schools & Organizations",
    text: "Schools and educational organizations can use Rangrezz as a digital learning companion alongside classroom teaching and computer lab sessions.",
  },
];

function Home() {
  usePageCss("/css/home.css", "Rangrezz");
  const [menuOpen, setMenuOpen] = useState(false);

  const closeMenu = () => setMenuOpen(false);

  return (
    <>
      <header className="navbar">
        <div className="nav-container">
          <Link to="/" className="logo">
            <img src="/images/moon.png" alt="image" />
            <span className="logo-text">
              <strong className="font1">Rangrezz</strong>
              <small>Play Your Way to Knowledge</small>
            </span>
          </Link>

          <nav className="nav-links">
            <a href="#top" className="nav-link active">
              Home
            </a>
            <a href="#about" className="nav-link">
              About
            </a>
            <a href="#explore" className="nav-link">
              Explore
            </a>
            <a href="#subjects" className="nav-link">
              Subjects
            </a>
          </nav>

          <div className="nav-auth">
            <Link to="/login" className="login-btn font1">
              Login
            </Link>
            <Link to="/register" className="register-btn font1">
              Register
            </Link>
          </div>

          <button
            type="button"
            className="menu-button"
            id="menuButton"
            aria-label="Open navigation menu"
            onClick={() => setMenuOpen((prev) => !prev)}
          >
            <span></span>
            <span></span>
            <span></span>
          </button>
        </div>
      </header>

      <div
        className={`mobile-menu${menuOpen ? " show" : ""}`}
        id="mobileMenu"
      >
        <a href="#top" onClick={closeMenu}>
          🏠 Home
        </a>
        <a href="#about" onClick={closeMenu}>
          📖 About
        </a>
        <a href="#explore" onClick={closeMenu}>
          🎮 Features
        </a>
        <a href="#subjects" onClick={closeMenu}>
          📚 Subjects
        </a>
        <div className="mobile-auth">
          <Link to="/login" className="login-btn" onClick={closeMenu}>
            Login
          </Link>
          <Link to="/register" className="register-btn" onClick={closeMenu}>
            Register
          </Link>
        </div>
      </div>

      <main id="top">
        <section className="hero-section background">
          <div className="hero-visual">
            <div className="hero-image-card">
              <img
                src="/images/JourneyTowardsBEE.jpg"
                alt="Students learning with Rangrezz"
              />
            </div>
          </div>
          <div className="hero-content">
            <h1 className="font1">I'm Seeing Something new</h1>
            <p>
              There is a Colorful World of Games — Play, Discover, and Learn
              Something New Along the Way!
            </p>
          </div>
        </section>

        <section className="coins-section">
          <div className="coins-visual">
            <div className="coin-machine">
              <img
                src="/images/redeem.jpg"
                alt="Students learning with Rangrezz"
                className="image"
              />
            </div>
          </div>
          <div className="coins-content" id="explore">
            <h2 className="font1">Learn, Earn &amp; Unlock!</h2>
            <p>
              Complete your learning activities, collect coins and use them to
              make your avatar awesome!
            </p>
            <div className="coins-points">
              <div className="coins-point">
                <span>
                  <img
                    src="/images/notebook.png"
                    alt="Students learning with Rangrezz"
                    className="game-img"
                  />
                </span>
                <h3 className="display">Complete a Module</h3>
              </div>
              <div className="coins-point">
                <span className="display">
                  <img
                    src="/images/game.png"
                    alt="Students learning with Rangrezz"
                    className="game-img"
                  />
                </span>
                <h3 className="display">Play a Game</h3>
              </div>
              <div className="coins-point">
                <span className="display">
                  <img
                    src="/images/notebook_new.png"
                    alt="Students learning with Rangrezz"
                    className="game-img"
                  />
                </span>
                <h3 className="display">Take a Quiz</h3>
              </div>
              <div className="coins-point">
                <span className="display">
                  <img
                    src="/images/human.png"
                    alt="Students learning with Rangrezz"
                    className="game-img"
                  />
                </span>
                <h3 className="display">Customize Your Avatar</h3>
              </div>
            </div>
          </div>
        </section>

        <section className="leaderboard-section">
          <div className="leaderboard-visual">
            <div className="leaderboard-board">
              <img
                src="/images/background.jpg"
                alt="Students learning with Rangrezz"
                className="image"
              />
            </div>
          </div>
          <div className="leaderboard-content">
            <h2 className="font1">Leaderboard</h2>
            <p>
              Complete quizzes, improve your scores and see how you are doing on
              the leaderboard. Keep learning and challenge yourself to climb
              higher!
            </p>
          </div>
        </section>

        <section className="subjects-section" id="subjects">
          <div className="section-heading">
            <h2 className="font1">
              Pick a subject, explore a topic and start your learning adventure!
            </h2>
          </div>
          <div className="subject-grid">
            <div className="subject-card computer-card">
              <img src="/images/monitor.png" alt="image" />
              <h3>Basic Computer Knowledge</h3>
              <p>
                Become a little computer explorer! Discover computers, machines,
                technology and digital basics through simple lessons, fun games
                and quizzes.
              </p>
            </div>
            <div className="subject-card environment-card">
              <img src="/images/nature.png" alt="image" />
              <h3>Environmental Science</h3>
              <p>
                Explore the world around you! Learn about nature, plants,
                animals, our surroundings and how we can take care of our
                planet.
              </p>
            </div>
          </div>
          <div className="coming-soon">
            <img src="/images/coming.png" alt="image" />
            <div>
              <span>COMING SOON</span>
              <h3>More Subjects Are On The Way!</h3>
              <p>
                More exciting subjects and learning adventures will be added
                soon.
              </p>
            </div>
          </div>
        </section>

        <section className="school-section" id="about">
          <div className="school-header">
            <h2 className="font1">
              Bring the Rangrezz Learning Adventure to Your School
            </h2>
            <p>
              Rangrezz is an interactive, gamified learning platform created to
              make school learning more fun, engaging and meaningful. Instead of
              only reading and memorizing concepts, students can learn through
              modules, understand concepts through educational games, test
              themselves with quizzes and track their learning progress.
            </p>
          </div>
          <div className="school-flip-grid">
            {SCHOOL_CARDS.map((card, index) => (
              <div className="simple-card" key={index}>
                <img src={card.img} alt="image" />
                <h3>{card.title}</h3>
                <p>{card.text}</p>
              </div>
            ))}
          </div>
        </section>
      </main>

      <footer className="footer">
        <div className="footer-top">
          <div className="footer-brand">
            <Link to="/" className="logo footer-logo">
              <span className="logo-icon">🎨</span>
              <span className="logo-text">
                <strong className="font1">Rangrezz</strong>
              </span>
            </Link>
            <p>Play Your Way to Knowledge.</p>
            <p className="footer-description">
              An interactive learning platform where students learn through
              modules, games and quizzes.
            </p>
          </div>
          <div className="footer-column">
            <h3>Explore</h3>
            <Link to="/">Home</Link>
            <a href="#about">About</a>
            <a href="#explore">Explore</a>
            <a href="#subjects">Subjects</a>
          </div>
          <div className="footer-column">
            <h3>Learning</h3>
            <a href="#subjects">Environmental Science</a>
            <a href="#subjects">Computer Knowledge</a>
          </div>
          <div className="footer-column">
            <h3>Account</h3>
            <Link to="/login">Login</Link>
            <Link to="/register">Register</Link>
          </div>
        </div>
        <div className="footer-bottom">
          <p>© 2026 Rangrezz. All rights reserved.</p>
          <p>Made for curious young minds 💡</p>
        </div>
      </footer>
    </>
  );
}

export default Home;
