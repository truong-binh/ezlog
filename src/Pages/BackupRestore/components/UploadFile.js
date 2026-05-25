import React, { useState } from 'react';
import { useDispatch } from 'react-redux';
import { CloudUploadOutlined } from '@ant-design/icons';
import { Upload } from 'antd';
const { Dragger } = Upload;
const getBase64 = (file) =>
  new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.readAsDataURL(file);
    reader.onload = () => resolve(reader.result);
    reader.onerror = (error) => reject(error);
  });
const UploadFile = ({ getSettingInfo, fileList, setFileList }) => {
  const dispatch = useDispatch();
  const [previewOpen, setPreviewOpen] = useState(false);
  const [previewImage, setPreviewImage] = useState('');
  const [previewTitle, setPreviewTitle] = useState('');

  const handleCancel = () => setPreviewOpen(false);
  const handlePreview = async (file) => {
    if (!file.url && !file.preview) {
      file.preview = await getBase64(file.originFileObj);
    }
    setPreviewImage(file.url || file.preview);
    setPreviewOpen(true);
    setPreviewTitle(file.name || file.url.substring(file.url.lastIndexOf('/') + 1));
  };
  const handleChange = ({ fileList: newFileList }) => {
    setFileList(newFileList);
  };
  const uploadButton = (
    <div>
      <p className="ant-upload-drag-icon">
        <CloudUploadOutlined style={{ fontSize: '5rem' }} />
      </p>
      <p className="ant-upload-text">Nhấp hoặc kéo tệp vào khu vực này để tải lên</p>
    </div>
  );
  const dummyRequest = ({ file, onSuccess, ...res }) => {
    let formData = new FormData();
    const data = new Blob([file]);
    formData.append('File', data);
    console.log(formData, data);

    // dispatch(updateLogo(formData)).then(() => {
    //   getSettingInfo();
    onSuccess('ok');
    // });
  };
  return (
    <>
      <Dragger
        onRemove={() => {
          console.log('removed');
          setFileList(null);
        }}
        maxCount={1}
        accept="/*.bak"
        customRequest={dummyRequest}
        listType="picture-card"
        fileList={fileList}
        onChange={handleChange}
        showUploadList={{ showPreviewIcon: false, showRemoveIcon: true }}
      >
        {uploadButton}
      </Dragger>
    </>
  );
};
export default UploadFile;
