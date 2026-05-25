import React from 'react';
import { store } from 'store';

export const iconCard = 'icon_card';
export const titleSpan = 'title_span';
export const tableScroll = 'tableScroll';

export function renderHeaderCardTitle(title) {
  return (
    <React.Fragment>
      <i className={`fa fa-tasks ${iconCard}`}></i>
      <span>
        <span className={titleSpan}> {title}</span>
      </span>
    </React.Fragment>
  );
}

export function styleWithScrollTable(className) {
  const state = store.getState();
  // console.log("1", state.headerStore.isOpen);
  return `${className} ${!state.headerStore.isOpen ? 'tableScroll' : 'tableScroll tableScroll_max'}`;
}

export function styleWithScrollTableV2(className) {
  const state = store.getState();
  // console.log("1", state.headerStore.isOpen);
  return `${className} ${!state.headerStore.isOpen ? 'tableScrollV2' : 'tableScrollV2 tableScroll_maxV2'}`;
}

export function styleWithCard() {
  const state2 = store.getState();
  // console.log('2', state2.headerStore.isOpen);
  return `${!state2.headerStore.isOpen ? '' : 'card_max'}`;
}

export function renderColorBtnActionsTable(condition) {
  if (condition) return 'success';
  return 'danger';
}
export const headerPaging = 'header-table-actions-and-paging';
