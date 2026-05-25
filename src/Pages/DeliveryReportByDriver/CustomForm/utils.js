import React from 'react';
import ContentEditable from 'react-contenteditable';
import { addProperty } from 'commons/columnTreeUtils';
import { fommatCurrency, showValidateMessage } from 'commons/ValidateEditable';

const fieldTypeIsString = ['CustomerName', 'Content', 'Description'];
const TYPE_NUMBER = 'number';
const validateNumberFieldFuncs = ['validateNumber', 'validateMaxLength'];
const maxLengthNumberField = 15;
const stylesField = '';
const passParamsFuncsTypeNumber = [maxLengthNumberField, validateNumberFieldFuncs];

export const findIndexColumnsInArray = (columns, columnName) => {
  if (columns && columns.length === 0) return 0;
  const indexColumn = columns.findIndex((item) => {
    return item.ColumnName === columnName;
  });
  return indexColumn;
};

export const countColumns = (index, columns) => {
  if (columns && columns.length === 0) return [];
  const columnsCopied = [...columns];
  columnsCopied.splice(0, index);
  return columnsCopied.length;
};

export function preprocessingReportsForDetailChargeControlReport(
  reports,
  pagination,
  search,
  onChangeFunc,
  onDeleteFunc,
  createDataMiningReportFunc
) {
  if (reports && reports.length === 0) return [];
  const result = reports.map((item, i) => {
    return {
      ...item,
      Repair: renderFieldEditContent(
        item,
        i,
        'Repair',
        onChangeFunc,
        passParamsFuncsTypeNumber,
        TYPE_NUMBER,
        stylesField,
        false
      ),
      OutTransportFee: renderFieldEditContent(
        item,
        i,
        'OutTransportFee',
        onChangeFunc,
        passParamsFuncsTypeNumber,
        TYPE_NUMBER,
        stylesField,
        false
      ),
      LossNum: renderFieldEditContent(
        item,
        i,
        'LossNum',
        onChangeFunc,
        passParamsFuncsTypeNumber,
        TYPE_NUMBER,
        stylesField,
        false
      ),
      LossPercent: renderFieldEditContent(
        item,
        i,
        'LossPercent',
        onChangeFunc,
        passParamsFuncsTypeNumber,
        TYPE_NUMBER,
        stylesField,
        false
      )
    };
  });

  return result;
}

export const getNumber = (value) => {
  if (value) {
    return value;
  } else {
    if (value === 0) {
      return value;
    } else {
      return '';
    }
  }
};

export function checkAddPropertiesColumns(columns, customSetting) {
  const result = customSetting ? addProperty(columns, customSetting) : columns;
  return result;
}

//TODO: render commons field input ediable
function renderFieldEditContent(item, index, fieldName, onChangeFunc, checkValidateFuncs, type, styles, isDisable) {
  const validateMessage = showValidateMessage(item, fieldName);
  const value = item[`${fieldName}`];
  const lengthValidate = checkValidateFuncs[0];
  const validateFuncs = checkValidateFuncs[1];
  const isTypeString = fieldTypeIsString.includes(fieldName);
  const valueWithTypeIsString = value ? value + '' : '';
  const valueWithTypeIsNumber = value ? fommatCurrency(value) + '' : '';
  const valueContent = isTypeString ? valueWithTypeIsString : valueWithTypeIsNumber;
  //   console.log('valueContent', valueContent);
  return (
    <React.Fragment>
      <ContentEditable
        id={`${fieldName}${index}`}
        html={valueContent}
        onChange={(e) => onChangeFunc(e, fieldName, index, lengthValidate, validateFuncs, type, item)}
        className={styles ? `${styles} cus-editable-input` : 'cus-editable-input'}
        disabled={isDisable}
        // //   onKeyUp={(e) => this.onKeyUpField(el.Id, "Note", e)}
        // onKeyDown={(e) => this.handelOnPress(e, i, type, 'Note')}
      />
      <span className="text-danger" style={{ fontSize: '7', fontStyle: 'italic' }}>
        {validateMessage}
      </span>
    </React.Fragment>
  );
}
