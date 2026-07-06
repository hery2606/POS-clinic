import axios from "axios";

let inMemoryWarehouseToken: string | null = null;
const getWarehouseBaseUrl = () => '/proxy/warehouse';

export const warehouseClient = axios.create({
  baseURL: getWarehouseBaseUrl(),
  headers: { "Content-Type": "application/json" },
});

warehouseClient.interceptors.request.use(
  async (config) => {
    let token = inMemoryWarehouseToken;
    if (!token) {
      await initializeWarehouseAuth();
      token = inMemoryWarehouseToken;
    }
    if (token && config.headers) config.headers.Authorization = `Bearer ${token}`;
    return config;
  },
  (error) => Promise.reject(error)
);

let isWarehouseRefreshing = false;
let warehouseRefreshSubscribers: ((token: string) => void)[] = [];
const onWarehouseRefreshed = (token: string) => {
  warehouseRefreshSubscribers.forEach((cb) => cb(token));
  warehouseRefreshSubscribers = [];
};

warehouseClient.interceptors.response.use(
  (response) => response,
  async (error) => {
    const originalRequest = error.config;
    if (error.response?.status === 401 && originalRequest && !originalRequest._retry) {
      originalRequest._retry = true;
      if (!isWarehouseRefreshing) {
        isWarehouseRefreshing = true;
        inMemoryWarehouseToken = null;
        try {
          await initializeWarehouseAuth();
          onWarehouseRefreshed(inMemoryWarehouseToken || '');
        } catch {
          onWarehouseRefreshed('');
        } finally {
          isWarehouseRefreshing = false;
        }
      }
      return new Promise((resolve, reject) => {
        warehouseRefreshSubscribers.push((token: string) => {
          if (token) {
            originalRequest.headers.Authorization = `Bearer ${token}`;
            resolve(warehouseClient(originalRequest));
          } else {
            reject(error);
          }
        });
      });
    }
    return Promise.reject(error);
  }
);

export async function loginWarehouseAdmin() {
  const response = import.meta.env.DEV
    ? await axios.post(`${getWarehouseBaseUrl()}/api/v1/auth/login`, {
        email: import.meta.env.WAREHOUSE_ADMIN_EMAIL,
        password: import.meta.env.WAREHOUSE_ADMIN_PASSWORD,
      })
    : await axios.post("/api/warehouseLogin");
  
  return response.data?.accessToken || null;
}

let warehouseAuthPromise: Promise<void> | null = null;

export async function initializeWarehouseAuth() {
  if (inMemoryWarehouseToken) return;
  if (warehouseAuthPromise) return warehouseAuthPromise;

  warehouseAuthPromise = (async () => {
    try {
      const response = import.meta.env.DEV
        ? await axios.post(`${getWarehouseBaseUrl()}/api/v1/auth/login`, {
            email: import.meta.env.WAREHOUSE_ADMIN_EMAIL,
            password: import.meta.env.WAREHOUSE_ADMIN_PASSWORD,
          })
        : await axios.post("/api/warehouseLogin");

      const token = response.data?.accessToken;
      if (token) inMemoryWarehouseToken = token;
    } catch {
      // ponytail: silent fail, upstream will catch it
    } finally {
      warehouseAuthPromise = null;
    }
  })();

  return warehouseAuthPromise;
}