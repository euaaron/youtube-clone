export const qs = (selector, root = document) => root.querySelector(selector);
export const qsa = (selector, root = document) => Array.from(root.querySelectorAll(selector));

export const setText = (element, text) => {
  if (element) element.textContent = text ?? '';
};

export const createEl = (tag, attrs = {}) => {
  const element = document.createElement(tag);
  Object.entries(attrs).forEach(([key, value]) => {
    if (key in element) {
      // @ts-ignore runtime assignment
      element[key] = value;
    } else {
      element.setAttribute(key, String(value));
    }
  });
  return element;
};
