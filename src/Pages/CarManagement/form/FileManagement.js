import React, { useEffect, useState } from "react";
import {
  FileImageOutlined,
  VerticalAlignBottomOutlined,
} from "@ant-design/icons";
import { Button, Upload } from "antd";
import { saveAs } from "file-saver";
import httpClient from "HttpClient";

function FileManagement({ record }) {
  const [fileList, setFileList] = useState([]);

  const getFiles = (id) => {
    if (!id) return;
    httpClient
      .get(`/tractortrailerinfo/getFile/${id}`)
      .then((res) => {
        console.log("res", res);
        const data = res?.data?.data ?? [];
        const reMapData =
          data?.map((el) => {
            return {
              ...el,
              url: `${import.meta.env.REACT_APP_HOST_URL}/${el?.Url}`,
              name: el?.Name,
              status: "done",
            };
          }) ?? [];
        setFileList(reMapData);
      })
      .catch(() => {});
  };

  useEffect(() => {
    if (record?.Id) {
      getFiles(record.Id);
    }
  }, []);

  const handleUpload = async ({ file, onSuccess, onError, onProgress }) => {
    if (file.status !== "done") {
      const formData = new FormData();
      formData.append("file", file);
      try {
        const response = await httpClient.post(
          `/tractortrailerinfo/upload/${record.Id}`,
          formData,
          {
            headers: {
              "Content-Type": "multipart/form-data",
            },
            onUploadProgress: (progressEvent) => {
              onProgress({
                percent: (progressEvent.loaded / progressEvent.total) * 100,
              });
            },
          },
        );
        const resultStatus = response?.data?.status;
        if (resultStatus == 200) {
          onSuccess();
          getFiles(record?.Id);
        }
      } catch (error) {
        console.error("Upload error:", error);
        onError(error);
      }
    }
  };

  const handleRemove = async (file) => {
    try {
      if (file?.Id) {
        const formData = new FormData();
        formData.append("ListId", file.Id + "");
        await httpClient
          .delete(
            `/tractortrailerinfo/delete/file`,
            { data: formData },
            {
              headers: {
                "Content-Type": "multipart/form-data",
              },
            },
          )
          .then(() => {
            getFiles(record?.Id);
          });
        //   const pathsSubmit = uploadPaths?.filter((el) => el?.uid !== file.uid);
      }
    } catch (error) {
      console.error("Remove error:", error);
    }
  };

  const handleDownload = (event, file) => {
    event.preventDefault();
    if (file.url) {
      saveAs(file.url, file.name);
    } else {
      console.error("URL không hợp lệ:", file.url);
    }
  };

  const isImageFile = (file) => {
    return (
      file.name.endsWith(".jpg") ||
      file.name.endsWith(".png") ||
      file.name.endsWith(".jpeg")
    );
  };

  return (
    <Upload
      customRequest={handleUpload}
      listType="picture"
      fileList={fileList}
      accept=".jpg,.png,.jpeg.mp4,.avi,.wmv,.m4v,.mpg,.pdf,.xlsx,.xls,.xlsm,.csv,.doc,.docx"
      multiple
      onRemove={handleRemove}
      onChange={({ fileList }) => setFileList(fileList)}
      showUploadList={{
        showDownloadIcon: true,
        // eslint-disable-next-line react/display-name
        downloadIcon: (file) =>
          isImageFile(file) ? (
            <a onClick={(event) => handleDownload(event, file)}>
              <VerticalAlignBottomOutlined />
            </a>
          ) : (
            <VerticalAlignBottomOutlined />
          ),
        showRemoveIcon: true,
      }}
    >
      <Button type="primary" icon={<FileImageOutlined />}>
        Tải lên tệp đính kèm
      </Button>
    </Upload>
  );
}

export default FileManagement;
