import { fetchSetupDialogColumns } from 'actions';
import { SCREEN_NAME } from 'const/common';
import HeaderCardTitleAndZoom from 'containers/HeaderCardTitleAndZoom';
import React, { memo, useEffect, useState } from 'react';
import { useDispatch } from 'react-redux';
import { Button, Col, Row } from 'reactstrap';
import SetupDialog from 'views/SetupDialog';
import { CustomBtn } from 'views/UtitButton/CustomBtn';
import useExportExcel from '../Hook/useExportExcel';
import ExportSampleExcel from './ExportSampleExcel';
import { SettingOutlined } from '@ant-design/icons';
import { Tooltip } from 'antd';

function ExportFile({ valueSearch }) {
  const dispatch = useDispatch()
  const { exportExcel } = useExportExcel({ valueSearch });

  const [state, setState] = useState({
    isShowModalSetup: false
  });

  const handleCloseModalSetup = () => {
    setState({
      ...state,
      isShowModalSetup: false
    });
  };

  const onClickSetup = () => {
    setState({
      ...state,
      isShowModalSetup: true
    });
  };

  useEffect(() => {
    dispatch(fetchSetupDialogColumns(SCREEN_NAME.NORM_MANAGEMENT.key));
  }, []);

  return (
    <div>
      <Row>
        <Col md="6" xs="6">
          <HeaderCardTitleAndZoom title="Định mức cước - tuyến" />
        </Col>
        <Col md="6" xs="6">
          <div className="d-flex" style={{ float: 'right' }}>
            <ExportSampleExcel />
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
        screenName={`${SCREEN_NAME.NORM_MANAGEMENT.key}`}
        handleCloseModal={() => handleCloseModalSetup()}
      />
    </div>
  );
}

export default memo(ExportFile);
