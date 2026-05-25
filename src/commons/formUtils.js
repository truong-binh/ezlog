export const changeFormValues = (fieldValues, formName, change) => {
  Object.keys(fieldValues).forEach((el) => {
    change(formName, el, fieldValues[el]);
  });
};

export const changeEmptyFormValues = (fieldsName, formName, change) => {
  fieldsName.forEach((el) => {
    change(formName, el, null);
  });
};

export const getValidateFuncs = (condition, funcs, exFuncs) => {
  if (condition) {
    return [...funcs, ...exFuncs];
  } else {
    return funcs;
  }
};
