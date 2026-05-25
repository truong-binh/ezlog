import React from 'react';
import { fommatCurrency, showValidateMessage } from 'commons/ValidateEditable';
import InputTable from 'views/ContentEdit/InputTable';

import './style.css';
export const TYPE_NUMBER = 'number';
export const TYPE_PRICE = 'price';
export const TYPE_TEXT = 'text';
export const validateNumberFieldFuncs = ['validateNumber', 'validateMaxLength'];
export const maxLengthNumberField = 15;
export const maxLengthTextField = 250;
export const stylesField = '';
export const passParamsFuncsTypeNumber = [maxLengthNumberField, validateNumberFieldFuncs];
const validateTextFieldFuncs = ['checkIsHtml'];
export const passParamsFuncsTypeText = [maxLengthTextField, validateTextFieldFuncs];

//TODO: render commons field input ediable
export function renderFieldEditContent(
  item,
  index,
  fieldName,
  onChangeFunc,
  checkValidateFuncs,
  type,
  styles,
  isDisable,
  isAcceptNegative,
  unionFeeMode
) {
  const validateMessage = showValidateMessage(item, fieldName);
  let value = Math.round(item[`${fieldName}`]);
  if (fieldName === 'TradeUnionFee' && unionFeeMode === '0') {
    value = 0;
  }
  if (fieldName === 'Allowance') {
    const isHaveAllowance = item.Allowance !== null && item.Allowance > 0;
    value = isHaveAllowance ? item.Allowance : item.EmployeeInfo.Allowance || 0;
  }
  const lengthValidate = checkValidateFuncs[0];
  const validateFuncs = checkValidateFuncs[1];
  const valueWithTypeIsNumber = value && fommatCurrency(value) ? fommatCurrency(value) : value;
  const valueContent = type !== TYPE_TEXT ? valueWithTypeIsNumber : item[`${fieldName}`];
  //   console.log('valueContent', valueContent);
  return (
    <React.Fragment>
      {/* <ContentEditable
        id={`${fieldName}${index}`}
        html={valueContent}
        onChange={(e) => onChangeFunc(e, fieldName, index, lengthValidate, validateFuncs, type, item, isAcceptNegative)}
        className={styles ? `${styles} cus-editable-input` : ''}
        disabled={isDisable}
      /> */}
      <InputTable
        value={valueContent}
        fieldName={fieldName}
        type={type}
        item={item}
        handleSubmit={(payload) =>
          onChangeFunc(
            payload[`${fieldName}`],
            fieldName,
            index,
            lengthValidate,
            validateFuncs,
            type,
            item,
            isAcceptNegative
          )
        }
        className={styles ? `${styles} cus-editable-input` : ''}
        isAcceptNegative={true}
        disabled={isDisable}
      />
      <span className="text-danger" style={{ fontSize: '7', fontStyle: 'italic' }}>
        {validateMessage}
      </span>
    </React.Fragment>
  );
}

export function fakeData() {
  return (
    <React.Fragment>
      <span style={{ fontSize: '7', fontWeight: 'bold' }}>
        0
      </span>
    </React.Fragment>
  )
}
