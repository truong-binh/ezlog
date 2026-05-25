import { ROUTE_COST_REPORT_ACTIONS } from "actions/report/routeCost";

const INIT_STATE = {
  listPerPage: [],
  listSparepart: [],
  listAll: [],
  loading: false,
  typeMessage: "",
  message: "",
  isShowMessage: false,
  pagination: {},
  isCloseModal: false,
  isSearch: false,
};

export default (state = INIT_STATE, action) => {
  switch (action.type) {
    case ROUTE_COST_REPORT_ACTIONS.GET_ROUTE_COST_REPORT_PER_PAGE_PENDING: {
      return {
        ...state,
        loading: true,
        isShowMessage: false,
      };
    }
    case ROUTE_COST_REPORT_ACTIONS.GET_ROUTE_COST_REPORT_PER_PAGE_FULFILLED: {
      return {
        ...state,
        loading: false,
        listPerPage: action.payload.data.data,
        pagination: action.payload.data.pagination,
        isSearch: false,
      };
    }
    case ROUTE_COST_REPORT_ACTIONS.GET_ROUTE_COST_REPORT_PER_PAGE_REJECTED: {
      return {
        ...state,
        loading: false,
        isShowMessage: true,
        typeMessage: "error",
        message: "Không thể lấy được dữ liệu !",
      };
    }

    case ROUTE_COST_REPORT_ACTIONS.GET_ALL_REPAIR_PENDING: {
      return {
        ...state,
        loading: true,
        isShowMessage: false,
      };
    }
    case ROUTE_COST_REPORT_ACTIONS.GET_ALL_REPAIR_FULFILLED: {
      return {
        ...state,
        loading: false,
        listSparepart: action.payload.data.data,
      };
    }
    case ROUTE_COST_REPORT_ACTIONS.GET_ALL_REPAIR_REJECTED: {
      return {
        ...state,
        loading: false,
        isShowMessage: true,
        typeMessage: "error",
        message: "Không thể lấy được dữ liệu !",
      };
    }

    case "UPDATE_SHOW_ALERT": {
      return {
        ...state,
        isShowMessage: false,
      };
    }

    case ROUTE_COST_REPORT_ACTIONS.SEARCH_DATA_PENDING: {
      return {
        ...state,
        loading: true,
        isShowMessage: false,
      };
    }
    case ROUTE_COST_REPORT_ACTIONS.SEARCH_DATA_FULFILLED: {
      return {
        ...state,
        loading: false,
        isSearch: true,
        listPerPage: action.payload.data.data,
        pagination: action.payload.data.pagination,
      };
    }
    case ROUTE_COST_REPORT_ACTIONS.SEARCH_DATA_REJECTED: {
      return {
        ...state,
        loading: false,
        isShowMessage: true,
        typeMessage: "error",
        message: "Không thể lấy được dữ liệu !",
      };
    }
    case ROUTE_COST_REPORT_ACTIONS.UPDATE_DATA_PENDING: {
      return {
        ...state,
        loading: true,
        isShowMessage: false,
        isCloseModal: false,
      };
    }
    case ROUTE_COST_REPORT_ACTIONS.UPDATE_DATA_FULFILLED: {
      return {
        ...state,
        loading: false,
        isShowMessage: true,
        typeMessage: "success",
        message: "Cập nhật dữ liệu thành công !",
        isCloseModal: true,
      };
    }
    case ROUTE_COST_REPORT_ACTIONS.UPDATE_DATA_REJECTED: {
      return {
        ...state,
        loading: false,
        isShowMessage: true,
        typeMessage: "error",
        message: "Không thể cập nhật dữ liệu!",
        isCloseModal: false,
      };
    }
    case ROUTE_COST_REPORT_ACTIONS.GET_ALL_REPORT_ROUTECOST_PENDING: {
      return {
        ...state,
        loading: true,
        isShowMessage: false,
      };
    }
    case ROUTE_COST_REPORT_ACTIONS.GET_ALL_REPORT_ROUTECOST_FULFILLED: {
      return {
        ...state,
        loading: false,
        listAll: action.payload.data.data,
      };
    }
    case ROUTE_COST_REPORT_ACTIONS.GET_ALL_REPORT_ROUTECOST_REJECTED: {
      return {
        ...state,
        loading: false,
        isShowMessage: true,
        typeMessage: "error",
        message: "Không thể lấy được dữ liệu !",
      };
    }

    default:
      return state;
  }
};
