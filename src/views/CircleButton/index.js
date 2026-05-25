import styled, { css } from 'styled-components';

const CircleButton = styled.button`
  display: flex;
  justify-content: center;
  height: 20px;
  width: 20px;
  margin: 8px 5px 0px 0px;
  border-radius: 50%;
  border: 1px solid #e3e9f3;
  cursor: pointer;
  &:focus {
    outline: 0;
  }
  :disabled {
    opacity: 0.4;
  }
  :hover {
    box-shadow: 0 0 10px yellow;
  }
  &:disabled {
    cursor: not-allowed;
  }

  ${({ isRemoveButton, isDetailBtn }) => {
    if (isRemoveButton) {
      return css`
        &:after {
          content: '\f068';
          font-family: FontAwesome;
          font-size: 10px;
          line-height: 18px;
          color: #007eff;
        }
      `;
    }

    if (isDetailBtn) {
      return css`
        &:after {
          content: '\f013';
          font-family: FontAwesome;
          font-size: 10px;
          line-height: 18px;
          color: #007eff;
        }
      `;
    }

    return css`
      &:after {
        content: '\f067';
        font-family: FontAwesome;
        font-size: 10px;
        line-height: 18px;
        color: #007eff;
      }
    `;
  }}

  ${({ disabled }) => {
    if (disabled) {
      return css`
        &:after {
          pointer-events: none;
        }
      `;
    }
  }}
`;

export default CircleButton;
