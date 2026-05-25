import { notification } from "antd";
import { isNullOrEmpty } from "commons/utils";
import httpClient from "HttpClient/index";
import api from "HttpClient/index";

export const uploadFile = (file) => {
  const formData = new FormData();
  const config = {
    headers: {
      "content-type": "multipart/form-data",
    },
  };
  formData.append("excelFile", file);
  return api.post(`/File/readContsFromExcel`, formData, config);
};

export const isUserInWorkingGroup = async (userId, workingGroupId) => {
  if (!userId || !workingGroupId) return false;
  const users = await httpClient
    .get(`/WorkGroupInfo/${workingGroupId}/UsersIn`, {
      params: { page: 1, pageSize: 1000 },
    })
    .then((res) => {
      return res?.data?.data ?? [];
    });

  const userItem = users.find((el) => el.Id == userId);
  return !isNullOrEmpty(userItem);
};

const key = "task-progress";
export async function pushCallBackQueueRunByStep(
  pushUrl,
  getStatusUrl,
  payload,
  onSearch,
) {
  const res = await httpClient.post(pushUrl, {
    ...payload,
    Url: `${import.meta.env.REACT_APP_HOST_URL}/api${payload.url}`,
  });
  const taskId = res.data?.data?.taskId;

  let interval = null;

  // Hiển thị notification ban đầu
  notification.open({
    key,
    message: "Vui lòng chờ. Đang xử lý dữ liệu...",
    description: "0% hoàn thành",
    duration: 0,
  });

  interval = setInterval(async () => {
    const res = await httpClient.get(getStatusUrl, {
      params: { task_id: taskId },
    });
    const total = res?.data?.data?.taskCountNumber ?? 0;
    const done = res?.data?.data?.processingCountNumber ?? 0;
    const percent = Math.round((done / total) * 100);

    notification.open({
      key,
      message: "Vui lòng chờ. Đang xử lý dữ liệu...",
      description: `${percent}% hoàn thành (${done}/${total})`,
      duration: 0,
    });

    if (done >= total) {
      clearInterval(interval);

      // Đóng notification tiến độ
      notification.destroy(key);

      // Mở thông báo thành công
      notification.success({
        message: "✅ Hoàn tất",
        description: "Đã xử lý xong!",
      });
      if (typeof onSearch === "function") {
        onSearch();
      }
    }
  }, 5000);
}
