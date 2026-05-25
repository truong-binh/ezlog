import {
  CREATE_QUOTATION_FULFILLED,
  CREATE_QUOTATION_PENDING,
  CREATE_QUOTATION_REJECTED,
  DELETE_FILE_QUOTATION_FULFILLED,
  DELETE_FILE_QUOTATION_PENDING,
  DELETE_FILE_QUOTATION_REJECTED,
  DELETE_QUOTATION_FULFILLED,
  DELETE_QUOTATION_PENDING,
  DELETE_QUOTATION_REJECTED,
  FETCH_ALL_QUOTATIONS_FULFILLED,
  FETCH_ALL_QUOTATIONS_PENDING,
  FETCH_ALL_QUOTATIONS_REJECTED,
  FETCH_QUOTATION_BY_ID_FULFILLED,
  FETCH_QUOTATION_BY_ID_PENDING,
  FETCH_QUOTATION_BY_ID_REJECTED,
  FETCH_QUOTATION_DETAIL_FULFILLED,
  FETCH_QUOTATION_DETAIL_PENDING,
  FETCH_QUOTATION_DETAIL_REJECTED,
  FETCH_QUOTATIONS_FULFILLED,
  FETCH_QUOTATIONS_PENDING,
  FETCH_QUOTATIONS_REJECTED,
  SET_CLOSE_QUOTATION_MODAL,
  SET_OPEN_QUOTATION_MODAL,
  UPDATE_QUOTATION_FULFILLED,
  UPDATE_QUOTATION_PENDING,
  UPDATE_QUOTATION_REJECTED} from 'actions';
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
  allQuotations: [],
  // paging
  quotations: [],
  pagination: { pageNo: 1, pageSize: DEFAULT_PAGE_SIZE, totalRecord: 0 },
  listLoading: false,

  // add/edit modal
  isOpenFormModal: false, // Show/hidden update modal
  quotation: {},
  formLoading: false,
  //delete
  deleteLoading: false,
  // other
  showMessage: false,
  alertMessage: '',
  formAlertMessage: '',
  messageType: '',
  typeForm: null
};

export default (state = INIT_STATE, action) => {
  switch (action.type) {
    //#region update modal
    case SET_OPEN_QUOTATION_MODAL: {
      console.log('reducer open form modal');
      return {
        ...state,
        isOpenFormModal: true,
        quotation: action.payload,
        typeForm: action.meta?.typeForm
      };
    }
    case SET_CLOSE_QUOTATION_MODAL: {
      return {
        ...state,
        isOpenFormModal: false,
        quotation: INIT_STATE.quotation
      };
    }
    //#endregion

    //#region getall
    case FETCH_ALL_QUOTATIONS_PENDING: {
      return {
        ...state,
        listLoading: true,
        showMessage: false
      };
    }
    case FETCH_ALL_QUOTATIONS_FULFILLED: {
      return {
        ...state,
        listLoading: false,
        allQuotations: action.payload.data.data,
        showMessage: false
      };
    }
    case FETCH_ALL_QUOTATIONS_REJECTED: {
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
    case FETCH_QUOTATIONS_PENDING: {
      return {
        ...state,
        listLoading: true,
        showMessage: false
      };
    }

    case FETCH_QUOTATIONS_FULFILLED: {
      return {
        ...state,
        listLoading: false,
        quotations: action.payload.data.data ?? INIT_STATE.quotations,
        pagination: action.payload.data.pagination ?? INIT_STATE.pagination,
        showMessage: false
      };
    }
    case FETCH_QUOTATIONS_REJECTED: {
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
    case CREATE_QUOTATION_PENDING:
      return {
        ...state,
        formLoading: true
      };
    case CREATE_QUOTATION_FULFILLED: {
      const quotation = action.payload.data;
      const quotations = state.quotations.map((item) => {
        return item.Id === quotation.Id ? quotation : item;
      });
      return {
        ...state,
        quotations: [...quotations],
        formLoading: false,
        showMessage: true,
        formAlertMessage: MSG_ADD_SUCCESS,
        messageType: MSG_TYPE_SUCCESS
      };
    }
    case CREATE_QUOTATION_REJECTED: {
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
    case UPDATE_QUOTATION_PENDING:
      return {
        ...state,
        formLoading: true,
        showMessage: false
      };
    case UPDATE_QUOTATION_FULFILLED: {
      const quotation = action.meta;
      let quotations = [...state.quotations];
      quotations = quotations.map((item) => {
        return item.Id === quotation.Id ? quotation : item;
      });
      return {
        ...state,
        quotations,
        formLoading: false,
        showMessage: true,
        formAlertMessage: MSG_EDIT_SUCCESS,
        messageType: MSG_TYPE_SUCCESS
      };
    }
    case UPDATE_QUOTATION_REJECTED: {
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
    case FETCH_QUOTATION_DETAIL_PENDING:
      return {
        ...state,
        formLoading: true,
        showMessage: false
      };
    case FETCH_QUOTATION_DETAIL_FULFILLED:
      return {
        ...state,
        quotation: action.payload.data,
        formLoading: false,
        showMessage: false
      };
    case FETCH_QUOTATION_DETAIL_REJECTED:
      return {
        ...state,
        formLoading: false,
        showMessage: true,
        alertMessage: MSG_GET_DETAIL_FAILURE,
        messageType: MSG_TYPE_ERROR
      };
    //#endregion

    //#region delete data
    case DELETE_QUOTATION_PENDING:
      return {
        ...state,
        deleteLoading: true
      };
    case DELETE_QUOTATION_FULFILLED:
      return {
        ...state,
        isDelete: true,
        deleteLoading: false,
        showMessage: true,
        alertMessage: MSG_DELETE_SUCCESS,
        messageType: MSG_TYPE_SUCCESS
      };
    case DELETE_QUOTATION_REJECTED: {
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

    //#region  get detail
    case FETCH_QUOTATION_BY_ID_PENDING:
      return {
        ...state,
        formLoading: true,
        showMessage: false
      };
    case FETCH_QUOTATION_BY_ID_FULFILLED:
      return {
        ...state,
        quotationRequest: action.payload.data.data,
        formLoading: false,
        showMessage: false
      };
    case FETCH_QUOTATION_BY_ID_REJECTED:
      return {
        ...state,
        formLoading: false,
        showMessage: true,
        alertMessage: MSG_GET_DETAIL_FAILURE,
        messageType: MSG_TYPE_ERROR
      };

    // delete files
    case DELETE_FILE_QUOTATION_PENDING:
      return {
        ...state,
        isLoading: true,
        isMsg: false
      };

    case DELETE_FILE_QUOTATION_FULFILLED:
      return {
        ...state,
        isLoading: false,
        typeMessage: 'success',
        isMsg: false
        // msg: 'Xóa dữ liệu thành công'
      };

    case DELETE_FILE_QUOTATION_REJECTED:
      return {
        ...state,
        isLoading: false,
        typeMessage: 'error',
        isMsg: true,
        formAlertMessage: getErrorMessage(action, 'Xóa file thất bại!')
      };
    //#endregion

    default:
      return state;
  }
};
