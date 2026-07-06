import axios from "axios";

let inMemoryRmeToken: string | null = null;
const getRmeBaseUrl = () => '/proxy/rme';

export const rmeClient = axios.create({
  baseURL: getRmeBaseUrl(),
  headers: { "Content-Type": "application/json" },
});

rmeClient.interceptors.request.use(
  async (config) => {
    let token = inMemoryRmeToken;
    if (!token) {
      await initializeRmeAuth();
      token = inMemoryRmeToken;
    }
    if (token && config.headers) config.headers.Authorization = `Bearer ${token}`;
    return config;
  },
  (error) => Promise.reject(error)
);

let isRmeRefreshing = false;
let rmeRefreshSubscribers: ((token: string) => void)[] = [];
const onRmeRefreshed = (token: string) => {
  rmeRefreshSubscribers.forEach((cb) => cb(token));
  rmeRefreshSubscribers = [];
};

rmeClient.interceptors.response.use(
  (response) => response,
  async (error) => {
    const originalRequest = error.config;
    if (error.response?.status === 401 && originalRequest && !originalRequest._retry) {
      originalRequest._retry = true;
      if (!isRmeRefreshing) {
        isRmeRefreshing = true;
        inMemoryRmeToken = null;
        try {
          await initializeRmeAuth();
          onRmeRefreshed(inMemoryRmeToken || '');
        } catch {
          onRmeRefreshed('');
        } finally {
          isRmeRefreshing = false;
        }
      }
      return new Promise((resolve, reject) => {
        rmeRefreshSubscribers.push((token: string) => {
          if (token) {
            originalRequest.headers.Authorization = `Bearer ${token}`;
            resolve(rmeClient(originalRequest));
          } else {
            reject(error);
          }
        });
      });
    }
    return Promise.reject(error);
  }
);

let rmeAuthPromise: Promise<void> | null = null;

export async function initializeRmeAuth() {
  if (inMemoryRmeToken) return;
  if (rmeAuthPromise) return rmeAuthPromise;

  rmeAuthPromise = (async () => {
    try {
      const response = import.meta.env.DEV 
        ? await axios.post(`${getRmeBaseUrl()}/api/v1/auth/login`, {
            identifier: import.meta.env.RME_ADMIN_EMAIL, 
            password: import.meta.env.RME_ADMIN_PASSWORD,
          })
        : await axios.post("/api/rmeLogin");

      const token = response.data?.data?.accessToken;
      if (token) inMemoryRmeToken = token;
    } catch {
      // ponytail: silent fail, upstream will catch it
    } finally {
      rmeAuthPromise = null;
    }
  })();

  return rmeAuthPromise;
}