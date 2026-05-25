/* eslint-disable jsx-a11y/anchor-is-valid */
import React, { Component } from 'react';
import ReactQuill from 'react-quill';
import { Button, Card, CardBody, Col, Row } from 'reactstrap';
import CIcon from '@coreui/icons-react';
import {
  CBadge,
  CButton,
  CButtonGroup,
  CButtonToolbar,
  CDropdown,
  CDropdownItem,
  CDropdownMenu,
  CDropdownToggle,
  CForm,
  CFormGroup
} from '@coreui/react';
import { saveAs } from 'file-saver';

import 'quill/dist/quill.snow.css';
import 'Pages/Email/quill.css';

class Message extends Component {
  constructor(props) {
    super(props);

    this.state = {
      content: '',
      body: '<h3>Haha</h3><p>hihi</p><b>lmao</b>',
      attachments: []
    };
    this.fileInput = React.createRef();
    this.modules = {
      toolbar: [
        ['bold', 'italic', 'underline', 'strike'], // toggled buttons
        ['blockquote', 'code-block'],
        [{ header: 1 }, { header: 2 }], // custom button values
        [{ list: 'ordered' }, { list: 'bullet' }],
        [{ script: 'sub' }, { script: 'super' }], // superscript/subscript
        [{ indent: '-1' }, { indent: '+1' }], // outdent/indent
        [{ direction: 'rtl' }], // text direction
        [{ size: ['small', false, 'large', 'huge'] }], // custom dropdown
        [{ header: [1, 2, 3, 4, 5, 6, false] }],
        [{ color: [] }, { background: [] }], // dropdown with defaults from theme
        [{ font: [] }],
        [{ align: [] }],
        ['clean'] // remove formatting button
      ]
    };
  }

  handleChangeContent(content) {
    this.setState({
      content: content
    });
  }

  handleChangeFiles(e) {
    // add file ot list
    const files = e.target.files;
    let currentFileList = [...this.state.attachments];
    files.forEach((file) => {
      currentFileList.push(file);
    });
    this.setState({
      attachments: currentFileList
    });
  }
  toFloat(number) {
    const result = Number(parseFloat(number).toFixed(2));
    return !isNaN(result) ? result : null;
  }

  removeFile(index) {
    let currentFileList = [...this.state.attachments];
    currentFileList.splice(index, 1);
    this.setState({
      attachments: currentFileList
    });
  }
  saveFile(file) {
    saveAs(new Blob([file]), file.name);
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

            <div className="c-messages">
              <div className="c-message p-3">
                <div className="c-message-details">
                  <div className="c-message-headers">
                    <div className="c-message-headers-from">Lukasz Holeczek</div>
                    <div className="c-message-headers-date">
                      <CIcon name="cil-paperclip" /> Today, 3:47 PM
                    </div>
                    <div className="c-message-headers-subject">
                      Lorem ipsum dolor sit amet, consectetur adipisicing elit.
                    </div>
                  </div>

                  <hr />
                  <div className="c-message-body">
                    <div dangerouslySetInnerHTML={{ __html: this.state.body }} />
                  </div>
                  <hr />

                  <CForm className="mt-3">
                    <CFormGroup>
                      <Row>
                        <Col>
                          {this.state.attachments.map((attachment, i) => {
                            return (
                              <div key={i}>
                                <a
                                  onClick={() => this.saveFile(attachment)}
                                  style={{
                                    whiteSpace: 'nowrap',
                                    overflow: 'hidden',
                                    textOverflow: 'ellipsis',
                                    width: 30
                                  }}
                                >
                                  {attachment.name}{' '}
                                </a>{' '}
                                <i className="fa fa-times" aria-hidden="true" onClick={() => this.removeFile(i)} />
                              </div>
                            );
                          })}
                          <br />
                          <input
                            ref={this.fileInput}
                            type="file"
                            name="file"
                            id="exampleFile"
                            multiple
                            onChange={(e) => this.handleChangeFiles(e)}
                            style={{ display: 'none' }}
                          />
                          <Button
                            onClick={() => {
                              this.fileInput.current.click();
                            }}
                          >
                            {' '}
                            Select File{' '}
                          </Button>
                        </Col>
                      </Row>
                      <br />
                      <Row>
                        <Col>
                          <ReactQuill
                            style={{ width: '100%' }}
                            onChange={(content) => this.handleChangeContent(content)}
                            value={this.state.content}
                            modules={this.modules}
                          />
                        </Col>
                      </Row>
                    </CFormGroup>
                    <CFormGroup>
                      <CButton color="success" tabIndex="3" type="submit">
                        Send message
                      </CButton>
                    </CFormGroup>
                  </CForm>
                </div>
              </div>
            </div>
          </CardBody>
        </Card>
      </div>
    );
  }
}

export default Message;
