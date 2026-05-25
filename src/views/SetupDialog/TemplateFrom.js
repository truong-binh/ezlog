import React, { memo } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { toast } from 'react-toastify';
import { DeleteTwoTone } from '@ant-design/icons';
import { fetchDeleteTemplate, fetchSaveTemplate, fetchTemplate } from 'actions';
import { Button, Form, Input, List, Modal, Space, Switch } from 'antd';
const TEMPLATE_LENGTH = 20;
function TemplateFrom({ data = [], screenName, openFom, setOpenFom }) {
  const [form] = Form.useForm();
  const dispatch = useDispatch();
  const { template, columns } = useSelector((state) => state.setupDialogStore);
  const ColumnName = Object.values(data)
    ?.filter((columnName) => columnName?.DisplayStatus)
    ?.map((columnName) => columnName?.index)
    .join(',');

  const onFinishFailed = (errorInfo) => {
    console.log('Failed:', errorInfo);
  };
  const delTemplate = (item) => {
    if (item?.Id)
      dispatch(fetchDeleteTemplate(item.Id))
        .then(() => {
          toast.info('Xóa thành công');

          getTemplates();
        })
        .catch((err) => {
          console.error(err);
          toast.error('Xóa thành công');
        });
  };
  const saveTemplate = (values) => {
    const params = {
      ...values,
      ColumnName,
      ScreenName: screenName
    };
    // console.log(params);

    dispatch(fetchSaveTemplate(params))
      .then(() => {
        toast.info('Lưu thành công');
        form.resetFields();
        getTemplates();
      })
      .catch((err) => {
        console.error(err);
        toast.error('Lưu không thành công');
      });
  };
  const getTemplates = () => {
    dispatch(fetchTemplate(screenName));
  };
  const closeModal = () => {
    setOpenFom();
  };
  return (
    <div className="position-relative" style={{ zIndex: 2000 }}>
      <Modal zIndex={1500} title="Mẫu" open={openFom} onCancel={() => setOpenFom()} footer={null}>
        <Form
          form={form}
          labelCol={{
            span: 4
          }}
          wrapperCol={{
            span: 10
          }}
          layout="horizontal"
          initialValues={{
            remember: true
          }}
          onFinish={saveTemplate}
          onFinishFailed={onFinishFailed}
          autoComplete="off"
        >
          <Form.Item
            label="Tên mẫu"
            name="TemplateName"
            rules={[
              {
                required: true,
                message: 'Vui lòng nhập tên mẫu!'
              }
            ]}
          >
            <Input />
          </Form.Item>

          <Form.Item label="Mặc định" name="IsDefault" valuePropName="checked">
            <Switch />
          </Form.Item>

          <Form.Item
            wrapperCol={{
              offset: 8,
              span: 16
            }}
          >
            <Space>
              <Button disabled={template?.length >= TEMPLATE_LENGTH} type="primary" htmlType="submit">
                Lưu
              </Button>
              <Button
                disabled={template?.length >= TEMPLATE_LENGTH}
                type="primary"
                onClick={() => {
                  form.submit();
                  closeModal();
                }}
              >
                Lưu và đóng
              </Button>
            </Space>
          </Form.Item>
        </Form>
        <span>
          {template?.length}/{TEMPLATE_LENGTH}
        </span>
        <div className="template_list border border-warning rounded w-full p-2">
          <List
            itemLayout="horizontal"
            dataSource={template?.map((item) => ({ ...item, title: item.TemplateName }))}
            renderItem={(item) => (
              <List.Item
                actions={[
                  <Button
                    icon={<DeleteTwoTone onClick={() => delTemplate(item)} twoToneColor="#eb2f96" />}
                    type="dashed"
                    danger
                  ></Button>
                ]}
              >
                {item.title}
              </List.Item>
            )}
          />{' '}
        </div>
      </Modal>
    </div>
  );
}

export default memo(TemplateFrom);
