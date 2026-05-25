import React, { useEffect, useState } from 'react';
import ContentEditable from 'react-contenteditable';
import { connect, useDispatch } from 'react-redux';
import { toast } from 'react-toastify';
import {
  actionTruckingFeeUpdatePayment,
  actionUpdateAddingTruckingFeeTruckingFee,
  actionUpdateTruckingFeeTruckingFee,
  updateAddingTruckingFeeRaw
} from 'actions/truckingfee';
import { formatNumberToReadableString } from 'commons/MathUtils';
import { numberOf } from 'commons/MathUtils';
import { checkValidateString, checkValueField } from 'commons/ValidateEditable';
import { TIME_SHOW_ALERT_MESS, TYPE_OF_EDIT_TRUCKING_FEE } from 'const/common';

import { preSubmitDetailTransportCost, preSubmitTransportPlanCost } from './utils';

import 'Pages/TransportPlanCostTruckingFee/style.css';

const listFieldUpdatePayment = [
  'LiftOnPayment',
  'LiftOffPayment',
  'LawPayment',
  'IncurredPayment',
  'OtherPayment',
  'AdvancesPaidByCustomers'
];

const listFieldAllowNegative = ['AdditionalOil', 'TyreFee', 'IncurredPayment', 'DiscountMoney'];

function InputTable(props) {
  const htmlDefault = props.type === 'text' ? props.value : props.value ? props.value.toString() : '0';
  useEffect(() => {
    setHtmlValue(htmlDefault ?? '');
  }, [props.value]);
  const [error, setError] = useState();
  const [htmlValue, setHtmlValue] = useState('');
  const dispatch = useDispatch();
  const handleValidate = (value, type, fieldName) => {
    let isCurrency = true;
    switch (type) {
      case 'price':
        if (listFieldAllowNegative.includes(fieldName)) {
          const isAcceptNegative = true;
          return checkValueField(value, 12, isCurrency, isAcceptNegative);
        }
        return checkValueField(value, 12, isCurrency);
      case 'Currency':
        if (listFieldAllowNegative.includes(fieldName)) {
          const isAcceptNegative = true;
          return checkValueField(value, 12, isCurrency, isAcceptNegative);
        }
        return checkValueField(value, 12, isCurrency);
      case 'number':
        isCurrency = false;
        if (fieldName === 'OverTime') {
          return checkValueField(value, 3, isCurrency);
        }
        if (listFieldAllowNegative.includes(fieldName)) {
          const isAcceptNegative = true;
          return checkValueField(value, 3, isCurrency, isAcceptNegative);
        }
        return checkValueField(value, 6, isCurrency);
      case 'Note':
        return checkValidateString(value, 100, false);
      default:
        return null;
    }
  };
  const handleChange = (evt) => {
    let value = props.type === 'number' || props.type === 'text' ? evt.target.value : numberOf(evt.target.value);
    let error = handleValidate(evt.target.value, props.type, props.fieldName);
    const valueString =
      props.type === 'number' || props.type === 'text' ? value.toString() : formatNumberToReadableString(value);
    setHtmlValue(valueString ?? '');
    setError(error);
  };

  const handleSubmit = (e) => {
    setIsFocus(false);
    // if (e.target.textContent === htmlDefault) return;
    if (error) return;
    const value = props.type === 'text' ? e.target.textContent : numberOf(e.target.textContent);
    let payload = props.item;
    const fieldName = props.fieldName;
    payload[fieldName] = value;
    //On edit RealTransportFeePrice, set ContractTransportFeePrice = RealTransportFeePrice if ContractTransportFeePrice = 0
    if (fieldName == 'RealTransportFeePrice') {
      payload.ContractTransportFeePrice = payload.ContractTransportFeePrice
        ? payload.ContractTransportFeePrice ?? 0
        : value;
    }
    // CalculateByWeight = 3: Theo 97% khối lượng chở
    if (fieldName == 'ReceiveWeight' && payload.CalculateByWeight == 3) {
      payload.DeliveryWeight = Math.round(((value * 97) / 100) * 100) / 100;
    }

    if (!props.isDetail) {
      payload.ScreenSetting = props.originalSettings;
      const actionPayload = preSubmitTransportPlanCost(payload, fieldName);
      if (listFieldUpdatePayment.some((item) => props.fieldName === item)) {
        props
          .updatePaymentTruckingFee({ ...actionPayload, ChangesType: TYPE_OF_EDIT_TRUCKING_FEE.FROM_INPUT })
          .then((res) => {
            props.handleSearchFuncs();
            toast.info('Cập nhật thành công', {
              position: toast.POSITION.TOP_CENTER,
              autoClose: TIME_SHOW_ALERT_MESS
            });
          })
          .catch((err) => {
            toast.error('Cập nhật thất bại', {
              position: toast.POSITION.TOP_CENTER,
              autoClose: TIME_SHOW_ALERT_MESS
            });
          });
      } else {
        props
          .updateTruckingFee({ ...actionPayload, ChangesType: TYPE_OF_EDIT_TRUCKING_FEE.FROM_INPUT })
          .then((res) => {
            props.handleSearchFuncs();
            toast.info('Cập nhật thành công', {
              position: toast.POSITION.TOP_CENTER,
              autoClose: TIME_SHOW_ALERT_MESS
            });
          })
          .catch((err) => {
            toast.error('Cập nhật thất bại', {
              position: toast.POSITION.TOP_CENTER,
              autoClose: TIME_SHOW_ALERT_MESS
            });
          });
      }
    } else {
      payload.currentPage = props.truckingFee.pagination.pageNo;
      const submitData = preSubmitDetailTransportCost(payload, props.itemParent, fieldName, props);
      dispatch(updateAddingTruckingFeeRaw({ itemUpdated: submitData, itemParent: props.itemParent }));
      props
        .updateAddingTruckingFee({ ...submitData, ChangesType: TYPE_OF_EDIT_TRUCKING_FEE.FROM_INPUT })
        .then((res) => {
          // props.handleSearchFuncs();
          // if (props.isDoubleUpdate && payload.isForward) {
          //     let payloadParent = props.itemParent
          //     const priceCalculate = props.priceCalculate
          //     const fieldParentUpdate = props.fieldParentUpdate
          //     const lengthList = props.itemParent.ListAddingFee.length
          //     const ListAddingFee = lengthList ? props.itemParent.ListAddingFee.slice(1, lengthList - 1) : []
          //     payloadParent.ScreenSetting = props.originalSettings
          //     payloadParent[fieldParentUpdate] = ListAddingFee.reduce((sum, item) => sum + (item.Id !== payload.Id ? item[priceCalculate] : value), 0)
          //     const actionPayload = preSubmitTransportPlanCost(payloadParent, fieldName)
          //     props.updateTruckingFee(actionPayload)
          // }
          // toast.info('Cập nhật thành công', {
          //   position: toast.POSITION.TOP_CENTER,
          //   autoClose: TIME_SHOW_ALERT_MESS
          // });
        })
        .catch((err) => {
          toast.error('Cập nhật thất bại', {
            position: toast.POSITION.TOP_CENTER,
            autoClose: TIME_SHOW_ALERT_MESS
          });
        });
    }
  };
  const heightDiv = !error ? '100%' : 'calc(100% - 40px)';
  const [isFocus, setIsFocus] = useState(false);
  const fontSize = isFocus ? 25 : null;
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
  truckingFee: state.truckingFeeStore.truckingFee,
  originalSettings: state.fieldSettingStore.originalSettings
});

export default connect(mapStateToProps, {
  updateTruckingFee: actionUpdateTruckingFeeTruckingFee,
  updateAddingTruckingFee: actionUpdateAddingTruckingFeeTruckingFee,
  updatePaymentTruckingFee: actionTruckingFeeUpdatePayment
})(React.memo(InputTable));
