import { useEffect, useState } from "react";
import { useAuth } from "../../context/AuthContext";
import { getProfile, updateProfile, changePassword } from "../../api/userApi";
import "./ProfilePage.css";

export default function ProfilePage() {
  const { updateUser } = useAuth();

  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [role, setRole] = useState("");
  const [profileMsg, setProfileMsg] = useState({ type: "", text: "" });

  const [currentPassword, setCurrentPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [passwordMsg, setPasswordMsg] = useState({ type: "", text: "" });

  const [loading, setLoading] = useState(true);

  // load the profile when the page opens
  useEffect(() => {
    getProfile()
      .then((data) => {
        setName(data.name);
        setEmail(data.email);
        setRole(data.role);
      })
      .catch((err) => setProfileMsg({ type: "error", text: err.message }))
      .finally(() => setLoading(false));
  }, []);

  async function handleProfileSubmit(e) {
    e.preventDefault();
    setProfileMsg({ type: "", text: "" });

    if (!name.trim() || email.trim().length < 3) {
      setProfileMsg({ type: "error", text: "Please enter a valid name and email." });
      return;
    }

    try {
      const data = await updateProfile({ name: name.trim(), email: email.trim() });
      updateUser?.(data); // keeps the rest of the site in sync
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

      <form className="profile-card" onSubmit={handleProfileSubmit}>
        <h2>Account details</h2>

        <label>Name</label>
        <input value={name} onChange={(e) => setName(e.target.value)} />

        <label>Email</label>
        <input type="email" value={email} onChange={(e) => setEmail(e.target.value)} />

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
  );
}