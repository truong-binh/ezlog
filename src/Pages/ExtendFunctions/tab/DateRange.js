import React, { memo, useState } from 'react';
import { DateRangePicker } from 'react-dates';
import { debounce } from 'commons/utils';
import moment from 'moment';
function DateRange(props) {
  const [focusedInput, setFocusedInput] = useState(null);
  const [seachDate, setSeachDate] = useState({ startDate: moment(), endDate: moment() });
  const changSeachDate = debounce(({ startDate, endDate }) => props.onDatesChange({ startDate, endDate }), 1000);
  return (
    <>
      <DateRangePicker
        {...props}
        startDate={seachDate.startDate}
        endDate={seachDate.endDate}
        focusedInput={focusedInput}
        onDatesChange={({ startDate, endDate }) => {
          setSeachDate({ startDate, endDate });
          changSeachDate({ startDate, endDate });
        }}
        onFocusChange={(focusedInput) => setFocusedInput(focusedInput)}
      />
    </>
  );
}

export default DateRange;
