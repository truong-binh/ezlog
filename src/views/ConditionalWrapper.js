import React, { Fragment, memo, useEffect, useState } from 'react';
import LoadingOverlay from 'react-loading-overlay';
import { SyncLoader } from 'react-spinners';
import TableLoading from 'views/OverlayLayer/OverlayLayer';

import 'assets/css/ConditionalWrapper.css';

export const ConditionalWrapper = ({ condition, wrapper, children }) => (condition ? wrapper(children) : children);

export const ExampleWrapper = ({ condition, children }) => {
  return (
    <Fragment>
      <ConditionalWrapper
        condition={condition}
        wrapper={(children) => (
          <LoadingOverlay active={condition} spinner text="Đang xử lý. Hãy đợi một chút...">
            {children}
          </LoadingOverlay>
        )}
      >
        {children}
      </ConditionalWrapper>
    </Fragment>
  );
};

const OverlayW = function ({ active, children }) {
  const [isActive, setIsActive] = useState(true);
  const [childrenAll, setChildernAll] = useState(null);
  useEffect(() => {
    setChildernAll(children);
    setIsActive(active);
  }, [active, children]);
  // render() {
  return (
    <Fragment>
      <LoadingOverlay
        className="LoadingOverlayCenter"
        active={isActive}
        spinner={
          <div>
            <SyncLoader color={'#00BFFF'} size={15} />
          </div>
        }
        text="Đang xử lý dữ liệu"
      >
        {childrenAll}
      </LoadingOverlay>
    </Fragment>
  );
  // }
};
export const OverlayWrapper = memo(OverlayW);
export class TableLoadingWrapper extends React.PureComponent {
  render() {
    return (
      <Fragment>
        <ConditionalWrapper
          condition={this.props.loading}
          wrapper={(children) => (
            <Fragment>
              {children}
              <div className="text-center">
                <TableLoading></TableLoading>
                <br />
                <span>Đang xử lý dữ liệu...</span>
              </div>
            </Fragment>
          )}
        >
          {this.props.children}
        </ConditionalWrapper>
      </Fragment>
    );
  }
}
