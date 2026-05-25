// define const actions
export const STATUS_ACCOUNTING_ACTIONS = {
  UPDATE_STATUS_PAYMENT_ON_BEHAFT: "UPDATE_STATUS_PAYMENT_ON_BEHAFT",
  UPDATE_STATUS_SETTLEMENT_ORDER: "UPDATE_STATUS_SETTLEMENT_ORDER",
  UPDATE_STATUS_SETTLEMENT_FOLLOW_CUSTOMERS:
    "UPDATE_STATUS_SETTLEMENT_FOLLOW_CUSTOMERS",
};

export const updateStatusPaymentBehaft = (payload) => {
  return {
    type: "UPDATE_STATUS_PAYMENT_ON_BEHAFT",
    payload: payload,
  };
};

export const updateStatusSettlementOrder = (payload) => {
  return {
    type: "UPDATE_STATUS_SETTLEMENT_ORDER",
    payload: payload,
  };
};

export const updateStatusSettlementCustomers = (payload) => {
  return {
    type: "UPDATE_STATUS_SETTLEMENT_FOLLOW_CUSTOMERS",
    payload: payload,
  };
};
