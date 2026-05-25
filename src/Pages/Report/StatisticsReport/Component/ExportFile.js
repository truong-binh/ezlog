import HeaderCardTitleAndZoom from 'containers/HeaderCardTitleAndZoom';
import React, { memo, useEffect, useState } from 'react';
import { Button, Col, Row } from 'reactstrap';
import SetupDialog from 'views/SetupDialog';
import { CustomBtn } from 'views/UtitButton/CustomBtn';
import { SCREEN_NAME } from 'const/common';
import { fetchSetupDialogColumns } from 'actions';
import useExportExcel from '../Hook/useExportExcel';
import { useDispatch } from 'react-redux';
import { ReloadOutlined, SettingOutlined } from '@ant-design/icons';
import { Tooltip } from 'antd';

function ExportFile({ valueSearch, handleUpdateFeeRate }) {
  const dispatch = useDispatch();

  const { exportExcel } = useExportExcel({ valueSearch });

  const [state, setState] = useState({
    isShowModalSetup: false
  });

  const handleCloseModalSetup = () => {
    setState({
      isShowModalSetup: false
    });
  };

  const onClickSetup = () => {
    setState({
      isShowModalSetup: true
    });
  };

  useEffect(()=>{
    dispatch(fetchSetupDialogColumns(SCREEN_NAME.STATISTICS_REPORT.key));
  },[])

  return (
    <div>
      <Row>
        <Col md="5" xs="5">
          <HeaderCardTitleAndZoom title="Báo cáo bộ phận thống kê" />
        </Col>
        <Col md="7" xs="7">
          <div className="d-flex" style={{ float: 'right' }}>
            <Button onClick={() => handleUpdateFeeRate()} className="btn-primary">
              <ReloadOutlined /> Cập nhật nhiều
            </Button>
            <CustomBtn
              onHandleClick={() => {
                exportExcel();
              }}
            />
            <Tooltip title="Cài đặt">
              <Button onClick={onClickSetup} className="second-btn">
                <SettingOutlined/>
              </Button>
            </Tooltip>
          </div>
        </Col>
      </Row>
      <SetupDialog
        isShowModal={state.isShowModalSetup}
        screenName={SCREEN_NAME.STATISTICS_REPORT.key}
        handleCloseModal={() => handleCloseModalSetup()}
      />
    </div>
  );
}

export default memo(ExportFile);
