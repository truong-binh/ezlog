import React, { memo, useEffect, useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { toast } from 'react-toastify';
import { updateCompanyInfo, updateEmailPassword } from 'actions';
import { Button, Col, Form, Input, Row, Space } from 'antd';
import filterNullValues from 'commons/filterNullValus';
import { mapValueToFieldReport } from 'commons/utils';
import { TIME_SHOW_ALERT_MESS } from 'const/common';

const EmailTab = () => {
  const [form] = Form.useForm();
  const dispatch = useDispatch();
  const { dataItems } = useSelector((state) => state.settingInfoStore);

  const onUpdateEmailPassword = (values) => {
    if (values) {
      const params = filterNullValues(values);
      const payload = Object.keys(filterNullValues(params)).map((key) => ({ Name: key, CurrentValue: params[key] }));

      dispatch(updateCompanyInfo(payload))
        .then((res) => {
          form.resetFields();
          toast.info('Cập nhật thành công!', {
            position: toast.POSITION.TOP_CENTER,
            autoClose: TIME_SHOW_ALERT_MESS
          });
        })
        .catch((err) => {
          toast.error('Cập nhật thất bại', {
            position: toast.POSITION.TOP_CENTER,
            autoClose: TIME_SHOW_ALERT_MESS
          });
        });
    }
  };

  return (
    <>
      <Form
        form={form}
        name="basic"
        labelCol={{
          span: 8
        }}
        wrapperCol={{
          span: 16
        }}
        style={{
          maxWidth: 600
        }}
        onFinish={onUpdateEmailPassword}
        initialValues={{ email: mapValueToFieldReport(dataItems, 'Report_Company_Auto_Email') }}
        autoComplete="off"
      >
        <Form.Item
          label="Cập địa chỉ email:"
          name="Report_Company_Auto_Email"
          rules={[
            {
              pattern: /^[a-zA-Z0-9_.+-]+@[a-zA-Z0-9-]+\.[a-zA-Z0-9-.]+$/gm,
              required: true,
              message: 'Vui lòng nhập email!'
            }
          ]}
        >
          <Input size="large" />
        </Form.Item>

        <Form.Item
          label="Cập nhật mật khẩu email:"
          name="Report_Company_Auto_Email_Password"
          rules={[
            {
              required: true,
              message: 'NHập mật khẩu'
            }
          ]}
        >
          <Input.Password size="large" />
        </Form.Item>

        <Form.Item
          wrapperCol={{
            offset: 8,
            span: 16
          }}
        >
          <Button size="large" type="primary" htmlType="submit">
            <i className="fa fa-floppy-o"></i>
            <span className="mx-1"> Cập nhật </span>
          </Button>
        </Form.Item>
      </Form>
    </>
  );
};

export default memo(EmailTab);
