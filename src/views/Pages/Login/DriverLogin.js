import React, { Component } from 'react';
import LaddaButton, { SLIDE_UP } from 'react-ladda';
import { connect } from 'react-redux';
import { toast, ToastContainer } from 'react-toastify';
import {
  Card,
  CardBody,
  CardGroup,
  Col,
  Container,
  CustomInput,
  Form,
  FormGroup,
  Input,
  InputGroup,
  InputGroupAddon,
  InputGroupText,
  Label,
  Row
} from 'reactstrap';
import { signinDriver } from 'actions/authAction';
import LoginImage from 'assets/img/logistic2.png';
import { getSavedValue, removeKey, saveValue } from 'commons/authUtils';
import { isTrue } from 'commons/utils';
import { ACCESS_TOKEN, COMPANY_CODE, PASSWORD, SAVE_PWD, TIME_SHOW_ALERT_MESS, USERNAME } from 'const/common';
import { OverlayWrapper } from 'views/ConditionalWrapper';

import 'react-toastify/dist/ReactToastify.css';
// import LogisticBackgroundImage from '../../../assets/img/logistic2.jpg';

class Login extends Component {
  constructor(props) {
    super(props);
    this.state = {
      user: {
        username: '',
        password: '',
        companyCode: ''
      },
      errors: {
        username: '',
        password: '',
        companyCode: ''
      },
      isLocalhost: false,
      isSavePassword: false
    };
  }

  onChangeUserField = (field, event) => {
    const value = event.target.value;
    const currentUser = this.state.user;
    const newUser = {
      ...currentUser,
      [field]: value
    };
    this.setState({
      user: newUser
    });
    if (this.state.isSavePassword) {
      // Object.keys(newUser)
      saveValue(field, value);
    }
  };

  syncValidate() {
    const errors = {
      username: '',
      password: ''
    };
    let result = true;
    if (this.state.user.username === '') {
      errors.username = 'Hãy nhập tên đăng nhập';
      result = false;
    }
    if (this.state.user.password === '') {
      errors.password = 'Hãy nhập mật khẩu';
      result = false;
    }
    if (this.state.isLocalhost && this.state.user.companyCode === '') {
      errors.companyCode = 'Hãy nhập mã bảo mật';
      result = false;
    }
    this.setState({
      errors: errors
    });
    return result;
  }

  handleLogin() {
    this.props
      .signinDriver({ ...this.state.user, hostName: window.location.hostname })
      .then((res) => {
        let redirectUrl = this.getRedirectLocation();
        this.props.history.push(redirectUrl);
        // toast.info(this.props.alertMessage, {containerId: 'errorToast'})
      })
      .catch((error) => {
        toast.error(this.props.alertMessage, { containerId: 'errorToast', autoClose: TIME_SHOW_ALERT_MESS });
      });
  }

  onSubmit = (event) => {
    // console.log('Login onSubmit', this.props);
    event.preventDefault();
    const inputIsValid = this.syncValidate();
    if (inputIsValid) {
      this.handleLogin();
    }
  };

  getRedirectLocation() {
    let redirectUrl = '/';
    // console.log('getRedirectLocation', this.props);
    if (this.props.location.state && this.props.location.state.from && this.props.location.state.from.pathname) {
      redirectUrl = this.props.location.state.from.pathname;
    }
    // console.log('getRedirectLocation', redirectUrl);
    return redirectUrl;
  }

  checkAuthenticated() {
    const accessToken = localStorage.getItem(ACCESS_TOKEN);
    // console.log('Login componentDidMount',accessToken);
    if (accessToken !== undefined && accessToken !== null && accessToken !== 'undefined') {
      let redirectUrl = this.getRedirectLocation();
      this.props.history.push(redirectUrl);
    }
  }

  checkHost() {
    const isLocalhost =
      window.location.hostname.startsWith('192.168') || window.location.hostname.startsWith('localhost');
    this.setState({ isLocalhost });
  }

  checkSavePassword() {
    const isSavePassword = getSavedValue(SAVE_PWD, false);
    if (isSavePassword) {
      const username = getSavedValue(USERNAME, null);
      const password = getSavedValue(PASSWORD, null);
      const companyCode = getSavedValue(COMPANY_CODE, null);
      this.setState({
        isSavePassword: isTrue(isSavePassword),
        user: { username, password, companyCode }
      });
    }
  }

  componentDidMount() {
    this.checkAuthenticated();
    this.checkHost();
    this.checkSavePassword();
  }

  setSavePasswordFlag = (event) => {
    const checked = event.target.checked;
    this.setState({ isSavePassword: checked });
    const func = checked ? saveValue : removeKey;
    const fields = {
      [SAVE_PWD]: checked,
      [USERNAME]: this.state.user.username,
      [PASSWORD]: this.state.user.password,
      [COMPANY_CODE]: this.state.user.companyCode
    };
    Object.keys(fields).forEach((field) => {
      func.call(this, field, fields[field]);
    });
  };

  render() {
    const { isLocalhost } = this.state;
    return (
      <div className="app flex-row align-items-center">
        <OverlayWrapper className="1" active={this.props.loading}>
          <Container
            className="p-4"
            // style={{
            //   backgroundImage: `url(${LogisticBackgroundImage})`,
            //   backgroundSize: 'cover',
            //   backgroundRepeat: 'no-repeat',
            //   backgroundPosition: 'center center'}}
          >
            <Row className="justify-content-center 3">
              <Col lg={8} md={10}>
                <CardGroup>
                  <Card
                    className="p-4"
                    style={{
                      width: 400,
                      borderRight: '2px solid #c5c5c5',
                      boxShadow: '3px 0px red'
                    }}
                  >
                    <CardBody>
                      <Form onSubmit={(event) => this.onSubmit(event)}>
                        <h1>Đăng nhập</h1>
                        <p className="text-muted">Đăng nhập vào tài khoản của bạn</p>
                        <ToastContainer
                          enableMultiContainer
                          containerId={'errorToast'}
                          position={toast.POSITION.TOP_CENTER}
                        />
                        <FormGroup>
                          <Label style={{ fontWeight: 'bold' }}>Tên đăng nhập</Label>
                          <InputGroup className={this.state.errors.username === '' ? 'mb-3' : ''}>
                            <InputGroupAddon addonType="prepend">
                              <InputGroupText>
                                {/* <CIcon name='cil-user' size={'lg'} /> */}
                                <i className="fa fa-user"></i>
                              </InputGroupText>
                            </InputGroupAddon>
                            <Input
                              type="text"
                              placeholder="Tên đăng nhập"
                              autoComplete="username"
                              value={this.state.user.username}
                              onChange={(event) => this.onChangeUserField('username', event)}
                            />
                          </InputGroup>
                          {this.state.errors.username !== '' ? (
                            <div className="mb-3">
                              <span style={{ color: 'red' }}>{this.state.errors.username}</span>
                            </div>
                          ) : null}
                        </FormGroup>
                        <FormGroup>
                          <Label style={{ fontWeight: 'bold' }}>Mật khẩu</Label>
                          <InputGroup className={this.state.errors.password === '' ? 'mb-4' : ''}>
                            <InputGroupAddon addonType="prepend">
                              <InputGroupText>
                                {/* <CIcon name='cil-lock-locked' size={'lg'} /> */}
                                <i className="fa fa-lock"></i>
                              </InputGroupText>
                            </InputGroupAddon>
                            <Input
                              type="password"
                              placeholder="Mật khẩu"
                              autoComplete="current-password"
                              value={this.state.user.password}
                              onChange={(event) => this.onChangeUserField('password', event)}
                            />
                          </InputGroup>

                          {this.state.errors.password !== '' ? (
                            <div className="mb-4">
                              <span style={{ color: 'red' }}>{this.state.errors.password}</span>
                            </div>
                          ) : null}
                        </FormGroup>
                        {isLocalhost ? (
                          <FormGroup>
                            <Label style={{ fontWeight: 'bold' }}>Mã bảo mật</Label>
                            <InputGroup className={this.state.errors.username === '' ? 'mb-3' : ''}>
                              <InputGroupAddon addonType="prepend">
                                <InputGroupText>
                                  {/* <CIcon name='cil-key' size={'lg'} /> */}
                                  <i className="fa fa-key"></i>
                                </InputGroupText>
                              </InputGroupAddon>
                              <Input
                                type="password"
                                placeholder="Mã bảo mật"
                                autoComplete="companyCode"
                                value={this.state.user.companyCode}
                                onChange={(event) => this.onChangeUserField('companyCode', event)}
                              />
                            </InputGroup>
                            {this.state.errors.companyCode !== '' ? (
                              <div className="mb-3">
                                <span style={{ color: 'red' }}>{this.state.errors.companyCode}</span>
                              </div>
                            ) : null}
                          </FormGroup>
                        ) : null}
                        <Row form>
                          <Col>
                            <FormGroup>
                              <Label style={{ display: 'inline-flex' }}>
                                <CustomInput
                                  id="isSavePassword"
                                  type="checkbox"
                                  checked={this.state.isSavePassword}
                                  onChange={this.setSavePasswordFlag}
                                />
                                Lưu thông tin đăng nhập
                              </Label>
                            </FormGroup>
                          </Col>
                        </Row>
                        <Row>
                          <Col xs="12">
                            <LaddaButton
                              className="btn btn-ladda btn-primary px-4"
                              loading={this.props.loading}
                              onClick={(event) => this.onSubmit(event)}
                              // data-color="#20a8d8"
                              style={{
                                color: '#fff',
                                width: '100%',
                                borderRadius: 6
                              }}
                              data-style={SLIDE_UP}
                            >
                              Đăng nhập
                            </LaddaButton>
                          </Col>
                          {/* <Col xs="6" className="text-right">
                          <Button color="link" className="px-0">Quên mật khẩu?</Button>
                        </Col> */}
                        </Row>
                      </Form>
                    </CardBody>
                  </Card>
                  <Card
                    className="py-5 d-md-down-none"
                    style={{
                      width: 700,
                      backgroundImage: `url(${LoginImage})`,
                      // backgroundSize: '300px 250px',
                      backgroundSize: 'cover',
                      backgroundRepeat: 'no-repeat',
                      backgroundPosition: 'center center'
                    }}
                  >
                    <CardBody className="text-center">
                      <div>
                        {/* <h2>Đăng nhập để sử dụng dịch vụ</h2> */}
                        {/* <img src={LoginImage} alt="" width="100%" /> */}
                        {/* <Link to="/register">
                          <Button color="primary" className="mt-3" active tabIndex={-1}>Register Now!</Button>
                        </Link> */}
                      </div>
                    </CardBody>
                  </Card>
                </CardGroup>
              </Col>
            </Row>
          </Container>
        </OverlayWrapper>
      </div>
    );
  }
}

function mapStateToProps(state) {
  return {
    ...state.authStore
  };
}

export default connect(mapStateToProps, { signinDriver })(Login);
