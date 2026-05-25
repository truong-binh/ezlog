import React, { useEffect, useState } from 'react';
import ContentEditable from 'react-contenteditable';
import { connect } from 'react-redux';
import {
  actionTruckingFeeUpdatePayment,
  actionUpdateAddingTruckingFee,
  actionUpdateTruckingFee
} from 'actions/truckingfee';
import { convertToNumber } from 'commons/formatedNumber';
import { formatNumberToReadableString, numberOf } from 'commons/MathUtils';
import { checkValidateString, checkValueField } from 'commons/ValidateEditable';

import { Kms } from './TransportCostFormContainer';

function InputTable(props) {
  const htmlDefault = props.value ? props.value.toString() : '0';
  useEffect(() => {
    setHtmlValue(htmlDefault ?? '');
  }, [props.value]);
  const [error, setError] = useState(undefined);
  const [htmlValue, setHtmlValue] = useState('');
  const handleValidate = (value, type, fieldName) => {
    let isCurrency = true;
    switch (type) {
      case 'price':
        return checkValueField(value, 12, isCurrency);
      case 'Currency':
        return checkValueField(value, 12, isCurrency);
      case 'number':
        isCurrency = false;
        return checkValueField(value, 6, isCurrency);
      case 'Note':
        return checkValidateString(value, 100, false);
      default:
        return null;
    }
  };
  const handleValidateOutOfRangeCondition = (value) => {
    const payload = { ...props.payload, [props.fieldName]: convertToNumber(value) };
    const totalKm = Kms.reduce((sum, km) => (payload[km.label] !== null ? sum + (numberOf(km.value) || 0) : sum), 0);
    const condition = payload.ToDistance ? payload.ToDistance : payload.FromDistance ? payload.FromDistance : null;
    const isValid = condition ? totalKm > condition : undefined;
    return isValid ? 'Vượt quá điều kiện' : undefined;
  };
  const handleChange = (evt) => {
    let value = props.type === 'number' ? evt.target.value : numberOf(evt.target.value);
    let error =
      handleValidate(evt.target.value, props.type, props.fieldName) ||
      handleValidateOutOfRangeCondition(evt.target.value);
    const valueString = props.type === 'number' ? value.toString() : formatNumberToReadableString(value);
    setHtmlValue(valueString ?? '');
    setError(error);
  };
  const handleSubmit = (e) => {
    setIsFocus(false);
    if (e.target.textContent === htmlDefault) return;
    if (error) return;
    const payload = { ...props.payload, [props.fieldName]: convertToNumber(e.target.textContent) };
    props.handleSubmit(payload);
  };
  const heightDiv = !error ? '100%' : 'calc(100% - 40px)';
  const [isFocus, setIsFocus] = useState(false);
  const fontSize = isFocus ? 25 : 14;
  return (
    <>
      <ContentEditable
        html={htmlValue}
        className={!props.disabled ? `edit-content` : 'edit-content-disable'}
        onChange={(e) => handleChange(e)}
        onBlur={(e) => handleSubmit(e)}
        style={fontSize ? { fontSize: fontSize, height: heightDiv } : { height: heightDiv }}
        onFocus={() => setIsFocus(true)}
        disabled={props.disabled}
      />
      <div>{error ? <span className="error">{error}</span> : null}</div>
    </>
  );
}
const mapStateToProps = (state) => ({
  // ...state,
});

export default connect(mapStateToProps, {
  updateTruckingFee: actionUpdateTruckingFee,
  updateAddingTruckingFee: actionUpdateAddingTruckingFee,
  updatePaymentTruckingFee: actionTruckingFeeUpdatePayment
})(InputTable);
