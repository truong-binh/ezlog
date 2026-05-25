import React, { useEffect, useState } from 'react';
import { connect } from 'react-redux';
import { toast } from 'react-toastify';
import { actionUpdateTruckingFeeTruckingFee } from 'actions/truckingfee';
import { TIME_SHOW_ALERT_MESS } from 'const/common';

import { preSubmitTransportPlanCost } from './utils';

const SelectInputTable = (props) => {
  // useEffect(() => { }, []);
  const defaultValue = props.item?.ReceiveStatusId ?? undefined;
  useEffect(() => {
    setValue(defaultValue);
  }, [defaultValue]);
  // const errorStyle = {
  //   // color: "#FA5858",
  //   color: 'red',
  //   fontSize: 14
  // };

  const [error, setError] = useState(undefined);
  const [valueSelected, setValue] = useState(undefined);

  const handleValidate = (value, fieldName) => {
    switch (fieldName) {
      case 'ReceiveStatusId':
        return null;
      default:
        return null;
    }
  };
  const handleChange = (e) => {
    const { item, name } = props;
    const value = parseInt(e?.target?.value ?? undefined);
    let error = handleValidate(item, props.name) || undefined;
    setValue(value);
    setError(error);
    if (value !== props.value && !error) {
      let payload = item;
      payload[name] = value;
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
  return (
    <div>
      <div className="field">
        <div className="field">
          <select
            {...props.input}
            name={props.name}
            className="form-control"
            disabled={props.isDisable}
            hidden={props.hidden}
            value={valueSelected}
            onChange={(e) => handleChange(e)}
          >
            {props.placeholder ? (
              <option value="" disabled={false}>
                {props.placeholder}
              </option>
            ) : null}
            {props.options?.length > 0
              ? props.options.map((option, index) => {
                  return (
                    <option key={index} value={option.value}>
                      {option.label}
                    </option>
                  );
                })
              : null}
          </select>
          {error !== undefined && error ? <span className="error">{error}</span> : null}
        </div>
      </div>
    </div>
  );
};
// SelectInput.propTypes = {
//     input: PropTypes.object.isRequired,
//     name: PropTypes.string,
//     defaultOption: PropTypes.string,
//     options: PropTypes.arrayOf(PropTypes.object),
//   };
const mapStateToProps = (state, props) => ({
  // ...state,
  // item: props.item,
  truckingFee: state.truckingFeeStore.truckingFee,
  originalSettings: state.fieldSettingStore.originalSettings
});

export default connect(mapStateToProps, {
  updateTruckingFee: actionUpdateTruckingFeeTruckingFee
})(React.memo(SelectInputTable));
