import React, { useEffect, useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { Card, CardBody, CardHeader } from 'reactstrap';
import { InfoCircleTwoTone } from '@ant-design/icons';
import { getDataBackup, restoreData, restState } from 'actions';
import { Button, Col, Popconfirm, Progress, Row, Space, Typography } from 'antd';
import { newDayjs } from 'commons/dateUtils';
import { formatDateToDDMMYYYYString } from 'commons/dateUtils';
import { isNull } from 'commons/utils';
import { styleWithCard } from 'const/styleConstant';
import HeaderCardTitleAndZoom from 'containers/HeaderCardTitleAndZoom';
import { saveAs } from 'file-saver';

import UploadFile from './components/UploadFile';
const { Text, Link } = Typography;

const BackupAndRestore = () => {
  const dispatch = useDispatch();
  const { backupData, loanding, percent, status, mess, textColor } = useSelector((state) => state.BackupRestoreStore);
  const [fileList, setFileList] = useState(null);
  const [offset, setOffset] = useState(0);
  const [intervalId, setIntervalId] = useState(null);
  useEffect(() => {
    dispatch(restState());
    return () => dispatch(restState());
  }, []);
  useEffect(() => {
    if (percent > 0) {
      const id = setInterval(() => {
        if (offset < percent) setOffset((prevCount) => prevCount + 1);
      }, 20);
      setIntervalId(id);
      return () => clearInterval(intervalId);
    }
  }, [offset, percent]);
  const confirm = (e) => {
    console.log(e);
  };
  const cancel = (e) => {
    console.log(e);
  };
  const getBackupFile = async () => {
    setOffset(0);
    dispatch(getDataBackup());
  };
  const handleRestoreData = async () => {
    setOffset(0);
    let formData = new FormData();
    formData.append('File', fileList[0].originFileObj);
    dispatch(restoreData(formData));
  };
  useEffect(() => {
    const companyName = localStorage.getItem('companyName');
    if (!isNull(backupData))
      saveAs(new Blob([backupData]), `${companyName}_${formatDateToDDMMYYYYString(newDayjs)}.zip`);
  }, [backupData]);

  return (
    <Card className={styleWithCard()}>
      <CardHeader>
        <Row>
          <Col xs={12}>
            <HeaderCardTitleAndZoom title=" Sao lưu và khôi phục" />
          </Col>
        </Row>
      </CardHeader>
      <CardBody>
        <div className="px-4">
          <Row justify="space-around" align="middle" style={{ height: '30rem' }} className="p-3 mb-3     ">
            <Col xs={12}>
              <Row gutter={[16, 16]} style={{ height: '20rem' }} justify="space-around" align="middle">
                <Col xs={12} className="h-100">
                  <UploadFile fileList={fileList} setFileList={setFileList} />
                </Col>
                <Col xs={12} className="">
                  <Row gutter={[16, 16]}>
                    <Col xs={24}>
                      <Popconfirm
                        title="Xác nhận"
                        description="Toàn bộ dữ liệu sẽ được ghi đè bạn vẫn muốn tiếp tục?"
                        onConfirm={handleRestoreData}
                        onCancel={cancel}
                        okText="Chấp nhận"
                        cancelText="Hủy"
                      >
                        <Button
                          style={{ minHeight: '100px', width: '150px', whiteSpace: 'normal' }}
                          size="large"
                          disabled={isNull(fileList) || fileList?.length < 1 || loanding}
                          type="primary"
                        >
                          <b> Khôi phục dữ liệu</b>
                        </Button>
                      </Popconfirm>
                    </Col>
                    <Col xs={12}>
                      <Button
                        disabled={loanding}
                        onClick={getBackupFile}
                        style={{
                          minHeight: '100px',
                          width: '150px',
                          whiteSpace: 'normal',
                          backgroundColor: '#faad14',
                          borderColor: '#faad14'
                        }}
                        size="large"
                        type="primary"
                      >
                        <b> Tải xuống dữ liệu</b>
                      </Button>
                    </Col>
                  </Row>
                </Col>
              </Row>
            </Col>
            <Col xs={12}>
              <Space direction="vertical" align="center" className="w-100">
                {percent > 0 ? (
                  <Progress
                    size={[200, 20]}
                    type="circle"
                    status={status}
                    percent={offset}
                    strokeColor={
                      loanding
                        ? {
                            '0%': '#108ee9',
                            '100%': '#87d068'
                          }
                        : null
                    }
                  />
                ) : (
                  ''
                )}
                {isNull(mess) ? (
                  <>
                    <InfoCircleTwoTone style={{ fontSize: '5rem' }} />

                    <br />
                    <h4>
                      Chủ động sao lưu và lưu trữ dữ liệu của bạn để có thể khôi phục dữ liệu khi xẩy ra sự cố trong quá
                      trình vận hành hệ thống.v.v
                      <br />
                      <br />
                      <span className="text-danger">
                        Lưu ý: khi thực hiện chức năng sao lưu và lưu trữ dữ liệu này, bạn cần phải lưu ý rằng việc này
                        có thể gây gián đoạn cho hệ thống của bạn.Do đó, bạn cần phải xác định thời điểm thích hợp để
                        thực hiện sao cho không ảnh hưởng đến việc sử dụng
                      </span>
                    </h4>
                  </>
                ) : (
                  <Typography.Title level={4} className="pt-2" type={textColor}>
                    {mess}
                  </Typography.Title>
                )}
              </Space>
            </Col>
          </Row>
        </div>
      </CardBody>
    </Card>
  );
};

export default BackupAndRestore;
