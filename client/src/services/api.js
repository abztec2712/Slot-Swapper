import axios from 'axios';

const api = axios.create({
    baseURL: '/api', // The proxy will handle this
});

/* This is an interceptor. It will run before every request.
  It checks if a user token is in localStorage and adds it
  to the headers if it exists.
*/
api.interceptors.request.use(config => {
    const userInfo = JSON.parse(localStorage.getItem('userInfo'));
    
    if (userInfo && userInfo.token) {
        config.headers.Authorization = `Bearer ${userInfo.token}`; // 
    }
    return config;
});

export default api;