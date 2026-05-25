import React, { memo, useEffect } from 'react';
import { useDispatch } from 'react-redux';
import { getTransportFeePhase } from 'actions/transportFeePhase';

import FormTranportFeePhase from './FormTranportFeePhase';
import TransportFeePhase from './TransportFeePhase';

// const CUSTOMER_TYPE_TRANPORT_FEE_PHASE = [CUSTOMER_TYPE.CUSTOMER, CUSTOMER_TYPE.TRANSPORT_COMPANY];

function Index({ PHASE_CATEGORY_ID_PROPS }) {
  const dispatch = useDispatch();

  const funsGetTransportFeePhase = () => {
    dispatch(getTransportFeePhase({ PhaseCategoryId: PHASE_CATEGORY_ID_PROPS }));
  };

  useEffect(() => {
    funsGetTransportFeePhase();
  }, []);

  return (
    <div>
      <TransportFeePhase funsGetTransportFeePhase={funsGetTransportFeePhase} />
      <FormTranportFeePhase
        funsGetTransportFeePhase={funsGetTransportFeePhase}
        PHASE_CATEGORY_ID_PROPS={PHASE_CATEGORY_ID_PROPS}
      />
    </div>
  );
}
export default memo(Index);
