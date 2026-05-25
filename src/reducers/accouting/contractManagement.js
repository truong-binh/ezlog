import { CONTRACT_MANAGEMENT_ACTIONS } from "actions/accounting/contractManagement";

const INIT_STATE = {
  listData: [],
  pagination: { pageNo: 1, pageSize: 20, totalRecord: 0 },
  customerList: [],
  customerNameMap: {},
  loading: false,
  typeMessage: "",
  message: "",
  isShowMessage: false,
  isCloseModal: false,
  uploadedFiles: [],
};

export default (state = INIT_STATE, action) => {
  switch (action.type) {
    // GET LIST
    case CONTRACT_MANAGEMENT_ACTIONS.GET_CONTRACT_LIST_PENDING: {
      return {
        ...state,
        loading: true,
        isShowMessage: false,
      };
    }
    case CONTRACT_MANAGEMENT_ACTIONS.GET_CONTRACT_LIST_FULFILLED: {
      const resData = action.payload.data?.data || action.payload.data || {};
      return {
        ...state,
        loading: false,
        listData: resData.Contracts || [],
        pagination: {
          pageNo: resData.Page || 1,
          pageSize: resData.PageSize || 20,
          totalRecord: resData.TotalCount || 0,
        },
        isCloseModal: false,
      };
    }
    case CONTRACT_MANAGEMENT_ACTIONS.GET_CUSTOMER_BY_ID_FULFILLED: {
      const customerData = action.payload.data?.data || action.payload.data || {};
      const id = customerData.Id;
      if (!id) return state;
      return {
        ...state,
        customerNameMap: {
          ...state.customerNameMap,
          [id]: customerData.CustomerName || customerData.Name || "",
        },
      };
    }
    case CONTRACT_MANAGEMENT_ACTIONS.GET_CONTRACT_LIST_REJECTED: {
      return {
        ...state,
        loading: false,
        isShowMessage: true,
        typeMessage: "error",
        message: "Không thể lấy được dữ liệu !",
        isCloseModal: false,
      };
    }

    // CREATE
    case CONTRACT_MANAGEMENT_ACTIONS.CREATE_CONTRACT_PENDING: {
      return {
        ...state,
        loading: true,
        isShowMessage: false,
        isCloseModal: false,
      };
    }
    case CONTRACT_MANAGEMENT_ACTIONS.CREATE_CONTRACT_FULFILLED: {
      return {
        ...state,
        loading: false,
        isShowMessage: true,
        typeMessage: "success",
        message: "Thêm mới hợp đồng thành công !",
        isCloseModal: true,
      };
    }
    case CONTRACT_MANAGEMENT_ACTIONS.CREATE_CONTRACT_REJECTED: {
      return {
        ...state,
        loading: false,
        isShowMessage: true,
        typeMessage: "error",
        message: "Không thể thêm mới hợp đồng !",
        isCloseModal: false,
      };
    }

    // UPDATE
    case CONTRACT_MANAGEMENT_ACTIONS.UPDATE_CONTRACT_PENDING: {
      return {
        ...state,
        loading: true,
        isShowMessage: false,
        isCloseModal: false,
      };
    }
    case CONTRACT_MANAGEMENT_ACTIONS.UPDATE_CONTRACT_FULFILLED: {
      return {
        ...state,
        loading: false,
        isShowMessage: true,
        typeMessage: "success",
        message: "Cập nhật hợp đồng thành công !",
        isCloseModal: true,
      };
    }
    case CONTRACT_MANAGEMENT_ACTIONS.UPDATE_CONTRACT_REJECTED: {
      return {
        ...state,
        loading: false,
        isShowMessage: true,
        typeMessage: "error",
        message: "Không thể cập nhật hợp đồng !",
        isCloseModal: false,
      };
    }

    // DELETE
    case CONTRACT_MANAGEMENT_ACTIONS.DELETE_CONTRACT_PENDING: {
      return {
        ...state,
        loading: true,
        isShowMessage: false,
        isCloseModal: false,
      };
    }
    case CONTRACT_MANAGEMENT_ACTIONS.DELETE_CONTRACT_FULFILLED: {
      return {
        ...state,
        loading: false,
        isShowMessage: true,
        typeMessage: "success",
        message: "Xóa hợp đồng thành công !",
        isCloseModal: true,
      };
    }
    case CONTRACT_MANAGEMENT_ACTIONS.DELETE_CONTRACT_REJECTED: {
      return {
        ...state,
        loading: false,
        isShowMessage: true,
        typeMessage: "error",
        message: "Không thể xóa hợp đồng !",
        isCloseModal: false,
      };
    }

    // GET CUSTOMER LIST
    case CONTRACT_MANAGEMENT_ACTIONS.GET_CUSTOMER_LIST_PENDING: {
      return {
        ...state,
      };
    }
    case CONTRACT_MANAGEMENT_ACTIONS.GET_CUSTOMER_LIST_FULFILLED: {
      const resData = action.payload.data?.data || action.payload.data || [];
      const list = Array.isArray(resData) ? resData : resData?.Items || resData?.Customers || resData?.CustomerInfos || [];
      return {
        ...state,
        customerList: list,
      };
    }
    case CONTRACT_MANAGEMENT_ACTIONS.GET_CUSTOMER_LIST_REJECTED: {
      return {
        ...state,
      };
    }

    // UPLOAD FILE
    case CONTRACT_MANAGEMENT_ACTIONS.UPLOAD_CONTRACT_FILE_PENDING: {
      return {
        ...state,
      };
    }
    case CONTRACT_MANAGEMENT_ACTIONS.UPLOAD_CONTRACT_FILE_FULFILLED: {
      return {
        ...state,
        uploadedFiles: [
          ...state.uploadedFiles,
          ...(Array.isArray(action.payload.data) ? action.payload.data : [action.payload.data]),
        ],
      };
    }
    case CONTRACT_MANAGEMENT_ACTIONS.UPLOAD_CONTRACT_FILE_REJECTED: {
      return {
        ...state,
        isShowMessage: true,
        typeMessage: "error",
        message: "Upload file thất bại !",
      };
    }

    // DELETE ATTACHMENT
    case CONTRACT_MANAGEMENT_ACTIONS.DELETE_ATTACHMENT_PENDING: {
      return {
        ...state,
        loading: true,
        isShowMessage: false,
      };
    }
    case CONTRACT_MANAGEMENT_ACTIONS.DELETE_ATTACHMENT_FULFILLED: {
      return {
        ...state,
        loading: false,
      };
    }
    case CONTRACT_MANAGEMENT_ACTIONS.DELETE_ATTACHMENT_REJECTED: {
      return {
        ...state,
        loading: false,
        isShowMessage: true,
        typeMessage: "error",
        message: "Không thể xóa file đính kèm !",
      };
    }

    case "UPDATE_SHOW_ALERT": {
      return {
        ...state,
        isShowMessage: false,
      };
    }

    default:
      return state;
  }
};
