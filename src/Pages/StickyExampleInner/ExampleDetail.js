import React from 'react';
import { Card, CardBody, CardHeader, Col, Row, Table } from 'reactstrap';
import styled from 'styled-components';

import { values } from './data';

// const Header = styled.dl`
//   background: #b8c1c8;
//   border-bottom: 1px solid #989ea4;
//   border-top: 1px solid #717d85;
//   color: #fff;
//   margin: 0;
//   padding: 2px 0 0 12px;
//   position: -webkit-sticky;
//   position: sticky;
//   top: -1px;
// `;

const StickyTh = styled.th`
  background: #b8c1c8;
  border-bottom: 1px solid #989ea4;
  border-top: 1px solid #717d85;
  color: #fff;
  margin: 0;
  padding: 2px 0 0 12px;
  position: -webkit-sticky;
  position: sticky;
  top: 250;
`;

const Paragraph = styled.p`
  font-weight: normal;
  background: #fff59d;
  padding: 0.8em;
`;

const columns = ['name', 'phone'];

class Example extends React.Component {
  render() {
    return (
      <div>
        <Row>
          <Col>
            <Card>
              <CardHeader>hi</CardHeader>
              <CardBody>
                <Paragraph>
                  This is the{' '}
                  <a
                    href="https://developer.mozilla.org/en-US/docs/Web/CSS/position#Sticky_positioning"
                    // eslint-disable-next-line react/jsx-no-target-blank
                    target="_blank"
                  >
                    demo from MDN
                  </a>
                  . CSS <code>position: sticky</code> is supported in Firefox, Safari, and Chrome Canary (56+).
                </Paragraph>
                <hr />
                <Table>
                  <thead>
                    <tr>
                      <StickyTh>STT</StickyTh>
                      <StickyTh>Tên</StickyTh>
                      <StickyTh>SĐT</StickyTh>
                    </tr>
                  </thead>
                  <tbody>
                    {values.map((value, index) => {
                      return (
                        <tr key={index}>
                          <td>{index + 1}</td>
                          {columns.map((column, columnIndex) => (
                            <td key={columnIndex}>{value[column]}</td>
                          ))}
                        </tr>
                      );
                    })}
                  </tbody>
                </Table>
              </CardBody>
            </Card>
          </Col>
        </Row>
      </div>
    );
  }
}

export default Example;
