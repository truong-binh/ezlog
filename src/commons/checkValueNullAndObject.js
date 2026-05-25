export function checkValueNull(value) {
    if (value === null || value === undefined) {
      return true;
    }
    return false;
  }

  export function checkObject(val) {
    if (val === null || val === undefined) {
      return false;
    }
    return typeof val === "object";
  }
