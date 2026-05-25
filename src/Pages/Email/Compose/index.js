import React, { Component } from 'react';
import ReactQuill from 'react-quill';
import { Button, Card, CardBody, Col, Form, FormGroup, Input, Label, Row } from 'reactstrap';
import { saveAs } from 'file-saver';

import 'quill/dist/quill.snow.css';
import 'Pages/Email/quill.css';

class Compose extends Component {
  constructor(props) {
    super(props);
    this.state = {
      content: '',
      subject: '',
      to: '',
      cc: [],
      bcc: [],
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
  handleSend() {
    // handle send
  }
  handleDiscard() {
    // handle discard
  }
  handleChangeHeader(e, key) {
    let value = JSON.stringify(e.target.value);
    switch (key) {
      case 'subject':
        this.setState({
          subject: value
        });
        break;
      case 'to':
        this.setState({
          to: value.split(';')
        });
        break;
      case 'cc':
        this.setState({
          cc: value.split(';')
        });
        break;
      case 'bcc':
        this.setState({
          bcc: value.split(';')
        });
        break;
      default:
        break;
    }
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
        <Row>
          <Col>
            <Card>
              <CardBody>
                <Form>
                  <FormGroup row>
                    <Label for="subject" xs={2} sm={1}>
                      Subject:
                    </Label>
                    <Col xs={10} sm={11}>
                      <Input
                        type="text"
                        placeholder="Type subject"
                        onChange={(e) => this.handleChangeHeader(e, 'subject')}
                      />
                    </Col>
                  </FormGroup>
                  <FormGroup row>
                    <Label for="to" xs={2} sm={1}>
                      To:
                    </Label>
                    <Col xs={10} sm={11}>
                      <Input type="text" placeholder="Type to" onChange={(e) => this.handleChangeHeader(e, 'to')} />
                    </Col>
                  </FormGroup>
                  <FormGroup row>
                    <Label for="cc" xs={2} sm={1}>
                      CC:
                    </Label>
                    <Col xs={10} sm={11}>
                      <Input type="text" placeholder="Type cc" onChange={(e) => this.handleChangeHeader(e, 'cc')} />
                    </Col>
                  </FormGroup>
                  <FormGroup row>
                    <Label for="bcc" xs={2} sm={1}>
                      BCC:
                    </Label>
                    <Col xs={10} sm={11}>
                      <Input type="text" placeholder="Type bcc" onChange={(e) => this.handleChangeHeader(e, 'bcc')} />
                    </Col>
                  </FormGroup>
                  <Row>
                    <Col md={{ size: 11, offset: 1 }}>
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
                    <Col md={{ size: 11, offset: 1 }}>
                      <ReactQuill
                        style={{ width: '100%' }}
                        onChange={(content) => this.handleChangeContent(content)}
                        value={this.state.content}
                        modules={this.modules}
                      />
                    </Col>
                  </Row>
                  <br />
                  <Row>
                    <Col md={{ size: 11, offset: 1 }}>
                      <Button type="button" color="success" onChange={() => this.handleSend()}>
                        Send
                      </Button>{' '}
                      <Button type="button" color="secondary" onChange={() => this.handleDiscard()}>
                        Discard
                      </Button>
                    </Col>
                  </Row>
                </Form>
              </CardBody>
            </Card>
          </Col>
        </Row>
      </div>
    );
  }
}

export default Compose;
