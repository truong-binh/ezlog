import React, { useEffect, useState } from 'react';
import { connect } from 'react-redux';
import { toast } from 'react-toastify';
import { actionUpdateTruckingFeeTruckingFee } from 'actions/truckingfee';
import { generateStyleTruckingStatus } from 'commons/utils';
import { TIME_SHOW_ALERT_MESS } from 'const/common';
import WarningBadge from 'views/WarningBadge';

import { preSubmitTransportPlanCost } from './utils';

const SelectStatus = (props) => {
  const defaultValue = props.item?.TrunckingStatusId ?? undefined;
  useEffect(() => {
    setValue(defaultValue);
  }, [defaultValue]);
  // const errorStyle = {
  //   // color: "#FA5858",
  //   color: 'red',
  //   fontSize: 14
  // };

  const [isFocus, setFocus] = useState(false);
  const [error, setError] = useState(null);
  const [valueSelected, setValue] = useState(undefined);
  let valueSubmited = props.item?.TrunckingStatusId;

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
    const value = parseInt(e.target.value);
    let error = handleValidate(item, props.name) || undefined;
    setValue(value);
    setError(error);
  };
  const handleSubmit = (e) => {
    setFocus(false);
    if (valueSelected !== props.item.TrunckingStatusId && !error) {
      let payload = props.item;
      payload.TrunckingStatusId = valueSelected;
      payload.ScreenSetting = props.originalSettings;
      const actionPayload = preSubmitTransportPlanCost(payload);
      props
        .updateTruckingFee(actionPayload)
        .then(() => {
          valueSubmited = valueSelected;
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
  const isStatus = props.item && props.item.TrunckingStatus !== null && props.item.TrunckingStatus !== undefined;
  const selectedItem = valueSubmited ? props.options.find((item) => item.Id === valueSubmited) : null;
  const statusLabel = selectedItem ? selectedItem?.StatusName : props?.item?.TrunckingStatus?.StatusName;
  const styleTruckingStatus = generateStyleTruckingStatus(props?.item?.TrunckingStatusId);
  return (
    <div>
      {isStatus ? (
        !isFocus ? (
          <div style={{ textAlign: 'center' }} onClick={() => setFocus(true)}>
            {props.item.JoiningTruckingPlanId ? (
              <WarningBadge color="secondary" label={statusLabel} />
            ) : (
              <WarningBadge style={styleTruckingStatus} label={statusLabel} />
            )}
          </div>
        ) : (
          <div className="form-group" onMouseOut={(e) => handleSubmit(e)}>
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
        )
      ) : null}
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
})(React.memo(SelectStatus));
