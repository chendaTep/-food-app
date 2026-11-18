import { useEffect, useRef, useState } from "react";
import { useAuth } from "../../context/AuthContext";
import {
  getProfile,
  updateProfile,
  changePassword,
  getExtra,
  updateExtra,
} from "../../api/userApi";
import "./ProfilePage.css";

// crops the picture to a centered square and shrinks it so it stays small
function resizeImage(file, size = 256) {
  return new Promise((resolve, reject) => {
    const img = new Image();
    const url = URL.createObjectURL(file);
    img.onload = () => {
      const canvas = document.createElement("canvas");
      canvas.width = size;
      canvas.height = size;
      const min = Math.min(img.width, img.height);
      const sx = (img.width - min) / 2;
      const sy = (img.height - min) / 2;
      canvas.getContext("2d").drawImage(img, sx, sy, min, min, 0, 0, size, size);
      URL.revokeObjectURL(url);
      resolve(canvas.toDataURL("image/jpeg", 0.8));
    };
    img.onerror = () => reject(new Error("Could not read that image."));
    img.src = url;
  });
}

export default function ProfilePage() {
  const { updateUser } = useAuth();
  const fileRef = useRef(null);

  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [role, setRole] = useState("");
  const [favoritePlace, setFavoritePlace] = useState("");
  const [avatar, setAvatar] = useState(null);
  const [profileMsg, setProfileMsg] = useState({ type: "", text: "" });

  const [currentPassword, setCurrentPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [passwordMsg, setPasswordMsg] = useState({ type: "", text: "" });

  const [loading, setLoading] = useState(true);

  useEffect(() => {
    Promise.all([getProfile(), getExtra()])
      .then(([data, extra]) => {
        setName(data.name);
        setEmail(data.email);
        setRole(data.role);
        setFavoritePlace(extra.favorite_place || "");
        setAvatar(extra.avatar || null);
      })
      .catch((err) => setProfileMsg({ type: "error", text: err.message }))
      .finally(() => setLoading(false));
  }, []);

  async function handlePickPicture(e) {
    const file = e.target.files?.[0];
    if (!file) return;
    if (!file.type.startsWith("image/")) {
      setProfileMsg({ type: "error", text: "Please choose an image file." });
      return;
    }
    try {
      setAvatar(await resizeImage(file));
      setProfileMsg({ type: "success", text: "Picture selected. Click Save changes to keep it." });
    } catch (err) {
      setProfileMsg({ type: "error", text: err.message });
    }
  }

  async function handleProfileSubmit(e) {
    e.preventDefault();
    setProfileMsg({ type: "", text: "" });

    if (!name.trim() || email.trim().length < 3) {
      setProfileMsg({ type: "error", text: "Please enter a valid name and email." });
      return;
    }

    try {
      const data = await updateProfile({ name: name.trim(), email: email.trim() });
      await updateExtra({
        favorite_place: favoritePlace.trim() || null,
        avatar,
      });
      updateUser?.(data);
      setProfileMsg({ type: "success", text: "Profile updated!" });
    } catch (err) {
      setProfileMsg({ type: "error", text: err.message });
    }
  }

  async function handlePasswordSubmit(e) {
    e.preventDefault();
    setPasswordMsg({ type: "", text: "" });

    if (newPassword.length < 6) {
      setPasswordMsg({ type: "error", text: "New password must be at least 6 characters." });
      return;
    }
    if (newPassword !== confirmPassword) {
      setPasswordMsg({ type: "error", text: "New passwords do not match." });
      return;
    }

    try {
      await changePassword({
        current_password: currentPassword,
        new_password: newPassword,
      });
      setPasswordMsg({ type: "success", text: "Password changed!" });
      setCurrentPassword("");
      setNewPassword("");
      setConfirmPassword("");
    } catch (err) {
      setPasswordMsg({ type: "error", text: err.message });
    }
  }

  if (loading) return <p className="profile-loading">Loading profile...</p>;

  return (
    <div className="profile-page">
      <h1>My Profile</h1>

      <div className="profile-layout">
        {/* LEFT: big picture */}
        <aside className="profile-side">
          <div className="profile-avatar">
            {avatar ? (
              <img src={avatar} alt="Profile" />
            ) : (
              <span>{name ? name[0].toUpperCase() : "?"}</span>
            )}
          </div>
          <button
            type="button"
            className="profile-secondary-btn"
            onClick={() => fileRef.current?.click()}
          >
            Change picture
          </button>
          {avatar && (
            <button
              type="button"
              className="profile-link-btn"
              onClick={() => setAvatar(null)}
            >
              Remove picture
            </button>
          )}
          <input
            ref={fileRef}
            type="file"
            accept="image/*"
            onChange={handlePickPicture}
            hidden
          />
          <h2 className="profile-side-name">{name}</h2>
          <p className="profile-side-role">{role}</p>
        </aside>

        {/* RIGHT: forms */}
        <div className="profile-main">
          <form className="profile-card" onSubmit={handleProfileSubmit}>
            <h2>Account details</h2>

            <label>Name</label>
            <input value={name} onChange={(e) => setName(e.target.value)} />

            <label>Email</label>
            <input type="email" value={email} onChange={(e) => setEmail(e.target.value)} />

            <label>Favorite place</label>
            <input
              value={favoritePlace}
              onChange={(e) => setFavoritePlace(e.target.value)}
              placeholder="e.g. your favorite restaurant or food spot"
              maxLength={150}
            />

            <label>Role</label>
            <input value={role} disabled />

            {profileMsg.text && (
              <p className={`profile-msg ${profileMsg.type}`}>{profileMsg.text}</p>
            )}
            <button type="submit">Save changes</button>
          </form>

          <form className="profile-card" onSubmit={handlePasswordSubmit}>
            <h2>Change password</h2>

            <label>Current password</label>
            <input
              type="password"
              value={currentPassword}
              onChange={(e) => setCurrentPassword(e.target.value)}
            />

            <label>New password</label>
            <input
              type="password"
              value={newPassword}
              onChange={(e) => setNewPassword(e.target.value)}
            />

            <label>Confirm new password</label>
            <input
              type="password"
              value={confirmPassword}
              onChange={(e) => setConfirmPassword(e.target.value)}
            />

            {passwordMsg.text && (
              <p className={`profile-msg ${passwordMsg.type}`}>{passwordMsg.text}</p>
            )}
            <button type="submit">Update password</button>
          </form>
        </div>
      </div>
    </div>
  );
}