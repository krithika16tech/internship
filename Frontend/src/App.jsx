import { useEffect, useState } from "react";
import "./App.css";
import {
  registerUser,
  loginUser,
  logoutUser,
  getCurrentUser,
  getDashboardData,
  getAdminData,
} from "./api/authApi";
import { getUsers, deleteUser } from "./api/userApi";

function App() {
  const [currentUser, setCurrentUser] = useState(null);
  const [checkingAuth, setCheckingAuth] = useState(true);
  const [authMode, setAuthMode] = useState("login");

  // Register form state
  const [regName, setRegName] = useState("");
  const [regEmail, setRegEmail] = useState("");
  const [regPassword, setRegPassword] = useState("");
  const [regAge, setRegAge] = useState("");
  const [regRole, setRegRole] = useState("student");
  const [regImage, setRegImage] = useState(null);

  // Login form state
  const [loginEmail, setLoginEmail] = useState("");
  const [loginPassword, setLoginPassword] = useState("");

  // Feedback and protected data state
  const [statusMessage, setStatusMessage] = useState("");
  const [errorMessage, setErrorMessage] = useState("");
  const [dashboardInfo, setDashboardInfo] = useState(null);
  const [adminInfo, setAdminInfo] = useState(null);
  const [users, setUsers] = useState([]);
  const [loadingAction, setLoadingAction] = useState(false);

  const clearFeedback = () => {
    setStatusMessage("");
    setErrorMessage("");
  };

  const fetchAllUsers = async () => {
    try {
      const data = await getUsers();
      setUsers(data);
    } catch (error) {
      setErrorMessage(error.message);
      setUsers([]);
    }
  };

  // Identify logged-in user on initial load via HttpOnly cookie
  useEffect(() => {
    let active = true;

    const initSession = async () => {
      try {
        const data = await getCurrentUser();
        if (!active) return;
        setCurrentUser(data.user);
        if (data.user?.role === "admin") {
          const allUsers = await getUsers();
          if (active) {
            setUsers(allUsers);
          }
        }
      } catch {
        if (active) {
          setCurrentUser(null);
        }
      } finally {
        if (active) {
          setCheckingAuth(false);
        }
      }
    };

    initSession();
    return () => {
      active = false;
    };
  }, []);

  const handleRegister = async (e) => {
    e.preventDefault();
    clearFeedback();
    setLoadingAction(true);

    try {
      const formData = new FormData();
      formData.append("name", regName);
      formData.append("email", regEmail);
      formData.append("password", regPassword);
      if (regAge) formData.append("age", regAge);
      formData.append("role", regRole);
      if (regImage) formData.append("image", regImage);

      const data = await registerUser(formData);
      setStatusMessage(`${data.message}. Please log in with your email and password.`);
      setLoginEmail(regEmail);
      setLoginPassword("");
      setRegName("");
      setRegEmail("");
      setRegPassword("");
      setRegAge("");
      setRegRole("student");
      setRegImage(null);
      e.target.reset();
      setAuthMode("login");
    } catch (error) {
      setErrorMessage(error.message);
    } finally {
      setLoadingAction(false);
    }
  };

  const handleLogin = async (e) => {
    e.preventDefault();
    clearFeedback();
    setLoadingAction(true);

    try {
      const data = await loginUser({
        email: loginEmail,
        password: loginPassword,
      });
      setCurrentUser(data.user);
      setStatusMessage(data.message);
      setLoginPassword("");
      setDashboardInfo(null);
      setAdminInfo(null);

      if (data.user?.role === "admin") {
        await fetchAllUsers();
      } else {
        setUsers([]);
      }
    } catch (error) {
      setErrorMessage(error.message);
    } finally {
      setLoadingAction(false);
    }
  };

  const handleLogout = async () => {
    clearFeedback();
    setLoadingAction(true);
    try {
      const data = await logoutUser();
      setCurrentUser(null);
      setDashboardInfo(null);
      setAdminInfo(null);
      setUsers([]);
      setStatusMessage(data.message);
    } catch (error) {
      setErrorMessage(error.message);
    } finally {
      setLoadingAction(false);
    }
  };

  const handleCheckDashboard = async () => {
    clearFeedback();
    try {
      const data = await getDashboardData();
      setDashboardInfo(data);
      setStatusMessage("Protected user dashboard loaded.");
    } catch (error) {
      setDashboardInfo(null);
      setErrorMessage(error.message);
    }
  };

  const handleCheckAdmin = async () => {
    clearFeedback();
    try {
      const data = await getAdminData();
      setAdminInfo(data);
      setStatusMessage("Admin route access granted.");
    } catch (error) {
      setAdminInfo(null);
      setErrorMessage(error.message);
    }
  };

  const handleDeleteUser = async (id) => {
    clearFeedback();
    try {
      const data = await deleteUser(id);
      setStatusMessage(data.message);
      await fetchAllUsers();
    } catch (error) {
      setErrorMessage(error.message);
    }
  };

  return (
    <div>
      <header className="header">
        <h1>PulseWorks Auth &amp; RBAC</h1>
        <p>JWT in HttpOnly Cookie • Bcrypt • MongoDB • Role-Based Access Control</p>
      </header>

      <main className="container">
        {statusMessage && <div className="alert success">{statusMessage}</div>}
        {errorMessage && <div className="alert error">{errorMessage}</div>}

        {checkingAuth ? (
          <div className="form-card loading">Checking session...</div>
        ) : !currentUser ? (
          <section className="form-card">
            <div className="tab-row">
              <button
                type="button"
                className={`tab-btn ${authMode === "login" ? "active" : ""}`}
                onClick={() => {
                  clearFeedback();
                  setAuthMode("login");
                }}
              >
                Login
              </button>
              <button
                type="button"
                className={`tab-btn ${authMode === "register" ? "active" : ""}`}
                onClick={() => {
                  clearFeedback();
                  setAuthMode("register");
                }}
              >
                Register
              </button>
            </div>

            {authMode === "login" ? (
              <form onSubmit={handleLogin}>
                <h2>Login</h2>
                <div className="form-group">
                  <label htmlFor="login-email">Email</label>
                  <input
                    id="login-email"
                    type="email"
                    placeholder="Enter your email"
                    value={loginEmail}
                    onChange={(e) => setLoginEmail(e.target.value)}
                    required
                  />
                </div>

                <div className="form-group">
                  <label htmlFor="login-password">Password</label>
                  <input
                    id="login-password"
                    type="password"
                    placeholder="Enter your password"
                    value={loginPassword}
                    onChange={(e) => setLoginPassword(e.target.value)}
                    required
                  />
                </div>

                <button className="create-btn" type="submit" disabled={loadingAction}>
                  {loadingAction ? "Logging in..." : "Login"}
                </button>
              </form>
            ) : (
              <form onSubmit={handleRegister}>
                <h2>Register New User</h2>
                <div className="form-group">
                  <label htmlFor="reg-name">Name</label>
                  <input
                    id="reg-name"
                    type="text"
                    placeholder="Enter full name"
                    value={regName}
                    onChange={(e) => setRegName(e.target.value)}
                    required
                  />
                </div>

                <div className="form-group">
                  <label htmlFor="reg-email">Email</label>
                  <input
                    id="reg-email"
                    type="email"
                    placeholder="Enter email"
                    value={regEmail}
                    onChange={(e) => setRegEmail(e.target.value)}
                    required
                  />
                </div>

                <div className="form-group">
                  <label htmlFor="reg-password">Password (min 6 characters)</label>
                  <input
                    id="reg-password"
                    type="password"
                    placeholder="Create password"
                    value={regPassword}
                    onChange={(e) => setRegPassword(e.target.value)}
                    minLength={6}
                    required
                  />
                </div>

                <div className="form-group">
                  <label htmlFor="reg-age">Age (optional)</label>
                  <input
                    id="reg-age"
                    type="number"
                    min="0"
                    placeholder="Enter age"
                    value={regAge}
                    onChange={(e) => setRegAge(e.target.value)}
                  />
                </div>

                <div className="form-group">
                  <label htmlFor="reg-role">Role</label>
                  <select
                    id="reg-role"
                    value={regRole}
                    onChange={(e) => setRegRole(e.target.value)}
                  >
                    <option value="student">Student</option>
                    <option value="admin">Admin</option>
                  </select>
                </div>

                <div className="form-group">
                  <label htmlFor="reg-image">Profile Image (optional)</label>
                  <input
                    id="reg-image"
                    type="file"
                    accept="image/*"
                    onChange={(e) => setRegImage(e.target.files[0] || null)}
                  />
                </div>

                <button className="create-btn" type="submit" disabled={loadingAction}>
                  {loadingAction ? "Registering..." : "Register"}
                </button>
              </form>
            )}
          </section>
        ) : (
          <>
            <section className="form-card">
              <div className="users-heading">
                <div>
                  <h2>Logged-In User</h2>
                  <p className="muted">Authenticated via HttpOnly JWT Cookie</p>
                </div>
                <button
                  type="button"
                  className="delete-btn"
                  onClick={handleLogout}
                  disabled={loadingAction}
                >
                  Logout
                </button>
              </div>

              <div className="profile-box">
                {currentUser.imageUrl && (
                  <img
                    src={currentUser.imageUrl}
                    alt={currentUser.name}
                    className="avatar"
                  />
                )}
                <div className="user-info">
                  <h3>{currentUser.name}</h3>
                  <p>Email: {currentUser.email}</p>
                  {currentUser.age !== undefined && <p>Age: {currentUser.age}</p>}
                  <span className={`role role-${currentUser.role}`}>
                    Role: {currentUser.role}
                  </span>
                </div>
              </div>
            </section>

            <section className="users-card">
              <h2>Protected Routes &amp; Role-Based Access Control</h2>
              <div className="action-row">
                <button
                  type="button"
                  className="refresh-btn"
                  onClick={handleCheckDashboard}
                >
                  Test Protected Dashboard (Student &amp; Admin)
                </button>
                <button
                  type="button"
                  className="refresh-btn"
                  onClick={handleCheckAdmin}
                >
                  Test Admin Route (Admin Only)
                </button>
                <button
                  type="button"
                  className="refresh-btn"
                  onClick={fetchAllUsers}
                >
                  Fetch All Users (Admin Only)
                </button>
              </div>

              {dashboardInfo && (
                <div className="result-box">
                  <strong>Dashboard Response:</strong> {dashboardInfo.message} (Access level:{" "}
                  <code>{dashboardInfo.accessLevel}</code>)
                </div>
              )}

              {adminInfo && (
                <div className="result-box">
                  <strong>Admin Panel Response:</strong> {adminInfo.message} — Total users:{" "}
                  {adminInfo.stats?.totalUsers} (Admins: {adminInfo.stats?.adminCount}, Students:{" "}
                  {adminInfo.stats?.studentCount})
                </div>
              )}
            </section>

            {currentUser.role === "admin" && (
              <section className="users-card">
                <div className="users-heading">
                  <h2>All Users (Admin View)</h2>
                  <button
                    type="button"
                    className="refresh-btn"
                    onClick={fetchAllUsers}
                  >
                    Refresh
                  </button>
                </div>

                {users.length === 0 ? (
                  <p className="empty">No users found.</p>
                ) : (
                  users.map((user) => (
                    <div className="user-item" key={user._id}>
                      <div className="user-info">
                        <h3>{user.name}</h3>
                        <p>Email: {user.email}</p>
                        {user.age !== undefined && <p>Age: {user.age}</p>}
                        <span className={`role role-${user.role}`}>{user.role}</span>
                      </div>

                      <button
                        type="button"
                        className="delete-btn"
                        disabled={user._id === currentUser._id}
                        title={
                          user._id === currentUser._id
                            ? "Cannot delete your own active account"
                            : "Delete user"
                        }
                        onClick={() => handleDeleteUser(user._id)}
                      >
                        {user._id === currentUser._id ? "Current Admin" : "Delete"}
                      </button>
                    </div>
                  ))
                )}
              </section>
            )}
          </>
        )}
      </main>
    </div>
  );
}

export default App;
