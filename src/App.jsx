import React, { useEffect, useRef, useState } from "react";
import "./App.css";

const ADMIN_USERNAME = "admin";
const ADMIN_PASSWORD = "mom123";

function App() {
  const [images, setImages] = useState([]);
  const [selectedImage, setSelectedImage] = useState(null);
  const [editingIndex, setEditingIndex] = useState(null);

  const [isAdmin, setIsAdmin] = useState(false);
  const [showLogin, setShowLogin] = useState(false);
  const [loginData, setLoginData] = useState({
    username: "",
    password: "",
  });
  const [loginError, setLoginError] = useState("");

  const uploadInputRef = useRef(null);
  const editInputRef = useRef(null);

  useEffect(() => {
    const savedImages = JSON.parse(localStorage.getItem("motherImages")) || [];
    const adminStatus = localStorage.getItem("isAdmin") === "true";

    setImages(savedImages);
    setIsAdmin(adminStatus);
  }, []);

  useEffect(() => {
    localStorage.setItem("motherImages", JSON.stringify(images));
  }, [images]);

  const convertToBase64 = (file) => {
    return new Promise((resolve, reject) => {
      const reader = new FileReader();

      reader.onload = () => resolve(reader.result);
      reader.onerror = reject;

      reader.readAsDataURL(file);
    });
  };

  const handleAdminLogin = (e) => {
    e.preventDefault();

    if (
      loginData.username === ADMIN_USERNAME &&
      loginData.password === ADMIN_PASSWORD
    ) {
      setIsAdmin(true);
      localStorage.setItem("isAdmin", "true");
      setShowLogin(false);
      setLoginError("");
      setLoginData({ username: "", password: "" });
    } else {
      setLoginError("Invalid username or password");
    }
  };

  const handleLogout = () => {
    setIsAdmin(false);
    localStorage.removeItem("isAdmin");
  };

  const handleUpload = async (event) => {
    if (!isAdmin) return;

    const files = Array.from(event.target.files);

    const uploadedImages = await Promise.all(
      files.map(async (file) => ({
        url: await convertToBase64(file),
        title: file.name,
        favorite: false,
      }))
    );

    setImages((prev) => [...prev, ...uploadedImages]);
    event.target.value = "";
  };

  const handleDelete = (index) => {
    if (!isAdmin) return;
    setImages(images.filter((_, i) => i !== index));
  };

  const handleTitleUpdate = (index, title) => {
    if (!isAdmin) return;

    const updatedImages = [...images];
    updatedImages[index].title = title;
    setImages(updatedImages);
  };

  const openEditImage = (index) => {
    if (!isAdmin) return;

    setEditingIndex(index);
    editInputRef.current.click();
  };

  const handleReplaceImage = async (event) => {
    if (!isAdmin) return;

    const file = event.target.files[0];

    if (!file || editingIndex === null) return;

    const updatedImages = [...images];

    updatedImages[editingIndex] = {
      ...updatedImages[editingIndex],
      url: await convertToBase64(file),
      title: file.name,
    };

    setImages(updatedImages);
    setEditingIndex(null);
    event.target.value = "";
  };

  const toggleFavorite = (index) => {
    if (!isAdmin) return;

    const updatedImages = [...images];
    updatedImages[index].favorite = !updatedImages[index].favorite;
    setImages(updatedImages);
  };

  const clearAllImages = () => {
    if (!isAdmin) return;

    setImages([]);
    localStorage.removeItem("motherImages");
  };

  return (
    <div className="app">
      <div className="admin-bar">
        {isAdmin ? (
          <>
            <span>Admin Mode Active ✅</span>
            <button onClick={handleLogout}>Logout</button>
          </>
        ) : (
          <button onClick={() => setShowLogin(true)}>Admin Login</button>
        )}
      </div>

      <section className="hero">
        <div className="heart heart1">💖</div>
        <div className="heart heart2">🌸</div>
        <div className="heart heart3">💐</div>
        <div className="heart heart4">❤️</div>

        <div className="hero-card">
          <p className="small-title">A Special Celebration</p>

          <h1>Happy Mother’s Day</h1>

          <p className="hero-text">
            A mother’s love is the most beautiful memory we carry forever.
          </p>

          {isAdmin && (
            <div className="hero-buttons">
              <button onClick={() => uploadInputRef.current.click()}>
                Upload Memories 📸
              </button>

              {images.length > 0 && (
                <button className="clear-btn" onClick={clearAllImages}>
                  Clear All 🗑️
                </button>
              )}
            </div>
          )}

          {!isAdmin && (
            <p className="user-note">
              Visitors can view memories only. Upload is admin-only.
            </p>
          )}
        </div>

        <input
          type="file"
          accept="image/*"
          multiple
          capture="environment"
          ref={uploadInputRef}
          onChange={handleUpload}
          hidden
        />

        <input
          type="file"
          accept="image/*"
          ref={editInputRef}
          onChange={handleReplaceImage}
          hidden
        />
      </section>

      <section className="message-section">
        <div className="message-card">
          <h2>Dear Mom 💕</h2>
          <p>
            Your love, care, and sacrifices mean everything to me.
            Thank you for always standing beside me, Mom ❤️.
          </p>
        </div>
      </section>

      <section className="gallery">
        <h2>Beautiful Memories 🌷</h2>

        {images.length === 0 ? (
          <div className="empty-box">
            <h3>No memories uploaded yet</h3>
            <p>Only admin can upload Mother’s Day photos.</p>
          </div>
        ) : (
          <div className="gallery-grid">
            {images.map((image, index) => (
              <div
                className={`image-card ${
                  image.favorite ? "favorite-card" : ""
                }`}
                key={index}
              >
                <div className="image-wrapper">
                  <img
                    src={image.url}
                    alt={image.title}
                    onClick={() => setSelectedImage(image.url)}
                  />

                  {image.favorite && (
                    <span className="favorite-badge">❤️</span>
                  )}
                </div>

                {isAdmin ? (
                  <input
                    className="title-input"
                    type="text"
                    value={image.title}
                    onChange={(e) =>
                      handleTitleUpdate(index, e.target.value)
                    }
                  />
                ) : (
                  <h3 className="image-title">{image.title}</h3>
                )}

                <div className="card-buttons">
                  {isAdmin && (
                    <>
                      <button
                        className="edit-btn"
                        onClick={() => openEditImage(index)}
                      >
                        Edit
                      </button>

                      <button
                        className="delete-btn"
                        onClick={() => handleDelete(index)}
                      >
                        Delete
                      </button>

                      <button
                        className="fav-btn"
                        onClick={() => toggleFavorite(index)}
                      >
                        {image.favorite ? "❤️ Loved" : "🤍 Love"}
                      </button>
                    </>
                  )}
                </div>
              </div>
            ))}
          </div>
        )}
      </section>

      <footer>
        <h3>Made with BHARGAVI SIMHADRI❤️</h3>
        <p>Copyright © 2026 BHARGAVI SIMHADRI. All rights reserved.</p>
      </footer>

      {showLogin && (
        <div className="login-modal">
          <form className="login-box" onSubmit={handleAdminLogin}>
            <span className="login-close" onClick={() => setShowLogin(false)}>
              &times;
            </span>

            <h2>Admin Login</h2>

            <input
              type="text"
              placeholder="Username"
              value={loginData.username}
              onChange={(e) =>
                setLoginData({ ...loginData, username: e.target.value })
              }
            />

            <input
              type="password"
              placeholder="Password"
              value={loginData.password}
              onChange={(e) =>
                setLoginData({ ...loginData, password: e.target.value })
              }
            />

            {loginError && <p className="login-error">{loginError}</p>}

            <button type="submit">Login</button>
          </form>
        </div>
      )}

      {selectedImage && (
        <div className="modal" onClick={() => setSelectedImage(null)}>
          <span className="close">&times;</span>
          <img className="modal-image" src={selectedImage} alt="Opened" />
        </div>
      )}
    </div>
  );
}

export default App;
