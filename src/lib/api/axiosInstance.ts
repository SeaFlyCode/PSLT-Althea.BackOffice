import axios, { AxiosInstance, InternalAxiosRequestConfig } from 'axios';

const API_BASE_URL = 'https://api-pslt.matheovieilleville.fr/api/v1';

/**
 * Instance Axios configurée pour l'API Althea Systems
 * - Base URL : https://api-pslt.matheovieilleville.fr/api/v1
 * - Gestion automatique des tokens JWT
 * - Refresh token sur 401
 * - Interceptors pour authentification
 */
export const axiosInstance: AxiosInstance = axios.create({
  baseURL: API_BASE_URL,
  timeout: 10000,
});

/**
 * Request interceptor : ajouter le token JWT dans le header
 */
axiosInstance.interceptors.request.use(
  (config: InternalAxiosRequestConfig) => {
    if (typeof window !== 'undefined') {
      const accessToken = localStorage.getItem('accessToken');
      if (accessToken) {
        config.headers.Authorization = `Bearer ${accessToken}`;
      }
    }
    return config;
  },
  (error) => Promise.reject(error)
);

/**
 * Response interceptor : gérer 401 et autres erreurs
 * - Si 401 : tenter refresh token
 * - Si refresh échoue : logout
 * - Si autre erreur : rejeter
 */
axiosInstance.interceptors.response.use(
  (response) => response,
  async (error) => {
    const originalRequest = error.config;

    // Éviter boucles infinies
    if (error.response?.status === 401 && !originalRequest._retry) {
      originalRequest._retry = true;

      if (typeof window !== 'undefined') {
        const refreshToken = localStorage.getItem('refreshToken');

        if (refreshToken) {
          try {
            // Appeler refresh-token avec une instance Axios sans interceptor
            const { data } = await axios.post(`${API_BASE_URL}/auth/refresh-token`, {
              refreshToken,
            });

            // Stocker nouveaux tokens
            localStorage.setItem('accessToken', data.data.accessToken);
            localStorage.setItem('refreshToken', data.data.refreshToken);

            // Ajouter nouveau token à la requête originale
            originalRequest.headers.Authorization = `Bearer ${data.data.accessToken}`;

            // Rejouer la requête originale
            return axiosInstance(originalRequest);
          } catch (refreshError) {
            // Refresh échoué → logout
            localStorage.removeItem('accessToken');
            localStorage.removeItem('refreshToken');

            // Rediriger vers /login si on est en client-side
            if (typeof window !== 'undefined') {
              window.location.href = '/login';
            }

            return Promise.reject(refreshError);
          }
        } else {
          // Pas de refreshToken → logout
          localStorage.removeItem('accessToken');
          if (typeof window !== 'undefined') {
            window.location.href = '/login';
          }
        }
      }
    }

    return Promise.reject(error);
  }
);

export default axiosInstance;
