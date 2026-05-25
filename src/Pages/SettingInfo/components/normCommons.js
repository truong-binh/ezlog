const keyNotParentheses = [',', '-', '+', '/', '*'];

export const checkInputParenthesesFirst = (typeInput, keyBefore, key, norm, data) => {
  const parentheses = ['('];
  const checkHasParentheses = parentheses.includes(key);
  if (norm.length > 0) {
    return checkInputCaculatorKey(typeInput, keyBefore, key, data);
  } else {
    return checkHasParentheses ? true : false;
  }
};

const checkKeyInput = (key, keyBefore) => {
  if (keyBefore === '(') {
    return false;
  } else if (keyBefore === ')') {
    if (keyNotParentheses.includes(key)) {
      return true;
    } else {
      return false;
    }
  } else {
    if (key === '(') {
      return true;
    } else {
      return false;
    }
  }
};

export const checkInputCaculatorKey = (typeInput, keyBefore, key, data) => {
  if (typeInput === 'caculator') {
    return checkKeyInput(key, keyBefore);
  } else {
    if (keyNotParentheses.includes(key)) {
      return true;
    } else if (key === ')') {
      return checkCloseParentheses(data);
    }
    return false;
  }
};

const checkCloseParentheses = (data) => {
  const dataCopied = [...data];
  const lenghtParenthesesOpen = dataCopied.filter((el) => {
    return el === '(';
  }).length;
  const lenghtParenthesesClose = dataCopied.filter((el) => {
    return el === ')';
  }).length;
  if (lenghtParenthesesOpen > 0) {
    if (lenghtParenthesesOpen > lenghtParenthesesClose) {
      return true;
    } else {
      return false;
    }
  } else {
    return false;
  }
};
