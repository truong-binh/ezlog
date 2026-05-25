import React from 'react';
import { Card, CardBody, CardHeader, Col, Row } from 'reactstrap';
import styled from 'styled-components';
import CustomizeTable from 'views/CustomizeTable/CustomizeTable';

import { values } from './data';
const columns = [
  {
    index: 'name',
    label: 'Ten'
  },
  {
    index: 'phone',
    label: 'SDT'
  }
];

const Paragraph = styled.p`
  font-weight: normal;
  background: #fff59d;
  padding: 0.8em;
`;

const ExampleDetail2 = (props) => {
  return (
    <div>
      <Row>
        <Col>
          <Card>
            <CardHeader>hi</CardHeader>
            <CardBody>
              <Paragraph>
                This is the{' '}
                <a href="https://developer.mozilla.org/en-US/docs/Web/CSS/position#Sticky_positioning" target="_blank">
                  demo from MDN
                </a>
                . CSS <code>position: sticky</code> is supported in Firefox, Safari, and Chrome Canary (56+).
              </Paragraph>
              <hr />
              <CustomizeTable
                hover
                bordered
                striped
                responsive
                dataSource={values}
                column={columns}
                isBulkData
                pageSize={10}
                pagination={{
                  customizable: false
                }}
                allowSelection
              />
            </CardBody>
          </Card>
        </Col>
      </Row>
    </div>
  );
};

export default ExampleDetail2;
