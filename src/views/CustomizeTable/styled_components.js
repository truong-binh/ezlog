import { getLeftValue } from 'commons/utils';
import styled, { css } from 'styled-components';

const Wrapper = styled.tr`
  width: 100%;
  height: 30px;
  background: #d0cece;

  td {
    height: 30px;
    line-height: 30px;
    font-weight: 400;
    color: #333740;
    text-align: left;
    border-collapse: collapse;
    border: 1px solid #f1f1f2 !important;
  }
`;

const DeleteAll = styled.span`
  color: #f64d0a;
  font-weight: 500;
  cursor: pointer;
  border: 1px solid #f1f1f2 !important;
  &:after {
    position: relative;
    top: -1px;
    content: '\f2ed';
    margin-left: 7px;
    font-size: 10px;
    font-family: FontAwesome;
    -webkit-font-smoothing: antialiased;
  }
`;

const FreezeTr = styled.tr`
  ${({ freezeColumns, columns, sidebarShow, minimize }) => createFreezeColCss(freezeColumns, columns, sidebarShow, minimize)}
`;

function createFreezeColCss(freezeColumns, columns, sidebarShow, minimize = true) {
  let styles = '';
  let size = getLeftValue(sidebarShow, minimize);
  for (let colIndex of freezeColumns) {
    styles += `
      & td:nth-child(${colIndex}) {
        position: -webkit-sticky;
        position: sticky;
        left: ${size}px;
        z-index: 2;
        background: #cccc;
      }
      & th:nth-child(${colIndex}) {
        position: -webkit-sticky;
        position: sticky;
        left: ${size}px;
        z-index: 2;
        background: #cccc;
      }
    `;
    size += columns[colIndex - 1].Size;
  }
  return css`
    ${styles}
  `;
}

export { Wrapper, DeleteAll, FreezeTr };
