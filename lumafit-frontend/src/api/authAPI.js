import axios from 'axios';

const BASE = 'http://localhost:5000/api/auth';

export const registerAPI = async (name, email, password) => {
  const { data } = await axios.post(`${BASE}/register`, {
    name, email, password,
  });
  return data;
};

export const loginAPI = async (email, password) => {
  const { data } = await axios.post(`${BASE}/login`, {
    email, password,
  });
  return data;
};