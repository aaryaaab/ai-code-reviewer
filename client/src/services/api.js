import axios from 'axios';

const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:3000/api';

export const reviewCode = async (code, language) => {
  try {
    const response = await axios.post(`${API_URL}/review`, { code, language });
    return response.data;
  } catch (error) {
    if (error.response && error.response.data) {
      throw new Error(error.response.data.error || 'Failed to review code');
    }
    throw new Error('Network error or server is unavailable');
  }
};
