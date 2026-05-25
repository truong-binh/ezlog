import React, { Children, memo, useMemo } from 'react';
import styled from 'styled-components';
function Pagination({ length = 9, children }) {
  const Pg = styled.div`
    display: flex;
    align-items: center;
    margin-right: 6px;
    margin-bottom: 6px;
    > button {
      // border-radius: 5px;
      height: 36px;
      display: inherit;
      align-items: center;
      border: none;
      color: #fff;
      background-color: #2eb85c;
      i {
        font-size: 28px;
        color: white;
      }
      &:hover {
        color: #fff;
        background-color: #26994d;
        border-color: #248f48;
      }
      &:disabled {
        opacity: 0.65;
      }
    }
    > .css-2b097c-container {
      min-width: 54px;
      .css-yk16xz-control {
        border-radius: 0px;
        min-height: 36px;
        height: 36px;
        border-color: #2eb85c;
        min-width:  ${length}ch;
      }
      .css-1pahdxg-control {
        min-width: ${length}ch;
      }
      .css-1hb7zxy-IndicatorsContainer {
        display: none;
      }
      .css-26l3qy-menu {
        .css-4ljt47-MenuList {
          &::-webkit-scrollbar {
            width: 10px;
          }
          &::-webkit-scrollbar-track {
            box-shadow: inset 0 0 5px grey;
            border-radius: 10px;
            background: #f1f1f1;
          }
          &::-webkit-scrollbar-thumb {
            background: #cccccc;
            border-radius: 10px;
          }
          &::-webkit-scrollbar-thumb:hover {
            background: #a2a1a1;
          }
        }
      }
    }
    button:nth-child(1) {
      border-radius: 5px 0px 0px 5px;
    }
    button:nth-child(3) {
      border-radius: 0px 5px 5px 0px;
    }
    .;
  `;

  return <Pg>{children}</Pg>;
}

export default memo(Pagination);
