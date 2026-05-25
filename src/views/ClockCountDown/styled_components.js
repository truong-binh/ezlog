import styled, { css } from 'styled-components';

export const ClockContainer = styled.div`
  display: flex;
  justify-content: space-between;  
  position: fixed;
  bottom: 0px;
  right: 20px;
  z-index: 200;
  text-align: center;
  vertical-align: middle;
  border-radius: 50%;
  ${({ size }) => {
    return css`
      width: ${size ? size + 15 : 85}px;
      height: ${size ? size : 80}px;
    `;
  }}
`;
