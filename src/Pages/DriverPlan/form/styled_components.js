import { isNull } from 'commons/utils';
import styled, { css } from 'styled-components';

const Th = styled.th`
  ${({ width }) => {
    if (!isNull(width)) {
      return css`
        width: ${width}px;
        max-width: ${width}px;
      `;
    }
  }}
`;
// primary  #321fdb;
// success  #2eb85c;
// info     #39f;
// warning  #f9b115;
// danger   #e55353;

const Icon = styled.div`
  display: inline-block;
  font-weight: 400;
  text-align: center;
  vertical-align: middle;
  color: #fff;
  background-color: #2eb85c;
  margin-right: 15px;
  margin-bottom: 0px;
  margin-top: 5px;

  ${({ size }) => {
    if (size === 'sm') {
      return css`
        padding: 0.25rem 0.5rem;
        font-size: 0.78rem;
        line-height: 1.5;
        border-radius: 0.4rem;
      `;
    } else if (size === 'md') {
      return css``;
    } else if (size === 'lg') {
      return css``;
    }
  }}
`;

export { Th, Icon };
