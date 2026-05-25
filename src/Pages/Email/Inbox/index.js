import React, { Component } from 'react';
import { Card, CardBody } from 'reactstrap';
import CIcon from '@coreui/icons-react';
import {
  CBadge,
  CButton,
  CButtonGroup,
  CButtonToolbar,
  CDropdown,
  CDropdownItem,
  CDropdownMenu,
  CDropdownToggle
} from '@coreui/react';
class Inbox extends Component {
  constructor(props) {
    super(props);
    this.state = {
      content: '',
      body: '<h3>Haha</h3><p>hihi</p><b>lmao</b>',
      inbox: [1, 1]
    };
  }

  render() {
    return (
      <div>
        <Card>
          <CardBody>
            <CButtonToolbar className="p-3">
              <CButtonGroup>
                <CButton color="light">
                  <CIcon name="cil-envelope-closed" />
                </CButton>
                <CButton color="light">
                  <CIcon name="cil-star" />
                </CButton>
                <CButton color="light">
                  <CIcon name="cil-bookmark" />
                </CButton>
              </CButtonGroup>
              <CButtonGroup className={'mr-1'}>
                <CButton color="light">
                  <CIcon name="cil-share" />
                </CButton>
                <CButton color="light">
                  <CIcon name="cil-share-all" />
                </CButton>
                <CButton color="light">
                  <CIcon name="cil-share-boxed" />
                </CButton>
              </CButtonGroup>
              <CButton color="light" className={'mr-1'}>
                <CIcon name="cil-trash" />
              </CButton>
              <CDropdown>
                <CDropdownToggle caret color="light">
                  <CIcon name="cil-tags" />
                </CDropdownToggle>
                <CDropdownMenu>
                  <CDropdownItem>
                    add label <CBadge color="secondary">Home</CBadge>
                  </CDropdownItem>
                  <CDropdownItem>
                    add label <CBadge color="info">Job</CBadge>
                  </CDropdownItem>
                  <CDropdownItem>
                    add label <CBadge color="success">Clients</CBadge>
                  </CDropdownItem>
                  <CDropdownItem>
                    add label <CBadge color="warning">News</CBadge>
                  </CDropdownItem>
                </CDropdownMenu>
              </CDropdown>
              <CButtonGroup className="c-float-right">
                <CButton color="light">
                  <CIcon name="cil-chevron-left" />
                </CButton>
                <CButton color="light">
                  <CIcon name="cil-chevron-right" />
                </CButton>
              </CButtonGroup>
            </CButtonToolbar>
            {this.state.inbox.map((item, i) => {
              return (
                <div key={i}>
                  <div className="c-messages">
                    <div style={{ display: 'flex', justifyContent: 'space-around' }} className="c-message">
                      <div className="c-message-actions">
                        <CIcon name="cil-star" />
                      </div>
                      <div className="c-message-details" style={{ width: '97%' }}>
                        <div className="c-message-headers" style={{ display: 'flex', justifyContent: 'space-between' }}>
                          <div className="c-message-headers-from">Lukasz Holeczek</div>
                          <div className="c-message-headers-date">
                            <CIcon name="cil-paperclip" /> Today, 3:47 PM
                          </div>
                        </div>
                        <a href="/email/message">
                          <h5 className="c-message-headers-subject">Subject</h5>
                        </a>
                        <div
                          className="c-message-body"
                          style={{
                            overflow: 'hidden',
                            whiteSpace: 'nowrap' /* Don't forget this one */,
                            textOverflow: 'ellipsis'
                          }}
                        >
                          {/* <div dangerouslySetInnerHTML={{ __html: this.state.body }} /> */}
                          Lorem ipsum dolor sit amet, consectetur adipisicing elit, sed do eiusmod tempor incididunt ut
                          labore et dolore magna aliqua. Ut enim ad minim veniam, quis nostrud exercitation ullamco
                          laboris nisi ut aliquip ex ea commodo consequat. Duis aute irure dolor in reprehenderit in
                          voluptate velit esse cillum dolore eu fugiat nulla pariatur.
                        </div>
                      </div>
                    </div>
                  </div>
                  <hr />
                </div>
              );
            })}
          </CardBody>
        </Card>
      </div>
    );
  }
}

export default Inbox;
