import HeaderCardTitleAndZoom from 'containers/HeaderCardTitleAndZoom';
import React, { memo, useState } from 'react';
import { Button, Col, Row } from 'reactstrap';
import SetupDialog from 'views/SetupDialog';
import { CustomBtn } from 'views/UtitButton/CustomBtn';
import useExportExcel from '../Hook/useExportExcel';
import { PlusOutlined, SettingOutlined } from '@ant-design/icons';
import { Tooltip } from 'antd';

function ExportFile({ valueSearch, activeTab, handleOpenModal }) {
  const { exportExcel } = useExportExcel({ valueSearch, activeTab });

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

  return (
    <div>
      <Row>
        <Col md="6" xs="6">
          <HeaderCardTitleAndZoom title="Kế hoạch sửa chữa" />
        </Col>
        <Col md="6" xs="6">
          <div className="d-flex" style={{ float: 'right' }}>
            <Button
              onClick={() => {handleOpenModal()}}
              color="success"
              className="btn-primary"
            >
              <PlusOutlined/> Thêm mới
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
        screenName={`${activeTab.key}`}
        handleCloseModal={() => handleCloseModalSetup()}
      />
    </div>
  );
}

export default memo(ExportFile);
