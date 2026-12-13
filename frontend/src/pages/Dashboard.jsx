import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../auth/AuthContext.js';

const Dashboard = () => {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  return (
    <div className="card">
      <h2>Welcome{user?.username ? `, ${user.username}` : ''}!</h2>
      <p>You are logged in.</p>
      <div className="actions">
        <Link to="/userdetails" className="button-link">
          View / edit profile
        </Link>
        <button type="button" onClick={handleLogout}>
          Logout
        </button>
      </div>
    </div>
  );
};

export default Dashboard;
