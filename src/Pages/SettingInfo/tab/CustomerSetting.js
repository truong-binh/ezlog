import { getSettingInfoByGroupId, updateCompanyInfo } from "actions";
import {
  Button,
  Col,
  Form,
  Input,
  Row,
} from "antd";
import { mapValueToFieldReport } from "commons/utils";
import { SETTING_INFO_GROUPS_IDS } from "const/common";
import React, { memo, useMemo, useState } from "react";
import { useEffect } from "react";
import { useDispatch, useSelector } from "react-redux";
import { toast } from "react-toastify";

import UploadImage from "./UploandImage";

const getBase64 = (file) =>
  new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.readAsDataURL(file);
    reader.onload = () => resolve(reader.result);
    reader.onerror = (error) => reject(error);
  });
function CustomerSeting() {
  const dispatch = useDispatch();
  const [form] = Form.useForm();
  const [fileList, setFileList] = useState([]);
  const { dataItems } = useSelector((state) => state.settingInfoStore);
  useEffect(() => {
    getSettingInfo();
  }, []);
  const onFinish = (data) => {
    console.log("Success:", data);
    const { upload, ...values } = data;
    const payload = Object.keys(values).map((key) => ({
      Name: key,
      CurrentValue: values[key],
    }));
    dispatch(updateCompanyInfo(payload))
      .then(() => {
        toast.info("Cập nhật thành công");
        getSettingInfo();
      })
      .catch((error) => {
        console.error(error);
        toast.error("Cập nhật thất bại");
      });
  };
  const onFinishFailed = (errorInfo) => {
    console.log("Failed:", errorInfo);
  };
  const getSettingInfo = () => {
    // dispatch(resetSettingInfo());
    // dispatch(getAllSettingInfo());

    dispatch(getSettingInfoByGroupId(SETTING_INFO_GROUPS_IDS.COMPANY_INFO));
  };

  const normFile = (e) => {
    console.log("Upload event:", e);
    if (Array.isArray(e)) {
      return e;
    }
    return e?.fileList;
  };

  const initialValues = useMemo(
    () => ({
      Report_Company_Name: mapValueToFieldReport(
        dataItems,
        "Report_Company_Name",
      ),
      Report_Company_Tax_Code: mapValueToFieldReport(
        dataItems,
        "Report_Company_Tax_Code",
      ),
      Report_Company_Address: mapValueToFieldReport(
        dataItems,
        "Report_Company_Address",
      ),
      Report_Company_Phone: mapValueToFieldReport(
        dataItems,
        "Report_Company_Phone",
      ),
      Report_Company_Email: mapValueToFieldReport(
        dataItems,
        "Report_Company_Email",
      ),
      Report_Company_Website: mapValueToFieldReport(
        dataItems,
        "Report_Company_Website",
      ),
    }),
    [dataItems],
  );
  useEffect(() => {
    setFileList([
      {
        uid: "-1",
        name: "Logo",
        status: "done",
        url: mapValueToFieldReport(dataItems, "Report_Company_Url_Logo"),
      },
    ]);
  }, []);
  // console.log(dataItems, initialValues);
  useEffect(() => {
    form.resetFields();
  }, [dataItems, initialValues]);
  return (
    <Row>
      <Col xs={24}>
        <div className="mt-4">
          <Form
            form={form}
            initialValues={initialValues}
            name="basic"
            labelCol={{
              span: 8,
            }}
            wrapperCol={{
              span: 16,
            }}
            style={{
              maxWidth: 600,
            }}
            onFinish={onFinish}
            onFinishFailed={onFinishFailed}
            autoComplete="off"
          >
            <Form.Item
              label="Tên công ty:"
              name="Report_Company_Name"
              rules={[
                {
                  required: true,
                  message: "Vui lòng nhập tên công ty!",
                },
              ]}
            >
              <Input size="large" />
            </Form.Item>
            <Form.Item
              label="Mã số thuế"
              name="Report_Company_Tax_Code"
              rules={[
                {
                  required: true,
                  message: "Vui lòng nhập mã số thuế",
                },
              ]}
            >
              <Input size="large" />
            </Form.Item>
            <Form.Item
              label="Địa chỉ"
              name="Report_Company_Address"
              rules={[
                {
                  required: true,
                  message: "Vui lòng nhập địa chỉ",
                },
              ]}
            >
              <Input size="large" />
            </Form.Item>
            <Form.Item
              label="Số điện thoại"
              name="Report_Company_Phone"
              rules={[
                {
                  pattern: /(84|0+([1-9]{1}))+([0-9]{8})\b/g,
                  required: true,
                  message: "Vui lòng nhập số điện thoại!",
                },
              ]}
            >
              <Input size="large" />
            </Form.Item>{" "}
            <Form.Item
              label="Email"
              name="Report_Company_Email"
              rules={[
                {
                  pattern: /^[a-zA-Z0-9_.+-]+@[a-zA-Z0-9-]+\.[a-zA-Z0-9-.]+$/gm,
                  required: true,
                  message: "Vui lòng nhập email!",
                },
              ]}
            >
              <Input size="large" />
            </Form.Item>
            <Form.Item
              label="Website"
              name="Report_Company_Website"
              rules={[
                {
                  pattern:
                    /((([A-Za-z]{3,9}:(?:\/\/)?)(?:[\-;:&=\+\$,\w]+@)?[A-Za-z0-9\.\-]+|(?:www\.|[\-;:&=\+\$,\w]+@)[A-Za-z0-9\.\-]+)((?:\/[\+~%\/\.\w\-_]*)?\??(?:[\-\+=&;%@\.\w_]*)#?(?:[\.\!\/\\\w]*))?)/,
                  required: true,
                  message: "Vui lòng nhập địa chỉ website!",
                },
              ]}
            >
              <Input size="large" />
            </Form.Item>
            <Form.Item name="upload" label="Logo" getValueFromEvent={normFile}>
              <UploadImage
                getSettingInfo={getSettingInfo}
                fileList={fileList}
                setFileList={setFileList}
              />
            </Form.Item>
            <Form.Item
              wrapperCol={{
                offset: 8,
                span: 16,
              }}
            >
              <Button size="large" type="primary" htmlType="submit">
                Cập nhật thông tin
              </Button>
            </Form.Item>
          </Form>
        </div>
      </Col>
    </Row>
  );
}

export default memo(CustomerSeting);
