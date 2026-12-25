
import { useState } from "react";
import { updateProfile } from "firebase/auth";
import { auth } from "./firebase";
import "./Profile.css";

function getSavedPhoto(uid) {
  try {
    return localStorage.getItem(`profile_photo_${uid}`) || "";
  } catch {
    return "";
  }
}

function compressImage(file) {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();

    reader.onload = () => {
      const image = new Image();

      image.onload = () => {
        const canvas = document.createElement("canvas");
        const maxSize = 600;

        let width = image.width;
        let height = image.height;

        if (width > height && width > maxSize) {
          height = Math.round((height * maxSize) / width);
          width = maxSize;
        } else if (height > maxSize) {
          width = Math.round((width * maxSize) / height);
          height = maxSize;
        }

        canvas.width = width;
        canvas.height = height;

        const context = canvas.getContext("2d");
        context.drawImage(image, 0, 0, width, height);

        resolve(canvas.toDataURL("image/jpeg", 0.75));
      };

      image.onerror = reject;
      image.src = reader.result;
    };

    reader.onerror = reject;
    reader.readAsDataURL(file);
  });
}

function Profile({ onUpdate, onLogout }) {
  const user = auth.currentUser;

  const [editing, setEditing] = useState(false);
  const [name, setName] = useState(user?.displayName || "");
  const [photoURL, setPhotoURL] = useState("");
  const [localPhoto, setLocalPhoto] = useState(
    user ? getSavedPhoto(user.uid) : ""
  );
  const [selectedPhoto, setSelectedPhoto] = useState("");
  const [message, setMessage] = useState("");
  const [loading, setLoading] = useState(false);

  if (!user) {
    return <p className="profile-login-message">Please login first.</p>;
  }

  const profilePhoto = selectedPhoto || localPhoto || user.photoURL || "";

  async function handlePhotoChange(e) {
    const file = e.target.files?.[0];

    if (!file) return;

    if (!file.type.startsWith("image/")) {
      setMessage("Please select a valid image.");
      return;
    }

    if (file.size > 5 * 1024 * 1024) {
      setMessage("Photo must be smaller than 5 MB.");
      return;
    }

    try {
      setMessage("Preparing your photo...");
      const compressed = await compressImage(file);
      setSelectedPhoto(compressed);
      setMessage("Photo selected! Click Save Changes.");
    } catch {
      setMessage("Could not load this photo. Try another image.");
    }

    e.target.value = "";
  }

  async function saveProfile(e) {
    e.preventDefault();

    if (!name.trim()) {
      setMessage("Please enter your full name.");
      return;
    }

    setLoading(true);
    setMessage("");

    try {
      const updates = {
        displayName: name.trim()
      };

      if (photoURL.trim()) {
        updates.photoURL = photoURL.trim();
      }

      await updateProfile(user, updates);

      if (selectedPhoto) {
        localStorage.setItem(
          `profile_photo_${user.uid}`,
          selectedPhoto
        );
        setLocalPhoto(selectedPhoto);
        setSelectedPhoto("");
      }

      setPhotoURL("");
      setEditing(false);
      setMessage("Profile updated successfully!");

      if (onUpdate) {
        onUpdate(user);
      }
    } catch (error) {
      console.error(error);
      setMessage(
        "Could not save profile. Browser storage may be full."
      );
    } finally {
      setLoading(false);
    }
  }

  function removePhoto() {
    try {
      localStorage.removeItem(`profile_photo_${user.uid}`);
      setLocalPhoto("");
      setSelectedPhoto("");
      setMessage("Uploaded profile photo removed.");
    } catch {
      setMessage("Could not remove photo.");
    }
  }

  function cancelEditing() {
    setName(user.displayName || "");
    setPhotoURL("");
    setSelectedPhoto("");
    setEditing(false);
    setMessage("");
  }

  return (
    <main className="profile-page">
      <div className="profile-background-shape shape-one"></div>
      <div className="profile-background-shape shape-two"></div>

      <section className="profile-card">
        <div className="profile-cover">
          <div className="cover-content">
            <span className="cover-tag">MY ACCOUNT</span>
            <h2>Your Profile</h2>
            <p>Manage your Opportunity Hub account.</p>
          </div>
        </div>

        <div className="profile-main">
          <div className="profile-avatar-wrapper">
            <div className="profile-avatar">
              {profilePhoto ? (
                <img src={profilePhoto} alt="Profile" />
              ) : (
                <span>
                  {(user.displayName || user.email || "U")
                    .charAt(0)
                    .toUpperCase()}
                </span>
              )}
            </div>

            {editing && (
              <label
                className="photo-camera"
                htmlFor="profile-photo-input"
                title="Choose profile photo"
              >
                📷
              </label>
            )}
          </div>

          <div className="profile-info">
            <span className="profile-member-label">
              ✨ OPPORTUNITY HUB MEMBER
            </span>

            <h1>{user.displayName || "Welcome User"}</h1>
            <p>{user.email}</p>
          </div>

          {!editing ? (
            <div className="profile-view">
              <div className="profile-details">
                <div className="detail-item">
                  <span className="detail-icon">👤</span>
                  <div>
                    <small>Full Name</small>
                    <strong>{user.displayName || "Not added"}</strong>
                  </div>
                </div>

                <div className="detail-item">
                  <span className="detail-icon">✉️</span>
                  <div>
                    <small>Email Address</small>
                    <strong>{user.email || "Not available"}</strong>
                  </div>
                </div>

                <div className="detail-item">
                  <span className="detail-icon">🔐</span>
                  <div>
                    <small>Account Status</small>
                    <strong className="verified-text">Active Member</strong>
                  </div>
                </div>
              </div>

              <div className="profile-buttons">
                <button
                  className="primary-profile-btn"
                  onClick={() => {
                    setEditing(true);
                    setMessage("");
                  }}
                >
                  ✏️ Edit Profile
                </button>

                <button
                  className="logout-profile-btn"
                  onClick={onLogout}
                >
                  ↪ Logout
                </button>
              </div>
            </div>
          ) : (
            <form className="profile-form" onSubmit={saveProfile}>
              <div className="form-heading">
                <h3>Edit Your Information</h3>
                <p>Update your profile details below.</p>
              </div>

              <div className="photo-upload-area">
                <label htmlFor="profile-photo-input" className="photo-upload-btn">
                  📷 Choose Photo From Computer
                </label>

                <input
                  id="profile-photo-input"
                  type="file"
                  accept="image/*"
                  onChange={handlePhotoChange}
                  hidden
                />

                <span>JPG, PNG or other image formats · Max 5 MB</span>

                {selectedPhoto && (
                  <span className="photo-selected">
                    ✓ New photo selected
                  </span>
                )}

                {(selectedPhoto || localPhoto) && (
                  <button
                    type="button"
                    className="remove-photo-btn"
                    onClick={removePhoto}
                  >
                    Remove uploaded photo
                  </button>
                )}
              </div>

              <label className="profile-field">
                <span>Full Name</span>
                <input
                  type="text"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="Enter your full name"
                  required
                />
              </label>

              <label className="profile-field">
                <span>Email Address</span>
                <input
                  type="email"
                  value={user.email || ""}
                  readOnly
                />
              </label>

              <label className="profile-field">
                <span>Profile Photo URL (Optional)</span>
                <input
                  type="url"
                  value={photoURL}
                  onChange={(e) => setPhotoURL(e.target.value)}
                  placeholder="https://example.com/photo.jpg"
                />
              </label>

              <div className="profile-buttons">
                <button
                  type="submit"
                  className="primary-profile-btn"
                  disabled={loading}
                >
                  {loading ? "Saving..." : "✓ Save Changes"}
                </button>

                <button
                  type="button"
                  className="logout-profile-btn"
                  onClick={cancelEditing}
                >
                  Cancel
                </button>
              </div>
            </form>
          )}

          {message && (
            <div className="profile-message">
              {message}
            </div>
          )}
        </div>

        <div className="profile-footer">
          <span>✨ Nepal Opportunity Hub</span>
          <span>Your future, your opportunity.</span>
        </div>
      </section>
    </main>
  );
}

export default Profile;
