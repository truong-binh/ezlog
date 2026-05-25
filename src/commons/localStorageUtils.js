export const setLocalStorageItem = (name, value) => {
  localStorage.setItem(name, value);
};

export const getLocalStorageItem = (name) => {
  if (!name) return null;
  return localStorage.getItem(name);
};

export const deleteLocalStorageItem = (name) => {
  localStorage.removeItem(name);
};

export const removeAllLocalStorage = () => localStorage.clear();
