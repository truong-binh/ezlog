import { actionUpdateReportAOE } from 'actions/ProfitByVehicle';
import { formatNumberToReadableString } from 'commons/MathUtils';
import { debounce } from 'commons/utils';
import React, { useState } from 'react';
import ContentEditable from 'react-contenteditable';
import { useDispatch } from 'react-redux';
import { toast } from 'react-toastify';

function InputUpdate({ item, type, field }) {
  const dispatch = useDispatch();
  const getValue = () => {
    switch (type) {
      case 'number':
        return formatNumberToReadableString(item[field]);
      default:
        return item[field];
    }
  };

  const handleUpdateNumber = debounce((event, item) => {
    // let newValue = event.target.textContent;
    let newValue = event.target.value;
    if (type === 'number') {
      newValue = parseInt(newValue.replace(/,/g, ''), 10);
    }
    const payload = {
      Id: item?.Id,
      Note: item?.Note,
      RiskProvisionsFee: item?.RiskProvisionsFee,
      [field]: newValue
    };
    dispatch(actionUpdateReportAOE(payload))
      .then((res) => {
        // toast.info('Cập nhật thành công');
      })
      .catch((err) => {
        console.log(err);
        toast.error('Cập nhật thất bại');
      });
  }, 1000);

  return (
    <div>
      <ContentEditable
        html={getValue()}
        name={field}
        className={`edit-content`}
        onChange={(e) => {
          handleUpdateNumber(e, item);
        }}
      />
    </div>
  );
}
export default InputUpdate;
