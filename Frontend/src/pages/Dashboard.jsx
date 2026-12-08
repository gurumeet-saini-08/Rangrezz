import { useState, useEffect, useRef, useCallback } from "react";
import { Link, useNavigate } from "react-router-dom";
import { usePageCss } from "../hooks/usePageCss";

const INACTIVITY_TIMEOUT = 60 * 1000;
const ACTIVITY_UPDATE_INTERVAL = 15 * 1000;
const ALLOWED_IMAGE_TYPES = ["image/jpeg", "image/png", "image/webp"];

function Dashboard() {
  usePageCss("/css/dashboard.css", "Rangrezz Dashboard");
  const navigate = useNavigate();

  const [loggingOut, setLoggingOut] = useState(false);
  const [profileImageSrc, setProfileImageSrc] = useState(
    "/images/default-avatar.png"
  );
  const [selectedImage, setSelectedImage] = useState(null);
  const [uploading, setUploading] = useState(false);
  const [profileMessage, setProfileMessage] = useState("");

  const fileInputRef = useRef(null);
  const previewUrlRef = useRef(null);
  const inactivityTimerRef = useRef(null);
  const lastActivityUpdateRef = useRef(0);
  const loggingOutRef = useRef(false);

  const performLogout = useCallback(async () => {
    if (loggingOutRef.current) return;
    loggingOutRef.current = true;
    setLoggingOut(true);
    clearTimeout(inactivityTimerRef.current);

    try {
      await fetch("/api/auth/logout", {
        method: "POST",
        credentials: "include",
      });
    } catch (error) {
      console.error("Unable to contact the logout endpoint.");
    }

    localStorage.removeItem("rangrezzToken");
    localStorage.removeItem("rangrezzLoggedInUser");
    navigate("/login", { replace: true });
  }, [navigate]);

  const resetInactivityTimer = useCallback(() => {
    clearTimeout(inactivityTimerRef.current);
    inactivityTimerRef.current = setTimeout(() => {
      performLogout();
    }, INACTIVITY_TIMEOUT);
  }, [performLogout]);

  const sendActivityUpdate = useCallback(async () => {
    const now = Date.now();
    if (now - lastActivityUpdateRef.current < ACTIVITY_UPDATE_INTERVAL) {
      return;
    }
    lastActivityUpdateRef.current = now;

    try {
      const response = await fetch("/api/auth/activity", {
        method: "POST",
        credentials: "include",
      });

      if (response.status === 401) {
        localStorage.removeItem("rangrezzLoggedInUser");
        navigate("/login", { replace: true });
      }
    } catch (error) {
      console.error("Unable to update session activity.");
    }
  }, [navigate]);

  useEffect(() => {
    let active = true;

    const handleUserActivity = () => {
      resetInactivityTimer();
      sendActivityUpdate();
    };

    const events = ["click", "keydown", "mousemove", "scroll", "touchstart"];
    events.forEach((evt) => {
      document.addEventListener(evt, handleUserActivity, { passive: true });
    });

    fetch("/api/auth/verify", {
      method: "GET",
      credentials: "include",
    })
      .then(async (response) => {
        if (!response.ok) {
          localStorage.removeItem("rangrezzLoggedInUser");
          if (active) {
            navigate("/login", { replace: true });
          }
          return null;
        }
        return response.json();
      })
      .then((data) => {
        if (!active || !data || loggingOutRef.current) return;

        localStorage.setItem(
          "rangrezzLoggedInUser",
          JSON.stringify(data.user)
        );
        if (data.user?.profileImage) {
          setProfileImageSrc(data.user.profileImage);
        }

        resetInactivityTimer();
        lastActivityUpdateRef.current = Date.now();
      })
      .catch(() => {
        console.error(
          "Unable to verify your login. Please check your connection."
        );
      });

    return () => {
      active = false;
      clearTimeout(inactivityTimerRef.current);
      events.forEach((evt) => {
        document.removeEventListener(evt, handleUserActivity);
      });
      if (previewUrlRef.current) {
        URL.revokeObjectURL(previewUrlRef.current);
      }
    };
  }, [navigate, resetInactivityTimer, sendActivityUpdate]);

  const handleFileChange = (event) => {
    const file = event.target.files[0];
    if (!file) {
      return;
    }

    if (!ALLOWED_IMAGE_TYPES.includes(file.type)) {
      setProfileMessage("Please select a JPG, PNG, or WebP image.");
      event.target.value = "";
      setSelectedImage(null);
      return;
    }

    if (file.size > 2 * 1024 * 1024) {
      setProfileMessage("Image size must not exceed 2 MB.");
      event.target.value = "";
      setSelectedImage(null);
      return;
    }

    setSelectedImage(file);

    if (previewUrlRef.current) {
      URL.revokeObjectURL(previewUrlRef.current);
    }

    const previewUrl = URL.createObjectURL(file);
    previewUrlRef.current = previewUrl;
    setProfileImageSrc(previewUrl);
    setProfileMessage(
      "Image selected. Click Upload Profile Image to save it."
    );
  };

  const handleUploadClick = async () => {
    if (!selectedImage) {
      fileInputRef.current?.click();
      return;
    }

    const formData = new FormData();
    formData.append("profileImage", selectedImage);

    setUploading(true);
    setProfileMessage("Uploading image...");

    try {
      const response = await fetch("/api/profile-image", {
        method: "POST",
        credentials: "include",
        body: formData,
      });

      const result = await response.json();

      if (!response.ok) {
        throw new Error(result.message || "Image upload failed.");
      }

      setProfileImageSrc(result.profileImage);
      setSelectedImage(null);
      if (fileInputRef.current) {
        fileInputRef.current.value = "";
      }

      if (previewUrlRef.current) {
        URL.revokeObjectURL(previewUrlRef.current);
        previewUrlRef.current = null;
      }

      const savedUser = localStorage.getItem("rangrezzLoggedInUser");
      if (savedUser) {
        const parsedUser = JSON.parse(savedUser);
        parsedUser.profileImage = result.profileImage;
        localStorage.setItem(
          "rangrezzLoggedInUser",
          JSON.stringify(parsedUser)
        );
      }

      setProfileMessage("Profile image uploaded successfully!");
    } catch (error) {
      setProfileMessage(error.message || "Unable to upload image.");
    } finally {
      setUploading(false);
    }
  };

  return (
    <>
      <header className="dashboardNav">
        <div className="display gap1">
          <img src="/images/goldbars.png" className="image" alt="Rangrezz" />
          <h1 className="font1">Rangrezz</h1>
        </div>
        <button
          type="button"
          id="logoutBtn"
          className="logoutButton font2"
          disabled={loggingOut}
          onClick={performLogout}
        >
          {loggingOut ? "Logging out..." : "Logout ↗"}
        </button>
      </header>

      <main className="dashboardContainer">
        <section className="profileSection">
          <div className="profileImageContainer">
            <img
              id="profileImage"
              src={profileImageSrc}
              alt="Student profile image"
            />
          </div>
          <div className="profileDetails">
            <h2 className="font1">My Profile</h2>
            <p className="font2">Personalize your Rangrezz learning space!</p>
            <input
              type="file"
              id="profileImageInput"
              ref={fileInputRef}
              accept="image/jpeg,image/png,image/webp"
              hidden
              onChange={handleFileChange}
            />
            <button
              type="button"
              id="uploadProfileBtn"
              className="font2"
              disabled={uploading}
              onClick={handleUploadClick}
            >
              Upload Profile Image
            </button>
            <p id="profileMessage" className="font2" aria-live="polite">
              {profileMessage}
            </p>
          </div>
        </section>

        <section className="subjectSection">
          <div className="subjectHeading display_sb">
            <div className="display gap1">
              <img src="/images/collage.png" className="topicImage" alt="" />
              <div>
                <h2 className="font1">Basic Computer Knowledge</h2>
                <p className="font2">
                  Learn computers by exploring, playing and solving challenges!
                </p>
              </div>
            </div>
          </div>

          <div className="topicGrid">
            <Link to="/modules?topic=introduction" className="topicCard">
              <img src="/images/home.png" className="topicImage" alt="" />
              <div>
                <h3 className="font1">Introduction to Computer</h3>
                <p className="font2">
                  Discover computers, machines and what computers can do.
                </p>
              </div>
              <span className="topicButton font1">START →</span>
            </Link>
            <Link to="/modules?topic=computer-parts" className="topicCard">
              <img src="/images/parts.png" className="topicImage" alt="" />
              <div>
                <h3 className="font1">Basic Parts of Computer</h3>
                <p className="font2">
                  Meet the important parts of a computer and learn their uses.
                </p>
              </div>
              <span className="topicButton font1">START →</span>
            </Link>
            <a
              href="#"
              className="topicCard locked"
              onClick={(e) => e.preventDefault()}
            >
              <img src="/images/coming.png" className="topicImage" alt="" />
              <div>
                <p className="font2">More Topics Coming Soon</p>
              </div>
            </a>
          </div>
        </section>

        <section className="subjectSection">
          <div className="subjectHeading display_sb">
            <div className="display gap1">
              <img src="/images/nature.png" className="topicImage" alt="" />
              <div>
                <h2 className="font1">Environmental Science</h2>
                <p className="font2">
                  Explore nature and learn how to care for our planet!
                </p>
              </div>
            </div>
          </div>
          <div className="topicGrid">
            <a
              href="#"
              className="topicCard locked"
              onClick={(e) => e.preventDefault()}
            >
              <img src="/images/coming.png" className="topicImage" alt="" />
              <div>
                <p className="font2">More Topics Coming Soon</p>
              </div>
            </a>
          </div>
        </section>

        <section className="comingSoon">
          <img
            src="/images/congratulation.png"
            className="topicImage"
            alt=""
          />
          <div>
            <h2 className="font1">More Adventures Are Coming!</h2>
            <p className="font2 size1">
              More subjects, classes, games and exciting learning activities
              will be added soon.
            </p>
          </div>
        </section>
      </main>

      <footer className="dashboardFooter"></footer>
    </>
  );
}

export default Dashboard;
