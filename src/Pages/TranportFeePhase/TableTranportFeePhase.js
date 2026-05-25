import React, { useEffect, useMemo, useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import Select from 'react-select';
import { toast } from 'react-toastify';
import { Input } from 'reactstrap';
import { updatePhaseId } from 'actions/transportFeePhase';
import { debounce } from 'commons/utils';
import { TIME_SHOW_ALERT_MESS } from 'const/common';
import moment from 'moment';
import { object } from 'prop-types';

export default function TableTranportFeePhase({ funsGetByCustomerTypeTransportFeePhase }) {
  const dispatch = useDispatch();
  const { dataCustomer, transportFeePhase } = useSelector((state) => state.TransportFeePhaseStore);
  const [filter, setFilter] = useState({});
  const [dataFilter, setDataFilter] = useState([]);

  const handleUpDatePhaseId = (value, item) => {
    const payload = {
      Id: item.Id,
      PhaseId: value.Id
    };
    dispatch(updatePhaseId(payload))
      .then((res) => {
        toast.info('Cập nhật giai đoạn thành công !', {
          position: toast.POSITION.TOP_CENTER,
          autoClose: TIME_SHOW_ALERT_MESS
        });
        funsGetByCustomerTypeTransportFeePhase();
      })
      .catch((err) => {
        toast.error('Cập nhật giai đoạn thất bại !', {
          position: toast.POSITION.TOP_CENTER,
          autoClose: TIME_SHOW_ALERT_MESS
        });
      });
  };

  const handleFilter = debounce((value, name) => {
    setFilter({ ...filter, [name]: value });
  });

  useEffect(() => {
    const dataFilter = dataCustomer.filter((item) => {
      const result = [];
      Object.keys(filter).forEach((key, index) => {
        if (!filter[key]) {
          result[index] = true;
          return;
        }
        switch (key) {
          case 'StartDate':
            if (!item?.Phase[key]?.toUpperCase().includes(filter[key]?.toUpperCase())) {
              result[index] = false;
            }
            break;
          case 'EndDate':
            if (!item?.Phase[key]?.toUpperCase().includes(filter[key]?.toUpperCase())) {
              result[index] = false;
            }
            break;
          case 'PhaseName':
            if (!item?.Phase[key]?.toUpperCase().includes(filter[key]?.toUpperCase())) {
              result[index] = false;
            }
            break;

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
  }, [filter, dataCustomer]);

  const mapData = useMemo(
    () => (
      <div style={{ overflowX: 'auto', height: '80vh' }}>
        <table className="customers" style={{ width: '100%' }}>
          <thead style={{ position: 'sticky', top: 0, zIndex: 2 }}>
            <tr>
              <th style={{ width: '25%' }}>Khách hàng</th>
              <th style={{ width: '25%' }}>Ngày bắt đầu</th>
              {/* <th style={{ width: '25%' }}>Ngày kết thúc</th> */}
              <th style={{ width: '25%' }}>Giai đoạn áp dụng</th>
            </tr>
            <tr>
              <th style={{ width: '25%' }}>
                <Input
                  name="CustomerName"
                  onChange={(event) => {
                    const { name, value } = event.target;
                    handleFilter(value, name);
                  }}
                  style={{ height: 30 }}
                />
              </th>
              <th style={{ width: '25%' }}>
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
              {/* <th style={{ width: '25%' }}>
                {' '}
                <Input
                  name="EndDate"
                  type="date"
                  onChange={(event) => {
                    const { name, value } = event.target;
                    handleFilter(value, name);
                  }}
                  style={{ height: 30 }}
                />
              </th> */}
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
            </tr>
          </thead>
          <tbody>
            {dataFilter.map((item, index) => {
              return (
                <tr key={index}>
                  <td>{item.CustomerName}</td>
                  <td>{item?.Phase?.StartDate ? moment(item?.Phase?.StartDate).format('DD/MM/YYYY') : ''}</td>
                  {/* <td>{item?.Phase?.EndDate ? moment(item?.Phase?.EndDate).format('DD/MM/YYYY') : ''}</td> */}
                  <td>
                    <Select
                      onChange={(value) => {
                        handleUpDatePhaseId(value, item);
                      }}
                      // defaultValue={{ id: item?.Phase?.Id, label: item?.Phase?.PhaseName }}
                      options={transportFeePhase}
                      value={{ id: item?.Phase?.Id, value: item?.Phase?.Id, label: item?.Phase?.PhaseName }}
                    />
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    ),
    [dataFilter]
  );

  return mapData;
}
