import {
  CREATE_DAILY_TRANSPORT_PLAN_FULFILLED,
  CREATE_DAILY_TRANSPORT_PLAN_PENDING,
  CREATE_DAILY_TRANSPORT_PLAN_REJECTED,
  DELETE_DAILY_TRANSPORT_PLAN_FULFILLED,
  DELETE_DAILY_TRANSPORT_PLAN_PENDING,
  DELETE_DAILY_TRANSPORT_PLAN_REJECTED,
  FETCH_ALL_DAILY_TRANSPORT_PLANS_FULFILLED,
  FETCH_ALL_DAILY_TRANSPORT_PLANS_PENDING,
  FETCH_ALL_DAILY_TRANSPORT_PLANS_REJECTED,
  FETCH_DAILY_TRANSPORT_PLAN_DETAIL_FULFILLED,
  FETCH_DAILY_TRANSPORT_PLAN_DETAIL_PENDING,
  FETCH_DAILY_TRANSPORT_PLAN_DETAIL_REJECTED,
  FETCH_DAILY_TRANSPORT_PLANS_FULFILLED,
  FETCH_DAILY_TRANSPORT_PLANS_PENDING,
  FETCH_DAILY_TRANSPORT_PLANS_REJECTED,
  FETCH_DAILY_TRANSPORT_PLANS_V2_FULFILLED,
  FETCH_DAILY_TRANSPORT_PLANS_V2_PENDING,
  FETCH_DAILY_TRANSPORT_PLANS_V2_REJECTED,
  SET_CLOSE_DAILY_TRANSPORT_PLAN_MODAL,
  SET_OPEN_DAILY_TRANSPORT_PLAN_MODAL,
  UPDATE_DAILY_TRANSPORT_PLAN_FULFILLED,
  UPDATE_DAILY_TRANSPORT_PLAN_INFO_FULFILLED,
  UPDATE_DAILY_TRANSPORT_PLAN_INFO_PENDING,
  UPDATE_DAILY_TRANSPORT_PLAN_INFO_REJECTED,
  UPDATE_DAILY_TRANSPORT_PLAN_PENDING,
  UPDATE_DAILY_TRANSPORT_PLAN_REJECTED} from 'actions';
import { getErrorMessage } from 'commons/ReducerUtils';
import {
  DEFAULT_PAGE_SIZE,
  MSG_ADD_FAILURE,
  MSG_ADD_SUCCESS,
  MSG_DELETE_FAILURE,
  MSG_DELETE_SUCCESS,
  MSG_EDIT_FAILURE,
  MSG_EDIT_SUCCESS,
  MSG_GET_DETAIL_FAILURE,
  MSG_PAGING_FAILURE,
  MSG_TYPE_ERROR,
  MSG_TYPE_SUCCESS} from 'const/common';
const INIT_STATE = {
  //combobox: get all
  allDailyTransportPlans: [],
  // paging
  dailyTransportPlans: [],
  pagination: { pageNo: 1, pageSize: DEFAULT_PAGE_SIZE, totalRecord: 0 },
  listLoading: false,

  // add/edit modal
  isOpenFormModal: false, // Show/hidden update modal
  dailyTransportPlan: {},
  formLoading: false,
  //delete
  deleteLoading: false,
  // other
  showMessage: false,
  alertMessage: '',
  formAlertMessage: '',
  messageType: ''
};

export default (state = INIT_STATE, action) => {
  switch (action.type) {
    //#region update modal
    case SET_OPEN_DAILY_TRANSPORT_PLAN_MODAL: {
      return {
        ...state,
        isOpenFormModal: true,
        dailyTransportPlan: action.payload
      };
    }
    case SET_CLOSE_DAILY_TRANSPORT_PLAN_MODAL: {
      return {
        ...state,
        isOpenFormModal: false,
        dailyTransportPlan: INIT_STATE.dailyTransportPlan
      };
    }
    //#endregion

    //#region getall
    case FETCH_ALL_DAILY_TRANSPORT_PLANS_PENDING: {
      return {
        ...state,
        listLoading: true,
        showMessage: false
      };
    }
    case FETCH_ALL_DAILY_TRANSPORT_PLANS_FULFILLED: {
      return {
        ...state,
        listLoading: false,
        allDailyTransportPlans: action.payload.data.data,
        showMessage: false
      };
    }
    case FETCH_ALL_DAILY_TRANSPORT_PLANS_REJECTED: {
      return {
        ...state,
        listLoading: false,
        showMessage: true,
        alertMessage: MSG_PAGING_FAILURE,
        messageType: MSG_TYPE_ERROR
      };
    }
    //#endregion

    //#region paging
    case FETCH_DAILY_TRANSPORT_PLANS_PENDING: {
      return {
        ...state,
        listLoading: true,
        showMessage: false
      };
    }

    case FETCH_DAILY_TRANSPORT_PLANS_FULFILLED: {
      return {
        ...state,
        listLoading: false,
        dailyTransportPlans: action.payload.data.data ?? INIT_STATE.dailyTransportPlans,
        pagination: action.payload.data.pagination ?? INIT_STATE.pagination,
        showMessage: false
      };
    }
    case FETCH_DAILY_TRANSPORT_PLANS_REJECTED: {
      return {
        ...state,
        listLoading: false,
        showMessage: true,
        alertMessage: MSG_PAGING_FAILURE,
        messageType: MSG_TYPE_ERROR
      };
    }

    case FETCH_DAILY_TRANSPORT_PLANS_V2_PENDING: {
      return {
        ...state,
        listLoading: true,
        showMessage: false
      };
    }

    case FETCH_DAILY_TRANSPORT_PLANS_V2_FULFILLED: {
      return {
        ...state,
        listLoading: false,
        dailyTransportPlans: action.payload.data.data ?? INIT_STATE.dailyTransportPlans,
        pagination: action.payload.data.pagination ?? INIT_STATE.pagination,
        showMessage: false
      };
    }
    case FETCH_DAILY_TRANSPORT_PLANS_V2_REJECTED: {
      return {
        ...state,
        listLoading: false,
        showMessage: true,
        alertMessage: MSG_PAGING_FAILURE,
        messageType: MSG_TYPE_ERROR
      };
    }
    //#endregion

    //#region create data
    case CREATE_DAILY_TRANSPORT_PLAN_PENDING:
      return {
        ...state,
        formLoading: true
      };
    case CREATE_DAILY_TRANSPORT_PLAN_FULFILLED: {
      const dailyTransportPlan = action.payload.data;
      const dailyTransportPlans = state.dailyTransportPlans.map((item) => {
        return item.Id === dailyTransportPlan.Id ? dailyTransportPlan : item;
      });
      return {
        ...state,
        dailyTransportPlans: [...dailyTransportPlans],
        formLoading: false,
        showMessage: true,
        formAlertMessage: MSG_ADD_SUCCESS,
        messageType: MSG_TYPE_SUCCESS
      };
    }
    case CREATE_DAILY_TRANSPORT_PLAN_REJECTED: {
      const alertMessage = getErrorMessage(action, MSG_ADD_FAILURE);
      return {
        ...state,
        formLoading: false,
        showMessage: true,
        formAlertMessage: alertMessage,
        messageType: MSG_TYPE_ERROR
      };
    }
    //#endregion

    //#region update data
    case UPDATE_DAILY_TRANSPORT_PLAN_PENDING:
      return {
        ...state,
        formLoading: true,
        showMessage: false
      };
    case UPDATE_DAILY_TRANSPORT_PLAN_FULFILLED: {
      const dailyTransportPlan = action.meta;
      let dailyTransportPlans = [...state.dailyTransportPlans];
      dailyTransportPlans = dailyTransportPlans.map((item) => {
        return item.Id === dailyTransportPlan.Id ? dailyTransportPlan : item;
      });
      return {
        ...state,
        dailyTransportPlans,
        formLoading: false,
        showMessage: true,
        formAlertMessage: MSG_EDIT_SUCCESS,
        messageType: MSG_TYPE_SUCCESS
      };
    }
    case UPDATE_DAILY_TRANSPORT_PLAN_REJECTED: {
      const alertMessage = getErrorMessage(action, MSG_EDIT_FAILURE);
      return {
        ...state,
        formLoading: false,
        showMessage: true,
        formAlertMessage: alertMessage,
        messageType: MSG_TYPE_ERROR
      };
    }
    //#endregion

    //#region  get detail
    case FETCH_DAILY_TRANSPORT_PLAN_DETAIL_PENDING:
      return {
        ...state,
        formLoading: true,
        showMessage: false
      };
    case FETCH_DAILY_TRANSPORT_PLAN_DETAIL_FULFILLED:
      return {
        ...state,
        dailyTransportPlan: action.payload.data,
        formLoading: false,
        showMessage: false
      };
    case FETCH_DAILY_TRANSPORT_PLAN_DETAIL_REJECTED:
      return {
        ...state,
        formLoading: false,
        showMessage: true,
        alertMessage: MSG_GET_DETAIL_FAILURE,
        messageType: MSG_TYPE_ERROR
      };
    //#endregion

    //#region delete data
    case DELETE_DAILY_TRANSPORT_PLAN_PENDING:
      return {
        ...state,
        deleteLoading: true
      };
    case DELETE_DAILY_TRANSPORT_PLAN_FULFILLED:
      return {
        ...state,
        isDelete: true,
        deleteLoading: false,
        showMessage: true,
        alertMessage: 'Đã xóa thành công kế hoạch hôm nay',
        messageType: MSG_TYPE_SUCCESS
      };
    case DELETE_DAILY_TRANSPORT_PLAN_REJECTED: {
      const alertMessage = getErrorMessage(action, MSG_DELETE_FAILURE);
      return {
        ...state,
        deleteLoading: false,
        showMessage: true,
        alertMessage: alertMessage,
        messageType: MSG_TYPE_ERROR
      };
    }
    //#endregion

    //#region update daily
    case UPDATE_DAILY_TRANSPORT_PLAN_INFO_PENDING:
      return {
        ...state,
        formLoading: true,
        showMessage: false
      };
    case UPDATE_DAILY_TRANSPORT_PLAN_INFO_FULFILLED: {
      const dailyTransportPlan = action.meta;
      let dailyTransportPlans = [...state.dailyTransportPlans];
      dailyTransportPlans = dailyTransportPlans.map((item) => {
        return item.Id === dailyTransportPlan.Id ? dailyTransportPlan : item;
      });
      return {
        ...state,
        dailyTransportPlans,
        formLoading: false,
        showMessage: true,
        formAlertMessage: MSG_EDIT_SUCCESS,
        messageType: MSG_TYPE_SUCCESS
      };
    }
    case UPDATE_DAILY_TRANSPORT_PLAN_INFO_REJECTED: {
      const alertMessage = getErrorMessage(action, MSG_EDIT_FAILURE);
      return {
        ...state,
        formLoading: false,
        showMessage: true,
        formAlertMessage: alertMessage,
        messageType: MSG_TYPE_ERROR
      };
    }
    //#endregion

    default:
      return state;
  }
};
