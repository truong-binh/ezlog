import React, { memo, useEffect, useMemo, useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { toast } from 'react-toastify';
import { Input } from 'reactstrap';
import { deleteTransportFeePhase } from 'actions/transportFeePhase';
import { debounce } from 'commons/utils';
import { TIME_SHOW_ALERT_MESS } from 'const/common';
import moment from 'moment';
import DeletePopConfirm from 'views/DeletePopConfirm/DeletePopConfirm';

function TransportFeePhase({ funsGetTransportFeePhase }) {
  const dispatch = useDispatch();
  const { transportFeePhase } = useSelector((state) => state.TransportFeePhaseStore);
  const [filter, setFilter] = useState({});
  const [dataFilter, setDataFilter] = useState([]);

  const onClickDelete = (value) => {
    dispatch(deleteTransportFeePhase(value.Id))
      .then((res) => {
        toast.info('Xóa giai đoạn thành công !', {
          position: toast.POSITION.TOP_CENTER,
          autoClose: TIME_SHOW_ALERT_MESS
        });
        funsGetTransportFeePhase();
      })
      .catch((err) => {
        toast.error('Xóa giai đoạn thất bại !', {
          position: toast.POSITION.TOP_CENTER,
          autoClose: TIME_SHOW_ALERT_MESS
        });
      });
  };

  useMemo(() => {
    const dataFilter = transportFeePhase.filter((item) => {
      const result = [];
      Object.keys(filter).forEach((key, index) => {
        if (!filter[key]) {
          result[index] = true;
          return;
        }
        switch (key) {
          default:
            if (!item[key]?.toUpperCase().includes(filter[key]?.toUpperCase())) {
              result[index] = false;
            }
            return;
        }
      });
      return !result.includes(false);
    });
    setDataFilter(dataFilter);
  }, [filter, transportFeePhase]);

  const handleFilter = debounce((value, name) => {
    setFilter({ ...filter, [name]: value });
  });

  const mapData = useMemo(() => {
    return (
      <div style={{ overflowX: 'auto', height: '80vh' }}>
        <table className="customers" style={{ width: '100%' }}>
          <thead style={{ position: 'sticky', top: 0, zIndex: 2 }}>
            <tr>
              <th style={{ width: '25%' }}>Giai đoạn</th>
              <th style={{ width: '25%' }}>Ngày bắt đầu</th>
              {/* <th style={{ width: '25%' }}>Ngày kết thúc</th> */}
              <th style={{ width: '25%' }}>Xóa giai đoạn</th>
            </tr>
            <tr>
              <th style={{ width: '25%' }}>
                <Input
                  name="PhaseName"
                  onChange={(event) => {
                    const { name, value } = event.target;
                    handleFilter(value, name);
                  }}
                  style={{ height: 30 }}
                />
              </th>
              <th style={{ width: '25%' }}>
                {' '}
                <Input
                  name="StartDate"
                  type="date"
                  onChange={(event) => {
                    const { name, value } = event.target;
                    handleFilter(value, name);
                  }}
                  style={{ height: 30 }}
                />
              </th>
              {/* <th style={{ width: '25%' }}></th> */}
              <th style={{ width: '25%' }}></th>
            </tr>
          </thead>
          <tbody>
            {dataFilter.map((item, index) => {
              return (
                <tr key={index}>
                  <td>{item?.PhaseName}</td>
                  <td>{item?.StartDate ? moment(item?.StartDate).format('DD/MM/YYYY') : ''}</td>
                  {/* <td>{item?.EndDate ? moment(item?.EndDate).format('DD/MM/YYYY') : ''}</td> */}
                  <td style={{ textAlign: 'center' }}>
                    <DeletePopConfirm
                      onOk={() => onClickDelete(item)}
                      onCancel={() => {}}
                      button={{
                        color: 'danger'
                      }}
                      confirmTitle={'Thông báo'}
                      okText={'Xóa'}
                      cancelText={'Hủy'}
                      okIcon={'fa fa-check'}
                      cancelIcon={'fa fa-times'}
                      className="button-action"
                    />
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    );
  }, [dataFilter]);

  return mapData;
}
export default memo(TransportFeePhase);
