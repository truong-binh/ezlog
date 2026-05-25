import { SHIPPING_LINE_ACTIONS } from "actions/shippingLine";

const dataMessageExist = ["Hãng tàu đã tồn tại"];

const INIT_STATE = {
  listPerPage: [],
  loading: false,
  typeMessage: "",
  message: "",
  isShowMessage: false,
  pagination: {},
  isCloseModal: false,
  listAll: [],
  isSearch: false,
};

export default (state = INIT_STATE, action) => {
  switch (action.type) {
    case SHIPPING_LINE_ACTIONS.GET_SHIPPING_LINE_PER_PAGE_PENDING: {
      return {
        ...state,
        loading: true,
        isShowMessage: false,
      };
    }
    case SHIPPING_LINE_ACTIONS.GET_SHIPPING_LINE_PER_PAGE_FULFILLED: {
      return {
        ...state,
        loading: false,
        listPerPage: action.payload.data.data,
        pagination: action.payload.data.pagination,
        isSearch: false,
        isCloseModal: false,
      };
    }
    case SHIPPING_LINE_ACTIONS.GET_SHIPPING_LINE_PER_PAGE_REJECTED: {
      return {
        ...state,
        loading: false,
        isShowMessage: true,
        typeMessage: "error",
        isCloseModal: false,
        message: "Không thể lấy được dữ liệu !",
      };
    }

    case SHIPPING_LINE_ACTIONS.CREATE_SHIPPING_LINE_PENDING: {
      return {
        ...state,
        loading: true,
        isShowMessage: false,
        isCloseModal: false,
      };
    }
    case SHIPPING_LINE_ACTIONS.CREATE_SHIPPING_LINE_FULFILLED: {
      return {
        ...state,
        loading: false,
        typeMessage: "success",
        message: "Thêm mới dữ liệu thành công !",
        isShowMessage: true,
        isCloseModal: true,
      };
    }
    case SHIPPING_LINE_ACTIONS.CREATE_SHIPPING_LINE_REJECTED:
      const messageError = action.payload.response.data.message + "";
      let check = dataMessageExist.includes(messageError);
      return {
        ...state,
        loading: false,
        message: check ? messageError : "Thêm dữ liệu thất bại",
        //   message: messageError,
        isShowMessage: true,
        typeMessage: "error",
        isCloseModal: false,
      };

    case SHIPPING_LINE_ACTIONS.DELETE_SHIPPING_LINE_PENDING: {
      return {
        ...state,
        loading: true,
        isShowMessage: false,
      };
    }
    case SHIPPING_LINE_ACTIONS.DELETE_SHIPPING_LINE_FULFILLED: {
      //   let afterDeleteArray = state.listPerPage.filter((obj) => {
      //     return obj.Id !== action.meta.shippingLineId;
      //   });
      //   console.log(afterDeleteArray);
      return {
        ...state,
        loading: false,
        typeMessage: "success",
        message: "Xóa dữ liệu thành công",
        isShowMessage: true,
        // listPerPage: afterDeleteArray,
      };
    }
    case SHIPPING_LINE_ACTIONS.DELETE_SHIPPING_LINE_REJECTED: {
      return {
        ...state,
        loading: false,
        message: "Xóa dữ liệu thất bại",
        isShowMessage: true,
        typeMessage: "error",
      };
    }

    case SHIPPING_LINE_ACTIONS.UPDATE_SHIPPING_LINE_PENDING: {
      return {
        ...state,
        loading: true,
        isShowMessage: false,
        isCloseModal: false,
      };
    }
    case SHIPPING_LINE_ACTIONS.UPDATE_SHIPPING_LINE_FULFILLED: {
      return {
        ...state,
        loading: false,
        typeMessage: "success",
        message: "Cập nhật dữ liệu thành công",
        isShowMessage: true,
        isCloseModal: true,
      };
    }
    case SHIPPING_LINE_ACTIONS.UPDATE_SHIPPING_LINE_REJECTED: {
      const messageError = action.payload.response.data.message + "";
      let check = dataMessageExist.includes(messageError);
      return {
        ...state,
        loading: false,
        message: check ? messageError : "Cập nhật dữ liệu thất bại",
        isShowMessage: true,
        typeMessage: "error",
        isCloseModal: false,
      };
    }

    case "UPDATE_SHOW_ALERT": {
      return {
        ...state,
        isShowMessage: false,
      };
    }

    case SHIPPING_LINE_ACTIONS.SEARCH_DATA_PENDING: {
      return {
        ...state,
        loading: true,
        isShowMessage: false,
      };
    }
    case SHIPPING_LINE_ACTIONS.SEARCH_DATA_FULFILLED: {
      return {
        ...state,
        loading: false,
        isSearch: true,
        listPerPage: action.payload.data.data,
        pagination: action.payload.data.pagination,
      };
    }
    case SHIPPING_LINE_ACTIONS.SEARCH_DATA_REJECTED: {
      return {
        ...state,
        loading: false,
        isShowMessage: true,
        typeMessage: "error",
        message: "Không thể lấy được dữ liệu !",
      };
    }
    case SHIPPING_LINE_ACTIONS.GET_ALL_SHIPPING_LINE_FULFILLED: {
      return {
        ...state,
        loading: false,
        listAll: action.payload.data.data,
      };
    }
    default:
      return state;
  }
};
