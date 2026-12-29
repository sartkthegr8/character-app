const KEY = "characterAppDB";
export const db = {
  load(seed) {
    try {
      return JSON.parse(localStorage.getItem(KEY)) || seed;
    } catch (e) {
      return seed;
    }
  },
  save(data) {
    localStorage.setItem(KEY, JSON.stringify(data));
  },
  account() {
    try {
      return JSON.parse(localStorage.getItem("characterAppAccount"));
    } catch (e) {
      return null;
    }
  },
  setAccount(a) {
    localStorage.setItem("characterAppAccount", JSON.stringify(a));
  },
};
