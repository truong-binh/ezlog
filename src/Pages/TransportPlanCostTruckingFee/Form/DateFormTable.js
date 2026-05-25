import React, { useEffect, useState } from 'react';
import { connect } from 'react-redux';
import { toast } from 'react-toastify';
import { Input } from 'reactstrap';
import { actionUpdateTruckingFeeTruckingFee } from 'actions/truckingfee';
import { TIME_SHOW_ALERT_MESS } from 'const/common';

import { preSubmitTransportPlanCost } from './utils';

function DateFormTable(props) {
  // const errorStyle = {
  //   // color: "#FA5858",
  //   color: 'red',
  //   fontSize: 14
  // };
  const defaultValue = props?.value;
  const [error, setError] = useState(null);
  const [valueDate, setValue] = useState();
  useEffect(() => {
    setValue(defaultValue);
  }, [defaultValue]);

  const handleValidate = (value, fieldName) => {
    switch (fieldName) {
      case 'ReceiveTruckingFeeDate':
        return null;
      case 'ReturnTruckingFeeDate':
        return null;
      default:
        return null;
    }
  };

  const handleSubmit = (value = valueDate) => {
    const { item, fieldName } = props;
    if (value !== props.value) {
      let payload = item;
      payload[fieldName] = value;
      payload.ScreenSetting = props.originalSettings;
      const actionPayload = preSubmitTransportPlanCost(payload);
      props
        .updateTruckingFee(actionPayload)
        .then((res) => {
          toast.info('Cập nhật thành công', {
            position: toast.POSITION.TOP_CENTER,
            autoClose: TIME_SHOW_ALERT_MESS
          });
          props.handleSearchFuncs();
        })
        .catch((err) => {
          toast.error('Cập nhật thất bại', {
            position: toast.POSITION.TOP_CENTER,
            autoClose: TIME_SHOW_ALERT_MESS
          });
        });
    }
  };

  const handleChange = (e) => {
    const value = e.target.value || null;
    setValue(value);
    let error = handleValidate(value, props.fieldName) || undefined;
    setError(error);
  };
  return (
    <>
      <Input
        type="date"
        value={valueDate}
        onChange={(e) => handleChange(e)}
        disabled={props.disabled}
        onBlur={() => handleSubmit(valueDate)}
      />
      {error !== undefined && error ? <span className="error">{error}</span> : null}
    </>
  );
}
const mapStateToProps = (state, props) => ({
  // ...state,
  truckingFee: state.truckingFeeStore.truckingFee,
  originalSettings: state.fieldSettingStore.originalSettings
});

export default connect(mapStateToProps, {
  updateTruckingFee: actionUpdateTruckingFeeTruckingFee
})(React.memo(DateFormTable));
