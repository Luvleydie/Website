import React, { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import "./Styles/ProfilePage.scss";

const ProfilePage = () => {
  const navigate = useNavigate();
  const storedUser = JSON.parse(localStorage.getItem("user")) || {};

  const [formData, setFormData] = useState({
    username: storedUser.username || "",
    email: storedUser.email || "",
    phone: storedUser.phone || "",
    profileImage: storedUser.profileImage || ""
  });

  const [paymentInfo, setPaymentInfo] = useState(null);
  const [loadingPayment, setLoadingPayment] = useState(true);
  const [editingPayment, setEditingPayment] = useState(false);
  const [paymentFormData, setPaymentFormData] = useState({
    cardNumber: "",
    nameOnCard: "",
    expiry: ""
  });

  const [editingPassword, setEditingPassword] = useState(false);
  const [passwordData, setPasswordData] = useState({
    currentPassword: "",
    newPassword: "",
    confirmNewPassword: ""
  });

  const [notification, setNotification] = useState("");

  useEffect(() => {
    const fetchPaymentInfo = async () => {
      if (storedUser._id) {
        try {
          const response = await fetch(`http://localhost:5000/api/payment?userId=${storedUser._id}`);
          const responseData = await response.json();
          console.log("Respuesta del endpoint de payment:", responseData);
          if (response.ok && responseData.payment) {
            setPaymentInfo(responseData.payment);
            setPaymentFormData({
              cardNumber: responseData.payment.cardNumber || "",
              nameOnCard: responseData.payment.nameOnCard || "",
              expiry: responseData.payment.expiry || ""
            });
          } else {
            console.error("Error en la respuesta de payment:", responseData.error);
          }
        } catch (error) {
          console.error("Error fetching payment info:", error);
        }
      } else {
        console.error("No se encontró storedUser._id");
      }
      setLoadingPayment(false);
    };

    fetchPaymentInfo();
  }, [storedUser._id]);

  const handleProfileChange = (event) => {
    setFormData({ ...formData, [event.target.name]: event.target.value });
  };

  const handleFileChange = (event) => {
    const file = event.target.files[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onloadend = () => {
      setFormData({ ...formData, profileImage: reader.result });
    };
    reader.readAsDataURL(file);
  };

  const handleUpdateProfile = async (event) => {
    event.preventDefault();
    try {
      const response = await fetch("http://localhost:5000/api/auth/profile", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ userId: storedUser._id, ...formData })
      });
      const responseData = await response.json();
      if (response.ok) {
        localStorage.setItem("user", JSON.stringify(responseData.user));
        setNotification("Perfil actualizado exitosamente!");
      } else {
        setNotification(responseData.error || "Error actualizando perfil");
      }
    } catch (error) {
      console.error("Error actualizando perfil:", error);
      setNotification("Error actualizando perfil");
    }
  };

  const handlePaymentChange = (event) => {
    setPaymentFormData({ ...paymentFormData, [event.target.name]: event.target.value });
  };

  const handleUpdatePayment = async (event) => {
    event.preventDefault();
    try {
      const response = await fetch("http://localhost:5000/api/payment", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ userId: storedUser._id, ...paymentFormData })
      });
      const responseData = await response.json();
      if (response.ok) {
        setPaymentInfo(responseData.payment);
        setEditingPayment(false);
        setNotification("Información de pago actualizada correctamente!");
      } else {
        setNotification(responseData.error || "Error actualizando la información de pago");
      }
    } catch (error) {
      console.error("Error updating payment info:", error);
      setNotification("Error actualizando la información de pago");
    }
  };

  const handlePasswordChange = (event) => {
    setPasswordData({ ...passwordData, [event.target.name]: event.target.value });
  };

  const handleUpdatePassword = async (event) => {
    event.preventDefault();
    if (passwordData.newPassword !== passwordData.confirmNewPassword) {
      setNotification("La nueva contraseña y su confirmación no coinciden.");
      return;
    }
    try {
      const response = await fetch("http://localhost:5000/api/auth/change-password", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          userId: storedUser._id,
          currentPassword: passwordData.currentPassword,
          newPassword: passwordData.newPassword
        })
      });
      const responseData = await response.json();
      if (response.ok) {
        setEditingPassword(false);
        setPasswordData({ currentPassword: "", newPassword: "", confirmNewPassword: "" });
        setNotification("Contraseña actualizada exitosamente!");
      } else {
        setNotification(responseData.error || "Error actualizando la contraseña");
      }
    } catch (error) {
      console.error("Error updating password:", error);
      setNotification("Error actualizando la contraseña");
    }
  };

  const handleDeleteAccount = async () => {
    if (window.confirm("¿Está seguro de que desea eliminar su cuenta? Esta acción es irreversible.")) {
      try {
        const response = await fetch(`http://localhost:5000/api/auth/delete-account?userId=${storedUser._id}`, {
          method: "DELETE"
        });
        const responseData = await response.json();
        if (response.ok) {
          localStorage.removeItem("authToken");
          localStorage.removeItem("user");
          navigate("/signup");
        } else {
          setNotification(responseData.error || "Error eliminando la cuenta");
        }
      } catch (error) {
        console.error("Error deleting account:", error);
        setNotification("Error eliminando la cuenta");
      }
    }
  };

  const handleLogout = () => {
    localStorage.removeItem("authToken");
    localStorage.removeItem("user");
    navigate("/login");
  };

  const formatCardNumber = (rawCardNumber) => {
    if (!rawCardNumber) return "";
    const groups = rawCardNumber.match(/.{1,4}/g);
    return groups ? groups.join(" ") : rawCardNumber;
  };

  return (
    <div className="profile-page fade-in">
      <header className="profile-header">
        <button className="profile-back" onClick={() => navigate("/")}>
          ◀ 
        </button>
        <h1>My Profile</h1>
        <button className="profile-logout" onClick={handleLogout}>
          Logout
        </button>
      </header>

      {notification && <div className="notification">{notification}</div>}

      <div className="profile-container">
        <div className="profile-card">
          <div className="profile-image-section">
            <img
              src={formData.profileImage || "/images/default-profile.png"}
              alt="Profile"
              className="profile-image"
            />
            <div className="image-options">
              <label htmlFor="fileInput" className="upload-label">
                Upload from device
              </label>
              <input
                type="file"
                id="fileInput"
                accept="image/*"
                onChange={handleFileChange}
                className="file-input"
              />
              <label htmlFor="profileImageUrl" className="upload-label">
                Or enter image URL
              </label>
              <input
                type="text"
                id="profileImageUrl"
                name="profileImage"
                placeholder="Enter image URL"
                value={formData.profileImage}
                onChange={handleProfileChange}
                className="profile-image-input"
              />
            </div>
          </div>
          <form className="profile-form" onSubmit={handleUpdateProfile}>
            <div className="form-group">
              <label>Username:</label>
              <input
                type="text"
                name="username"
                value={formData.username}
                onChange={handleProfileChange}
                required
              />
            </div>
            <div className="form-group">
              <label>Email:</label>
              <input
                type="email"
                name="email"
                value={formData.email}
                onChange={handleProfileChange}
                required
              />
            </div>
            <div className="form-group">
              <label>Phone Number:</label>
              <input
                type="tel"
                name="phone"
                value={formData.phone}
                onChange={handleProfileChange}
              />
            </div>
            <button type="submit" className="update-btn">
              Update Profile
            </button>
          </form>
        </div>

        <div className="payment-info-section">
          {loadingPayment ? (
            <p>Loading payment info...</p>
          ) : (
            <>
              {paymentInfo && !editingPayment ? (
                <div className="payment-card">
                  <h3>Payment Information</h3>
                  <p>
                    <strong>Card Number:</strong>{" "}
                    {paymentInfo.cardNumber ? formatCardNumber(paymentInfo.cardNumber) : "N/A"}
                  </p>
                  <p>
                    <strong>Name on Card:</strong> {paymentInfo.nameOnCard || "N/A"}
                  </p>
                  <p>
                    <strong>Expiry:</strong> {paymentInfo.expiry || "N/A"}
                  </p>
                  <button className="edit-btn" onClick={() => setEditingPayment(true)}>
                    Edit Payment Info
                  </button>
                </div>
              ) : (
                <form className="payment-form" onSubmit={handleUpdatePayment}>
                  <h3>{paymentInfo ? "Edit Payment Information" : "Add Payment Information"}</h3>
                  <div className="form-group">
                    <label>Card Number:</label>
                    <input
                      type="text"
                      name="cardNumber"
                      value={paymentFormData.cardNumber}
                      onChange={handlePaymentChange}
                      required
                    />
                  </div>
                  <div className="form-group">
                    <label>Name on Card:</label>
                    <input
                      type="text"
                      name="nameOnCard"
                      value={paymentFormData.nameOnCard}
                      onChange={handlePaymentChange}
                      required
                    />
                  </div>
                  <div className="form-group">
                    <label>Expiry (MM/YY):</label>
                    <input
                      type="text"
                      name="expiry"
                      value={paymentFormData.expiry}
                      onChange={handlePaymentChange}
                      required
                    />
                  </div>
                  <button type="submit" className="update-btn">
                    Save Payment Info
                  </button>
                  {paymentInfo && (
                    <button type="button" className="cancel-btn" onClick={() => setEditingPayment(false)}>
                      Cancel
                    </button>
                  )}
                </form>
              )}
              {!paymentInfo && !editingPayment && (
                <button className="add-payment-btn" onClick={() => setEditingPayment(true)}>
                  Add Payment Info
                </button>
              )}
            </>
          )}
        </div>

        <div className="password-section">
          {editingPassword ? (
            <form className="password-form" onSubmit={handleUpdatePassword}>
              <h3>Change Password</h3>
              <div className="form-group">
                <label>Current Password:</label>
                <input
                  type="password"
                  name="currentPassword"
                  value={passwordData.currentPassword}
                  onChange={handlePasswordChange}
                  required
                />
              </div>
              <div className="form-group">
                <label>New Password:</label>
                <input
                  type="password"
                  name="newPassword"
                  value={passwordData.newPassword}
                  onChange={handlePasswordChange}
                  required
                />
              </div>
              <div className="form-group">
                <label>Confirm New Password:</label>
                <input
                  type="password"
                  name="confirmNewPassword"
                  value={passwordData.confirmNewPassword}
                  onChange={handlePasswordChange}
                  required
                />
              </div>
              <button type="submit" className="update-btn">
                Update Password
              </button>
              <button type="button" className="cancel-btn" onClick={() => setEditingPassword(false)}>
                Cancel
              </button>
            </form>
          ) : (
            <button className="edit-btn" onClick={() => setEditingPassword(true)}>
              Change Password
            </button>
          )}
        </div>

        <div className="delete-account-section">
          <button
            className="delete-account-btn"
            onClick={() => {
              if (window.confirm("¿Está seguro de que desea eliminar su cuenta? Esta acción es irreversible.")) {
                handleDeleteAccount();
              }
            }}
          >
            Delete Account
          </button>
        </div>
      </div>
    </div>
  );
};

export default ProfilePage;
