import React, { useEffect, useRef, useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { useHistory } from 'react-router-dom';
import Select from 'react-select';
import { actionGetTractorTrailerByEmployee, actionSearchDriverPlanPerPage } from 'actions';
import { Col, DatePicker, Row, Space } from 'antd';
import Axios from 'axios';
import { getValue } from 'commons/SelectUtils';
import { combinePlateNo, isEmptyArray } from 'commons/utils';
import { INTERRUPT_API } from 'const/common';
import dayjs from 'dayjs';
import moment from 'moment';
import PageCommons from 'Pages/MobileWeb/Page/PageCommons';

import CardDriverPlan from './CardDriverPlan';

export default function Index() {
  const history = useHistory();
  const dispatch = useDispatch();
  const cancelTokenRef = useRef();
  const { data, tractorTrailerByEmployee } = useSelector((state) => {
    return state.driverPlanStore;
  });
  const defaultSearchDriverPlanMobile = localStorage.getItem('defaultSearchDriverPlanMobile');
  const convertDefaultSearch = defaultSearchDriverPlanMobile ? JSON.parse(defaultSearchDriverPlanMobile) : null;
  const [searchParams, setSearchParams] = useState({
    date: convertDefaultSearch?.date ?? moment().format('YYYY-MM-DD'),
    PlateNo: convertDefaultSearch?.PlateNo ?? null
  });

  const mapTractorTrailerByEmployee = tractorTrailerByEmployee.map((item) => {
    return {
      label: combinePlateNo(item),
      // value: combinePlateNo(item),
      // value: item.PlateNo
      value: item.PrePlateNo + item.PlateNo
    };
  });

  const goBack = () => {
    history.goBack();
  };

  const onChange = (date, dateString) => {
    setSearchParams({
      ...searchParams,
      date: dateString
    });
  };

  const handleChangeTractorTrailer = (e) => {
    setSearchParams({
      ...searchParams,
      PlateNo: e
    });
  };

  const onSearch = () => {
    const searchPayload = {
      fromDate: searchParams?.date,
      toDate: searchParams?.date,
      PlateNo: getValue(searchParams?.PlateNo) ?? getValue(mapTractorTrailerByEmployee?.[0])
    };
    if (cancelTokenRef.current) {
      cancelTokenRef.current.cancel(INTERRUPT_API);
    }
    cancelTokenRef.current = Axios.CancelToken.source();
    dispatch(actionSearchDriverPlanPerPage(searchPayload, null, 1, 100, cancelTokenRef.current));
    localStorage.setItem('defaultSearchDriverPlanMobile', JSON.stringify(searchParams));
  };

  useEffect(() => {
    const employeeInfoId = localStorage.getItem('employeeInfoId');
    dispatch(
      actionGetTractorTrailerByEmployee({
        EmployeeId: employeeInfoId
      })
    );
  }, []);

  useEffect(() => {
    onSearch();
  }, [searchParams, tractorTrailerByEmployee]);

  const renderHeader = () => {
    return (
      <div>
        <Row gutter={[16, 16]}>
          <Col xs={24} md={12} style={{ zIndex: 2 }}>
            <Select
              placeholder="Chọn loại xe"
              options={mapTractorTrailerByEmployee}
              onChange={(e) => handleChangeTractorTrailer(e)}
              value={searchParams.PlateNo ?? mapTractorTrailerByEmployee?.[0]}
            />
          </Col>
          <Col xs={24} md={12}>
            <Space
              direction="vertical"
              style={{
                width: '100%'
              }}
            >
              <DatePicker
                placeholder="Chọn ngày"
                onChange={onChange}
                // value={formmatDateToYYYYMMDD(searchParams.date)}
                defaultValue={dayjs(searchParams.date, 'YYYY-MM-DD')}
                style={{
                  width: '100%'
                }}
              />
            </Space>
          </Col>
        </Row>
      </div>
    );
  };

  const renderContent = () => {
    if (!isEmptyArray(data)) {
      return data.map((item, index) => {
        return <CardDriverPlan key={index} {...item} />;
      });
    } else {
      return 'Không có dữ liệu...';
    }
  };

  return (
    <div>
      {' '}
      <PageCommons transportCode={''} icon="fa fa-arrow-left" goBackLink={() => goBack}>
        {renderHeader()}
        <hr />
        {renderContent()}
        {/* <ContentHomeScreen /> */}
      </PageCommons>
    </div>
  );
}
