import {
  CREATE_WORKING_TYPE_FULFILLED,
  CREATE_WORKING_TYPE_PENDING,
  CREATE_WORKING_TYPE_REJECTED,
  DELETE_WORKING_TYPE_FULFILLED,
  DELETE_WORKING_TYPE_PENDING,
  DELETE_WORKING_TYPE_REJECTED,
  FETCH_ALL_WORKING_TYPES_FULFILLED,
  FETCH_ALL_WORKING_TYPES_PENDING,
  FETCH_ALL_WORKING_TYPES_REJECTED,
  FETCH_WORKING_TYPE_DETAIL_FULFILLED,
  FETCH_WORKING_TYPE_DETAIL_PENDING,
  FETCH_WORKING_TYPE_DETAIL_REJECTED,
  FETCH_WORKING_TYPES_FULFILLED,
  FETCH_WORKING_TYPES_PENDING,
  FETCH_WORKING_TYPES_REJECTED,
  SET_CLOSE_WORKING_TYPE_MODAL,
  SET_OPEN_WORKING_TYPE_MODAL,
  UPDATE_WORKING_TYPE_FULFILLED,
  UPDATE_WORKING_TYPE_PENDING,
  UPDATE_WORKING_TYPE_REJECTED} from 'actions';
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
  allWorkingTypes: [],
  // paging
  workingTypes: [],
  pagination: { pageNo: 1, pageSize: DEFAULT_PAGE_SIZE, totalRecord: 0 },
  listLoading: false,

  // add/edit modal
  isOpenFormModal: false, // Show/hidden update modal
  workingType: {},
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
    case SET_OPEN_WORKING_TYPE_MODAL: {
      console.log('reducer open form modal');
      return {
        ...state,
        isOpenFormModal: true,
        workingType: action.payload
      };
    }
    case SET_CLOSE_WORKING_TYPE_MODAL: {
      return {
        ...state,
        isOpenFormModal: false,
        workingType: INIT_STATE.workingType
      };
    }
    //#endregion

    //#region getall
    case FETCH_ALL_WORKING_TYPES_PENDING: {
      return {
        ...state,
        listLoading: true,
        showMessage: false
      };
    }
    case FETCH_ALL_WORKING_TYPES_FULFILLED: {
      return {
        ...state,
        listLoading: false,
        allWorkingTypes: action.payload.data.data,
        showMessage: false
      };
    }
    case FETCH_ALL_WORKING_TYPES_REJECTED: {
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
    case FETCH_WORKING_TYPES_PENDING: {
      return {
        ...state,
        listLoading: true,
        showMessage: false
      };
    }

    case FETCH_WORKING_TYPES_FULFILLED: {
      return {
        ...state,
        listLoading: false,
        workingTypes: action.payload.data.data ?? INIT_STATE.workingTypes,
        pagination: action.payload.data.pagination ?? INIT_STATE.pagination,
        showMessage: false
      };
    }
    case FETCH_WORKING_TYPES_REJECTED: {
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
    case CREATE_WORKING_TYPE_PENDING:
      return {
        ...state,
        formLoading: true
      };
    case CREATE_WORKING_TYPE_FULFILLED: {
      const workingType = action.payload.data;
      const workingTypes = state.workingTypes.map((item) => {
        return item.Id === workingType.Id ? workingType : item;
      });
      return {
        ...state,
        workingTypes: [...workingTypes],
        formLoading: false,
        showMessage: true,
        formAlertMessage: MSG_ADD_SUCCESS,
        messageType: MSG_TYPE_SUCCESS
      };
    }
    case CREATE_WORKING_TYPE_REJECTED: {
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
    case UPDATE_WORKING_TYPE_PENDING:
      return {
        ...state,
        formLoading: true,
        showMessage: false
      };
    case UPDATE_WORKING_TYPE_FULFILLED: {
      const workingType = action.meta;
      let workingTypes = [...state.workingTypes];
      workingTypes = workingTypes.map((item) => {
        return item.Id === workingType.Id ? workingType : item;
      });
      return {
        ...state,
        workingTypes,
        formLoading: false,
        showMessage: true,
        formAlertMessage: MSG_EDIT_SUCCESS,
        messageType: MSG_TYPE_SUCCESS
      };
    }
    case UPDATE_WORKING_TYPE_REJECTED: {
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
    case FETCH_WORKING_TYPE_DETAIL_PENDING:
      return {
        ...state,
        formLoading: true,
        showMessage: false
      };
    case FETCH_WORKING_TYPE_DETAIL_FULFILLED:
      return {
        ...state,
        workingType: action.payload.data,
        formLoading: false,
        showMessage: false
      };
    case FETCH_WORKING_TYPE_DETAIL_REJECTED:
      return {
        ...state,
        formLoading: false,
        showMessage: true,
        alertMessage: MSG_GET_DETAIL_FAILURE,
        messageType: MSG_TYPE_ERROR
      };
    //#endregion

    //#region delete data
    case DELETE_WORKING_TYPE_PENDING:
      return {
        ...state,
        deleteLoading: true
      };
    case DELETE_WORKING_TYPE_FULFILLED:
      return {
        ...state,
        isDelete: true,
        deleteLoading: false,
        showMessage: true,
        alertMessage: MSG_DELETE_SUCCESS,
        messageType: MSG_TYPE_SUCCESS
      };
    case DELETE_WORKING_TYPE_REJECTED: {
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

    default:
      return state;
  }
};
