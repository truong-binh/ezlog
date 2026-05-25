import React, { useEffect, useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { DeleteOutlined, FormOutlined } from '@ant-design/icons';
import { actionGetTractorTrailerByEmployee } from 'actions';
import {
  createWorkingInfoMobile,
  deleteWorkingInfoMobile,
  getWorkingInfoMobile,
  updateWorkingInfoMobile
} from 'actions/mobile/RepairActions';
import { Button, Card, Col, Form, message, Modal, Popconfirm, Row, Select } from 'antd';
import { getValue } from 'commons/SelectUtils';
import { combinePlateNo, formatDateToDDMMYYHHmm, formmatDateToYYYYMMDD, isNullOrEmpty } from 'commons/utils';
import {
  WORKING_GROUP_REPAIR_ID,
  WORKING_PRIORITY_NORMAL_ID,
  WORKING_STATUS_NEW_ID,
  WORKING_TYPE_IDS
} from 'const/common';
import moment from 'moment';
import FormSuggestRepair from 'Pages/MobileWeb/Page/RepairMobile/Modal/FormSuggestRepair';

export default function SuggestRepair() {
  const dispatch = useDispatch();
  const [form] = Form.useForm();
  const [messageApi, contextHolder] = message.useMessage();

  const suggestRepair = useSelector((state) => state.RepairMobileStore.suggestRepair);
  const [searchParams, setSearchParams] = useState({
    PlateNo: null
  });
  const { tractorTrailerByEmployee } = useSelector((state) => {
    return state.driverPlanStore;
  });
  const mapTractorTrailerByEmployee = tractorTrailerByEmployee.map((item) => {
    return {
      ...item,
      label: combinePlateNo(item),
      value: item.Id
    };
  });
  const [isModalOpen, setIsModalOpen] = useState({
    isOpen: false,
    item: null,
    isUpdate: false
  });

  const onSearch = () => {
    const params = {
      fromDate: formmatDateToYYYYMMDD(moment().startOf('month')),
      toDate: formmatDateToYYYYMMDD(moment().endOf('month')),
      workGroupId: 5,
      workingStatusId: null
    };
    dispatch(getWorkingInfoMobile(params));
  };

  const handleChangeTractorTrailer = (e, item) => {
    setSearchParams({
      ...searchParams,
      vehicle: item,
      PlateNo: e
    });
  };

  const showModal = (item, isUpdate) => {
    setIsModalOpen({
      isOpen: true,
      item: item,
      isUpdate
    });
  };

  const handleCancel = () => {
    setIsModalOpen({
      isOpen: false,
      item: null,
      isUpdate: false
    });
    form.resetFields();
  };

  const getPayload = () => {
    const userId = localStorage.getItem('userId');
    const value = form.getFieldValue();
    if (isModalOpen.isUpdate) {
      return {
        Id: value?.Id,
        Subject: value?.Subject,
        WorkingTypeId: value?.WorkingTypeId,
        ParentId: value?.ParentId,
        Description: value?.Description,
        WorkingStatusId: value?.WorkingStatusId,
        WorkingPriorityId: value?.WorkingPriorityId,
        StartDate: formmatDateToYYYYMMDD(value?.StartDate),
        DueDate: formmatDateToYYYYMMDD(value?.DueDate),
        EstimatedTime: value?.EstimatedTime,
        AssigneeId: value?.AssigneeId,
        Done: value?.Done,
        CompleteDate: formmatDateToYYYYMMDD(value?.CompleteDate),
        SpentHour: value?.SpentHour,
        ApproverId: value?.ApproverId,
        ApprovalDate: formmatDateToYYYYMMDD(value?.ApprovalDate),
        WorkGroupId: value?.WorkGroupId,
        WorkingApprovalStatusId: value?.WorkingApprovalStatusId
      };
    } else {
      return {
        Subject: `${
          isNullOrEmpty(searchParams.vehicle)
            ? ''
            : searchParams.vehicle.PrePlateNo + '-' + searchParams.vehicle.PlateNo
        } - ĐXSC - ${value.Description}`,
        WorkingTypeId: WORKING_TYPE_IDS.REPAIR,
        WorkGroupId: WORKING_GROUP_REPAIR_ID,
        WorkingStatusId: WORKING_STATUS_NEW_ID,
        WorkingPriorityId: WORKING_PRIORITY_NORMAL_ID,
        Description: value.Description ?? '',
        StartDate: value.Date.format('YYYY-MM-DD'),
        DueDate: value.Date.format('YYYY-MM-DD'),
        AssigneeId: JSON.parse(userId),
        TractorTrailerId: searchParams.vehicle?.Id ?? 0,
        DepartmentId: searchParams.vehicle?.DepartmentId ?? 0
      };
    }
  };

  const onFinish = async (value) => {
    const formData = new FormData();
    const payload = getPayload();
    Object.keys(payload).forEach((key) => {
      if (payload[key]) {
        formData.append(key, payload[key]);
      }
    });
    let promise;
    if (isModalOpen.isUpdate) {
      promise = dispatch(updateWorkingInfoMobile(formData));
    } else {
      promise = dispatch(createWorkingInfoMobile(formData));
    }

    promise
      .then((res) => {
        onSearch();
        handleCancel();
        if (isModalOpen.isUpdate) {
          messageApi.info('Cập nhật thành công');
        } else {
          messageApi.info('Thêm mới thành công');
        }
      })
      .catch((err) => {
        if (isModalOpen.isUpdate) {
          messageApi.error('Cập nhật thất bại');
        } else {
          messageApi.error('Thêm mới thất bại');
        }
      });
  };

  const handleDelete = (Id) => {
    dispatch(deleteWorkingInfoMobile(Id))
      .then((res) => {
        onSearch();
        messageApi.info('Xóa dữ liệu thành công');
      })
      .catch((err) => {
        messageApi.error('Xóa dữ liệu thất bại');
      });
  };

  useEffect(() => {
    const employeeInfoId = localStorage.getItem('employeeInfoId');
    onSearch();
    dispatch(
      actionGetTractorTrailerByEmployee({
        EmployeeId: employeeInfoId
      })
    );
  }, []);

  useEffect(() => {
    handleChangeTractorTrailer(getValue(mapTractorTrailerByEmployee[0]), mapTractorTrailerByEmployee[0]);
  }, [tractorTrailerByEmployee]);

  const renderModal = () => {
    return (
      <Modal
        title={isModalOpen.item ? 'Sửa đề xuất sủa chữa' : 'Thêm mới đề xuất sủa chữa'}
        open={isModalOpen.isOpen}
        cancelText="Đóng"
        okButtonProps={{ style: { display: 'none' } }}
        cancelButtonProps={{ style: { display: 'none' } }}
        onCancel={handleCancel}
      >
        <FormSuggestRepair item={isModalOpen.item} form={form} onFinish={onFinish} />
      </Modal>
    );
  };

  const renderHeader = () => {
    return (
      <div>
        <Row gutter={[16, 16]}>
          <Col xs={24} md={12}>
            <Select
              placeholder="Chọn loại xe"
              style={{ width: '100%' }}
              options={mapTractorTrailerByEmployee}
              onChange={(e, item) => handleChangeTractorTrailer(e, item)}
              value={searchParams.PlateNo}
            />
          </Col>
          <Col xs={24} md={12}>
            <Button
              onClick={() => {
                showModal();
              }}
              className="w-100"
            >
              Thêm mới
            </Button>
          </Col>
        </Row>
      </div>
    );
  };

  const content = () => {
    return (
      <>
        {suggestRepair
          .filter((item) => item?.TractorTrailerInfo?.Id === searchParams.PlateNo)
          .map((item, index) => {
            return (
              <Card
                key={index}
                type="inner"
                className="mb-2"
                headStyle={{
                  backgroundColor: '#3498db',
                  color: '#fff'
                }}
                title={item.Subject}
                extra={
                  <Row>
                    <Col
                      onClick={() => {
                        showModal(item, true);
                      }}
                    >
                      <FormOutlined style={{ marginRight: 5, cursor: 'pointer', fontSize: '20px' }} />
                    </Col>
                    <Col
                    // onClick={() => {
                    //   handleDelete(item.Id);
                    // }}
                    >
                      <Popconfirm
                        title="Bạn có chắc xóa phí này"
                        onConfirm={() => {
                          handleDelete(item.Id);
                        }}
                        okText="Xóa"
                        cancelText="Không"
                        placement="left"
                      >
                        <DeleteOutlined style={{ cursor: 'pointer', fontSize: '20px' }} />
                      </Popconfirm>
                    </Col>
                  </Row>
                }
              >
                <Row>
                  <Col span={16}>
                    <Col>Nội dung: {item.Description}</Col>
                    <Col>Ngày tạo: {formatDateToDDMMYYHHmm(item.CreatedDate)}</Col>
                  </Col>
                  <Col span={8}></Col>
                </Row>
              </Card>
            );
          })}
      </>
    );
  };

  return (
    <div>
      {contextHolder}
      {renderHeader()}
      <hr />
      {content()}
      {renderModal()}
    </div>
  );
}
