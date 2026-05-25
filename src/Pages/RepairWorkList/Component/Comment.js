import { Form, Image, Input, Row } from 'antd';
import { getDateDistanceInHumanReadable, isNullOrEmpty } from 'commons/utils';
import httpClient from 'HttpClient';
import React, { memo, useEffect, useRef, useState } from 'react';

function Comment({ item, handleClickImage }) {
  const [form] = Form.useForm();
  const [data, setData] = useState({});
  const newContent = useRef(null);
  const inputRef = useRef(null);
  useEffect(() => {
    if (inputRef.current) {
      setTimeout(() => {
        inputRef.current.focus();
      }, 300);
    }
    if (newContent.current) {
      setTimeout(() => {
        newContent.current.scrollIntoView({ behavior: 'smooth' });
      }, 300);
    }
  }, []);

  const scrollToSection = () => {
    if (newContent.current) {
      newContent.current.scrollIntoView({ behavior: 'smooth' });
    }
  };

  const getComment = (isScroll) => {
    httpClient
      .get(`/WorkingInfo/getById/${item?.Id}`)
      .then((res) => {
        console.log('res', res);
        setData(res?.data?.data ?? {});
        if (isScroll) {
          scrollToSection();
        }
      })
      .catch(() => {
        setData({});
      });
  };

  useEffect(() => {
    getComment();
  }, []);

  const sendMessage = () => {
    const obj = {
      Id: data?.Id,
      Subject: data?.Subject,
      DueDate: data?.DueDate,
      AssigneeId: data?.AssigneeId,
      WorkingApprovalStatusId: data?.WorkingApprovalStatusId,
      CreatedBy: data?.CreatedBy,
      CreatedDate: data?.CreatedDate,
      AssignerId: data?.AssignerId,
      WorkGroupId: data?.WorkGroupId,
      WorkGroupInfo: data?.WorkGroupInfo,
      Assignee: data?.Assignee,
      Assigner: data?.Assigner,
      WorkingApprovalStatusInfo: data?.WorkingApprovalStatusInfo,
      WorkingHistoryInfos: data?.WorkingHistoryInfos,
      TractorTrailerId: data?.TractorTrailerId,
      TractorTrailerInfo: data?.TractorTrailerInfo,
      DepartmentId: data?.DepartmentId,
      DepartmentInfo: data?.DepartmentInfo,
      Comment: form.getFieldValue('comment'),
      IsRepair: data?.IsRepair,
      InvoiceDate: data?.InvoiceDate,
      RepairDate: data?.RepairDate,
      Note: data?.Note,
      BrokenPlace: data?.BrokenPlace,
      RepairPlaces: data?.RepairPlaces,
      Repairings: data?.Repairings,
      StartDate: data?.StartDate,
      WorkingTypeId: data?.WorkingTypeId,
      WorkingStatusId: data?.WorkingStatusId,
      WorkingPriorityId: data?.WorkingPriorityId,
      JobPositionName: item?.JobPositionName,
      CreatedById: data?.CreatedById
    };
    const formValue = new FormData();
    Object.keys(obj).forEach((key) => {
      if (!isNullOrEmpty(obj?.[key])) {
        formValue.append(key, obj[key]);
      }
    });

    httpClient.put('/WorkingInfo/update', formValue).then(() => {
      getComment(true);
      form.resetFields();
      if (inputRef?.current) {
        inputRef.current.focus();
      }
    });
  };

  return (
    <>
      <div style={{ height: '80vh' }} className="form-control overflow-auto">
        {data?.WorkingHistoryInfos && data?.WorkingHistoryInfos.length ? (
          data?.WorkingHistoryInfos?.map((item, index) => {
            const uniqueArr = Array.from(new Set(item?.WorkingHistoryDetailInfos.map((item) => item.Id))).map((id) => {
              return item?.WorkingHistoryDetailInfos.find((item) => {
                return item.Id === id;
              });
            });

            const isSender = localStorage.getItem('username') === item?.CreatedBy;
            const isHaveImageFile = item?.ListWorkingFileInfo?.length > 0;

            return (
              <Row key={index} justify={isSender ? 'end' : 'start'}>
                <div key={index} className="comment-item">
                  <div>
                    {item.Content ? <p className="ml-2">{item.Content}</p> : null}
                    {uniqueArr.map((wk, index) => {
                      return (
                        <>
                          <p className="ml-2" key={index}>
                            {wk.Content}
                          </p>
                        </>
                      );
                    })}
                    {isHaveImageFile ? (
                      <Image
                        src={require('../../../assets/img/image_icon.png')}
                        onClick={() => handleClickImage(data)}
                        preview={false}
                      />
                    ) : null}
                  </div>
                  <Row justify={'end'}>
                    <span className="font-italic">
                      {!isNullOrEmpty(item?.CreatedBy) ? item?.CreatedBy : 'Hệ thống'}
                      {' - '}
                      {getDateDistanceInHumanReadable(item?.CreatedDate)} trước
                    </span>
                  </Row>
                  <div ref={newContent}></div>
                </div>
              </Row>
            );
          })
        ) : (
          <p>Không có dữ liệu</p>
        )}
      </div>
      <Form form={form} name="SendComment" style={{ paddingTop: '10px' }} onFinish={sendMessage}>
        <Form.Item name={'comment'}>
          <Input.TextArea
            ref={inputRef}
            rows={3}
            placeholder="Nhập nội dung , Enter để gửi"
            onPressEnter={(e) => {
              e.preventDefault();
              form.submit();
            }}
          />
        </Form.Item>
      </Form>
    </>
  );
}

export default memo(Comment);
