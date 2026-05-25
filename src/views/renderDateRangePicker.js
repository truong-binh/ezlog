import React, { PureComponent } from 'react';
import { DateRangePicker } from 'react-dates';

import 'react-dates/initialize';
import 'react-dates/lib/css/_datepicker.css';
import './react_dates_overrides.css';
import moment from 'moment';
import 'moment/locale/vi';

const VI_MONTHS = [
  'Tháng 1',
  'Tháng 2',
  'Tháng 3',
  'Tháng 4',
  'Tháng 5',
  'Tháng 6',
  'Tháng 7',
  'Tháng 8',
  'Tháng 9',
  'Tháng 10',
  'Tháng 11',
  'Tháng 12',
];

moment.locale('vi');

class renderDateRangePicker extends PureComponent {
  constructor(props) {
    super(props);
    this.state = {};
  }
  render() {
    const {
      input: { value, onChange },
      meta,
      ...rest
    } = this.props;
    const startDate = value?.startDate?.locale ? value.startDate.locale('vi') : value?.startDate;
    const endDate = value?.endDate?.locale ? value.endDate.locale('vi') : value?.endDate;
    return (
      <div>
        <DateRangePicker
          {...rest}
          startDate={startDate}
          startDatePlaceholderText="Từ ngày"
          endDatePlaceholderText="Đến ngày"
          startDateId="startDate"
          endDate={endDate}
          endDateId="endDate"
          onDatesChange={({ startDate, endDate }) => onChange({ startDate, endDate })}
          focusedInput={this.state.focusedInput}
          onFocusChange={(focusedInput) => this.setState({ focusedInput })}
          isOutsideRange={(day) => false}
          displayFormat="DD/MM/YYYY"
          monthFormat="MMMM YYYY"
          weekDayFormat="dd"
          renderMonthElement={({ month, onMonthSelect, onYearSelect }) => (
            <div style={{ display: 'flex', justifyContent: 'center', gap: 8, paddingBottom: 8 }}>
              <select
                value={month.month()}
                onChange={(event) => onMonthSelect(month, event.target.value)}
                style={{ padding: '4px 6px' }}
              >
                {VI_MONTHS.map((label, index) => (
                  <option key={label} value={index}>
                    {label}
                  </option>
                ))}
              </select>
              <select
                value={month.year()}
                onChange={(event) => onYearSelect(month, event.target.value)}
                style={{ padding: '4px 6px' }}
              >
                {Array.from({ length: 11 }, (_, index) => month.year() - 5 + index).map((year) => (
                  <option key={year} value={year}>
                    {year}
                  </option>
                ))}
              </select>
            </div>
          )}
          enableOutsideDays
          minimumNights={0}
        />
        {meta?.touched && meta?.error && <span style={{ color: 'red' }}>{meta?.error?.message}</span>}
      </div>
    );
  }
}

export default renderDateRangePicker;
