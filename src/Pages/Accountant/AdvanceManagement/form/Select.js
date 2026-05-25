import React from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { toast } from 'react-toastify';
import { actiongetConsignmentByConsignmentId, updateSplitFeeByContainer } from 'actions';
import { Select } from 'antd';
import { debounce } from 'commons/utils';

export default function SelectContSerialNo({ report, onSearchData }) {
  const dispatch = useDispatch();
  const { data, ConsignmentId } = useSelector((state) => state.orderManagementStore.customsCleanrances);

  const onFocusContSerialNo = () => {
    if (ConsignmentId !== report.ConsignmentId) {
      dispatch(actiongetConsignmentByConsignmentId(report.ConsignmentId));
    }
  };

  const onChangeContSerialNo = debounce((e) => {
    const payload = {
      advanceOnConsignments: [{ Id: report.Id }],
      Containers: e?.map((Id) => ({ Id: Id }))
    };

    dispatch(updateSplitFeeByContainer(payload))
      .then((res) => {
        // onSearchData();
        // toast.info('Cập nhật thành công');
      })
      .catch((err) => {
        toast.error('Cập nhật thất bại');
      });
  }, 300);

  return (
    <Select
      onFocus={onFocusContSerialNo}
      onChange={onChangeContSerialNo}
      options={data.map((item) => ({ value: item.Id, label: item.ContSerialNo }))}
      defaultValue={report?.ConsignmentContainers?.map((item) => ({ label: item.ContSerialNo, value: item?.Id }))}
      mode="multiple"
      showArrow
      maxTagCount={1}
      style={{
        width: '100%'
      }}
    />
  );
}
