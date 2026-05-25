import { STATUS_ACCOUNTING_ACTIONS } from "actions/accounting/statusAccounting";

const INIT_STATE = {
  statusPayBehaft: "",
  statusSettlementOrder: "",
  statusSettlementCustomer: "",
};

export default (state = INIT_STATE, action) => {
  switch (action.type) {
    case STATUS_ACCOUNTING_ACTIONS.UPDATE_STATUS_PAYMENT_ON_BEHAFT: {
      return {
        ...state,
        statusPayBehaft: action.payload,
      };
    }
    case STATUS_ACCOUNTING_ACTIONS.UPDATE_STATUS_SETTLEMENT_ORDER: {
      return {
        ...state,
        statusSettlementOrder: action.payload,
      };
    }
    case STATUS_ACCOUNTING_ACTIONS.UPDATE_STATUS_SETTLEMENT_FOLLOW_CUSTOMERS: {
      return {
        ...state,
        statusSettlementCustomer: action.payload,
      };
    }

    default:
      return { ...state };
  }
};
