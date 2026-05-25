import 'react-dates/initialize';
import 'react-dates/lib/css/_datepicker.css';
import 'Pages/RepairWorkList/react_dates_overrides.css';

import { getDefaultBrowserDateFormatString } from 'commons/utils';
import React, { memo, useState } from 'react';
import { DateRangePicker } from 'react-dates';
import { Button, Col, InputGroup, InputGroupAddon, InputGroupText, Row } from 'reactstrap';
function HeaderSearch({ handleSetSearchValue, valueSearch }) {
  const [valueDate, setValueDate] = useState({
    startDate: valueSearch.startDate,
    endDate: valueSearch.endDate
  });

  const [focusedDate, setFocusedDate] = useState(null);

  return (
    <Row>
      <Col className="align-items-center">
        <div>
          <Row style={{ display: 'flex', justifyContent: 'flex-start' }}>
            <Col lg={6} md={6} xs={12}>
              <InputGroup>
                <InputGroupAddon className="searchTextIcon" addonType="prepend">
                  <InputGroupText>
                    <i className="fa fa-calendar font-italic">
                      {[2, 3].includes(valueSearch?.Mode) ? ' Ngày sửa chữa' : ' Ngày đề xuất'}
                    </i>
                  </InputGroupText>
                </InputGroupAddon>
                <DateRangePicker
                  startDate={valueDate.startDate}
                  startDatePlaceholderText="Từ ngày"
                  endDatePlaceholderText="Đến ngày"
                  startDateId="startDate"
                  endDate={valueDate.endDate}
                  endDateId="endDate"
                  onDatesChange={({ startDate, endDate }) => {
                    setValueDate({ startDate, endDate });
                  }}
                  onClose={({ startDate, endDate }) => {
                    setTimeout(() => {
                      handleSetSearchValue({
                        startDate,
                        endDate
                      });
                    }, 200);
                  }}
                  focusedInput={focusedDate}
                  onFocusChange={(focusedInput) => setFocusedDate(focusedInput)}
                  isOutsideRange={(day) => false}
                  displayFormat={() => getDefaultBrowserDateFormatString()}
                  enableOutsideDays
                  minimumNights={0}
                />
              </InputGroup>
            </Col>
          </Row>
        </div>
      </Col>
    </Row>
  );
}

export default memo(HeaderSearch);
