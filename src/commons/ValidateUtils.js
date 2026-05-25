import { numberOf } from './MathUtils';
import { isNullOrEmpty } from './utils';

export const isEmpty = (value) => {
  return !value || value === '';
};

export const maxLength = (max) => (value) => {
  return value.length < max;
};

export const minLength = (min) => (value) => {
  return value.length >= min;
};

export const maxValue = (max) => (value) => {
  return value < max;
};

export const minValue = (min) => (value) => {
  return value >= min;
};

export const containsAlphanumberic = (value) => {
  const pattern = /^\w+[.]*\d+$/g;
  return pattern.test(value);
};

export const hasContainsAlphanumberic = (value) => {
  const valueContainsAlphanumberic = containsAlphanumberic(value);
  return valueContainsAlphanumberic ? undefined : 'Sai định dạng. Đinh dạng đúng: EX.01, EX01';
};

export const required = (field) => (value) => {
  if (isNullOrEmpty(value)) {
    return `Vui lòng không để trống trường này`;
  } else {
    return undefined;
  }
};
export const isNumber = (field) => (value) =>
  value && isNaN(Number(value)) ? `Yêu cầu nhập dữ liệu là số cho trường ${field}` : undefined;
export const hasMinValue = (field, min) => (value) =>
  value && numberOf(value) < min ? `Giá trị nhỏ nhất trường ${field} là ${min}` : undefined;
export const hasMaxValue = (field, max) => (value) =>
  value && numberOf(value) > max ? `Giá trị lớn nhất trường ${field} là ${max}` : undefined;
export const isInRangeValue = (field, min, max) => (value) =>
  value && (value > max || value < min) ? `Trường ${field} giá trị phải nằm từ ${min} đến ${max}` : undefined;
export const hasMinLength = (field, min) => (value) =>
  value && value.length < min ? `Không nhập ít hơn ${min} ký tự` : undefined;
export const hasMaxLength = (field, max) => (value) => {
  return value && value.toString().length > max ? `Không nhập quá ${max} kí tự` : undefined;
};
export const hasGreaterValue = (field, min) => (value) =>
  value && value <= min ? `Phải nhập số lớn hơn ${min}` : undefined;

export const isInRangeLength = (field, min, max) => (value) =>
  value && value.length < min ? `Không nhập ít hơn ${min} ký tự và không nhập quá ${max} kí tự` : undefined;

function getValue(values, fieldName) {
  const fields = fieldName.split('.');
  const length = fields.length;
  let result = values;
  for (let i = 0; i < length; i++) {
    result = result[fields[i]];
    if (!result && i < length - 1) {
      result = undefined;
      break;
    } else if (typeof result !== 'object') {
      break;
    }
  }
  return result;
}

export function validateFields(values, fieldNames, funcs, errors) {
  fieldNames.forEach((fieldName) => validateField(values, fieldName, funcs, errors));
}

export function validateField(values, fieldName, funcs, errors) {
  const fieldValue = getValue(values, fieldName);
  const message = funcs.reduce((acc, func) => (acc === undefined ? func(fieldValue, values) : acc), undefined);
  if (message) {
    errors[fieldName] = {
      message: message
    };
  }
}

export function convertDateTime(dateTime) {
  if (!dateTime) return dateTime;
  let date = new Date(dateTime);
  date = date.toLocaleString('en-GB', { hour12: false });
  return date;
}

export const EMAIL_REGEX = /^[\w-.]+@([\w-]+\.)+[\w-]{2,4}$/i;

export function doEmailHasCorrectFormat(email) {
  if (email === null) return true;
  const normalizedEmail = email?.trim();
  const matched = EMAIL_REGEX.test(normalizedEmail);
  return matched;
}

export const validateEmails = (field, max) => (emails) => {
  if (!emails) return undefined;
  let result = undefined;
  for (let i = 0, length = emails.length; i < length; i++) {
    const email = emails[i];
    const emailIsValidFormat = doEmailHasCorrectFormat(email);
    if (!emailIsValidFormat) {
      result = `Trường ${field} (${email}) không đúng định dạng`;
      break;
    }
  }
  if (!result) {
    const emailHasGreaterMaxLength = hasMaxLength(field, max)(emails.toString());
    if (emailHasGreaterMaxLength) {
      result = emailHasGreaterMaxLength;
    }
  }
  return result;
};

export function doPhoneNumberHasCorrectFormat(phoneNumber) {
  if (phoneNumber === null) return true;
  else if (!phoneNumber) return false;
  const normalizedPhoneNumber = phoneNumber.replaceAll(/[,()\s-]/g, '');
  const phoneNumberStartWithZero = normalizedPhoneNumber.startsWith('0');
  const phoneNumberStartWithRegionCode = normalizedPhoneNumber.startsWith('+');
  let result = false;
  if (phoneNumberStartWithZero && (normalizedPhoneNumber.length === 10 || normalizedPhoneNumber.length === 11)) {
    result = true;
  } else if (phoneNumberStartWithRegionCode && normalizedPhoneNumber.length === 12) {
    result = true;
  }
  return result;
}

export function formatPhoneNumber(phoneNumber) {
  const phoneNumberStartWithZero = phoneNumber.startsWith('0');
  const phoneNumberStartWithRegionCode = phoneNumber.startsWith('+');
  let formatedPhoneNumber = '';
  if (phoneNumberStartWithZero) {
    formatedPhoneNumber = formatPhoneNumberStartsWithZero(phoneNumber);
  } else if (phoneNumberStartWithRegionCode) {
    formatedPhoneNumber = formatPhoneNumberStartsWithRegionCode(phoneNumber);
  } else {
    formatedPhoneNumber = formatPhoneNumberInOtherFormat(phoneNumber);
  }
  return formatedPhoneNumber;
}

function formatPhoneNumberInOtherFormat(phoneNumber) {
  let convertedPhoneNumber = phoneNumber;
  if (convertedPhoneNumber.length >= 9) {
    convertedPhoneNumber = convertedPhoneNumber.replace(/^(\d\d)(\d{3})(\d{4})(.*)/, '($1) $2-$3 $4');
  } else if (convertedPhoneNumber.length >= 5) {
    convertedPhoneNumber = convertedPhoneNumber.replace(/^(\d\d)(\d{3})(.*)/, '($1) $2-$3');
  } else if (convertedPhoneNumber.length >= 2) {
    convertedPhoneNumber = convertedPhoneNumber.replace(/^(\d\d)(.*)/, '($1) $2');
  }
  return convertedPhoneNumber;
}

function formatPhoneNumberStartsWithZero(phoneNumber) {
  let convertedPhoneNumber = phoneNumber.replace(/^0/, '');
  if (convertedPhoneNumber.length >= 9) {
    convertedPhoneNumber = convertedPhoneNumber.replace(/^(\d\d)(\d{3})(\d{4})(.*)/, '(0$1) $2-$3 $4');
  } else if (convertedPhoneNumber.length >= 5) {
    convertedPhoneNumber = convertedPhoneNumber.replace(/^(\d\d)(\d{3})(.*)/, '(0$1) $2-$3');
  } else if (convertedPhoneNumber.length >= 2) {
    convertedPhoneNumber = convertedPhoneNumber.replace(/^(\d\d)(.*)/, '(0$1) $2');
  } else {
    convertedPhoneNumber = phoneNumber;
  }

  return convertedPhoneNumber;
}

function formatPhoneNumberStartsWithRegionCode(phoneNumber) {
  let convertedPhoneNumber = phoneNumber.replace(/^\+/, '');
  if (convertedPhoneNumber.length >= 11) {
    convertedPhoneNumber = convertedPhoneNumber.replace(/^(\d\d\d\d)(\d{3})(\d{4})(.*)/, '(+$1) $2-$3 $4');
  } else if (convertedPhoneNumber.length >= 7) {
    convertedPhoneNumber = convertedPhoneNumber.replace(/^(\d\d\d\d)(\d{3})(.*)/, '(+$1) $2-$3');
  } else if (convertedPhoneNumber.length >= 4) {
    convertedPhoneNumber = convertedPhoneNumber.replace(/^(\d\d\d\d)(.*)/, '(+$1) $2');
  } else {
    convertedPhoneNumber = phoneNumber;
  }
  return convertedPhoneNumber;
}

export const validatePhoneNumbers = (field, max) => (phoneNumbers) => {
  if (!phoneNumbers) return undefined;
  let result = undefined;
  for (let i = 0, length = phoneNumbers.length; i < length; i++) {
    const phoneNumber = phoneNumbers[i];
    const phoneNumberIsValidFormat = doPhoneNumberHasCorrectFormat(phoneNumber);
    if (!phoneNumberIsValidFormat) {
      result = `Trường ${field} (${phoneNumber}) không đúng định dạng`;
      break;
    }
  }
  if (!result) {
    const phoneNumberHasGreaterMaxLength = hasMaxLength(field, max)(phoneNumbers.toString());
    if (phoneNumberHasGreaterMaxLength) {
      result = phoneNumberHasGreaterMaxLength;
    }
  }
  return result;
};

export function trimSpaceAndSpecialCharacter(value) {
  if (!value) return value;
  const result = value.replaceAll(/[\s!@#$%^&*=`\~\+\-\.\,;:"'<>?()|{}[\]\\/]/g, '');
  return result.toUpperCase();
}

export function trimSpaceAndSpecialCharacterForUserName(value) {
  if (!value) return value;
  const result = value.replaceAll(/[\s!@#$%^&*=`\~\+\,;:"'<>?()|{}[\]\\/]/g, '');
  return result;
}

function excuteFormulas(func) {
  let test = 0;
  let testResult = '';
  try {
    let result = eval(test + '' + func + '');
    if (result === true || result === false) {
      testResult = true;
    } else {
      testResult = false;
    }
  } catch (e) {
    if (e instanceof SyntaxError) {
      console.log(e.message);
      testResult = false;
    }
  }
  return testResult;
}

export function checkValidContentFormulas(value) {
  const test = excuteFormulas(value);
  return test;
}

export const validateFormulas = (field, max) => (formulas) => {
  if (!formulas) return undefined;
  let result = undefined;
  for (let i = 0, length = formulas.length; i < length; i++) {
    const item = formulas[i];
    const formulasInvalidSystax = checkValidContentFormulas(item);
    if (!formulasInvalidSystax) {
      result = `Trường ${field} (${item}) không đúng định dạng`;
      break;
    }
  }
  // if (!result) {
  //   const phoneNumberHasGreaterMaxLength = hasMaxLength(field, max)(phoneNumbers.toString());
  //   if (phoneNumberHasGreaterMaxLength) {
  //     result = phoneNumberHasGreaterMaxLength;
  //   }
  // }
  return result;
};

export const hasMaxLengthTagInput = (field, max) => (value) => {
  return value && value.length > max ? `Bạn không được nhập quá ${max} phần tử` : undefined;
};

export const hasMaxLengthPerTag = (field, max) => (value) => {
  let check = !value || !Array.isArray(value);
  if (check) {
    return undefined;
  }
  let index = value.findIndex((item) => item.length > max);
  return index !== -1 ? `${field} ${value[index]} đã vượt quá ${max} kí tự` : undefined;
};
