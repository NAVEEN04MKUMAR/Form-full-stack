import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import api, { getErrorMessage } from '../api.js';
import { useAuth } from '../auth/AuthContext.js';

const UserDetails = () => {
  const { logout, updateUser } = useAuth();
  const navigate = useNavigate();

  const [userInfo, setUserInfo] = useState({ email: '', username: '' });
  const [loading, setLoading] = useState(true);
  const [errorMessage, setErrorMessage] = useState('');
  const [successMessage, setSuccessMessage] = useState('');

  // An expired or invalid token means the session is over.
  const handleAuthError = (error) => {
    if (error?.response?.status === 401) {
      logout();
      navigate('/login', { replace: true });
      return true;
    }
    return false;
  };

  useEffect(() => {
    let active = true;
    api
      .get('/userdetails')
      .then(({ data }) => {
        if (active) setUserInfo({ email: data.email, username: data.username });
      })
      .catch((error) => {
        if (active && !handleAuthError(error)) {
          setErrorMessage(getErrorMessage(error, 'Failed to load user info'));
        }
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setUserInfo((prev) => ({ ...prev, [name]: value }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setErrorMessage('');
    setSuccessMessage('');
    try {
      const { data } = await api.put('/modifydetails', userInfo);
      updateUser({ id: data._id, username: data.username, email: data.email });
      setSuccessMessage('User details updated successfully');
    } catch (error) {
      if (!handleAuthError(error)) {
        setErrorMessage(getErrorMessage(error));
      }
    }
  };

  if (loading) {
    return <p>Loading...</p>;
  }

  return (
    <div className="card">
      <h2>Modify user details</h2>
      {errorMessage && <p className="error">{errorMessage}</p>}
      {successMessage && <p className="success">{successMessage}</p>}
      <form onSubmit={handleSubmit}>
        <label>
          Email
          <input type="email" name="email" value={userInfo.email} onChange={handleInputChange} required />
        </label>
        <label>
          Username
          <input
            type="text"
            name="username"
            value={userInfo.username}
            onChange={handleInputChange}
            required
          />
        </label>
        <button type="submit">Save changes</button>
      </form>
    </div>
  );
};

export default UserDetails;
