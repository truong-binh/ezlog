import React, { Component } from 'react';
import LaddaButton, { SLIDE_UP } from 'react-ladda';
import { connect } from 'react-redux';
import { toast, ToastContainer } from 'react-toastify';
import {
  Button,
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
  Label,
  Row
} from 'reactstrap';
import { CommentOutlined, CustomerServiceOutlined } from '@ant-design/icons';
import { getAllSettingInfo } from 'actions';
import { signinUser } from 'actions/authAction';
import { FloatButton } from 'antd';
// import backgroundTet from 'assets/img/backgroundTet2.png';
import backgroundTet from 'assets/img/3004.png';
// import leftbg from 'assets/img/bg-login-image.svg';
import { getSavedValue, removeKey, saveValue } from 'commons/authUtils';
import { isNullOrEmpty, isTrue } from 'commons/utils';
import {
  ACCESS_TOKEN,
  COMPANY_CODE,
  PASSWORD,
  SAVE_PWD,
  SECRET_KEY,
  TIME_SHOW_ALERT_MESS,
  USERNAME
} from 'const/common';
import SimpleCrypto from 'simple-crypto-js';

import 'react-toastify/dist/ReactToastify.css';
import { CheckCircleOutlined, ReadOutlined, PhoneOutlined } from '@ant-design/icons';
import { ZOOM_IN } from 'react-ladda/dist/constants';

const simpleCrypto = new SimpleCrypto(SECRET_KEY);
const DEFAULT_COMPANY_CODE = import.meta.env.REACT_APP_COMPANY_CODE;

class Login extends Component {
  constructor(props) {
    super(props);
    this.state = {
      user: {
        username: '',
        password: '',
        companyCode: DEFAULT_COMPANY_CODE,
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
    let savedValue = value;
    if (field === 'password') {
      savedValue = simpleCrypto.encrypt(value);
    }
    if (this.state.isSavePassword) {
      // Object.keys(newUser)
      saveValue(field, savedValue);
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
      .signinUser({ ...this.state.user, hostName: window.location.hostname })
      .then((res) => {
        let redirectUrl = this.getRedirectLocation();
        this.props.history.push(redirectUrl);
        // toast.info(this.props.alertMessage, {containerId: 'errorToast'})
      })
      .then(() => {
        this.props.getAllSettingInfo();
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
    const isDriver = isTrue(localStorage.getItem('isDriver'));
    let redirectUrl = '/';
    // console.log("redirectUrl", redirectUrl);
    if (this.props.location.state && this.props.location.state.from && this.props.location.state.from.pathname) {
      redirectUrl = isDriver ? '/mobile' : this.props.location.state.from.pathname;
    }
    // console.log("getRedirectLocation", redirectUrl);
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
    const hostNameIsInIP = /^((\d){1,3}\.){3}(\d){1,3}$/g.test(window.location.hostname);
    const hostNameIsLocalhost = window.location.hostname.startsWith('localhost');
    const isLocalhost = hostNameIsInIP || hostNameIsLocalhost;
    this.setState({ isLocalhost });
  }

  checkSavePassword() {
    const isSavePassword = getSavedValue(SAVE_PWD, false);
    if (isSavePassword) {
      const username = getSavedValue(USERNAME, null);
      const savedPassword = getSavedValue(PASSWORD, null);
      let password = savedPassword;
      try {
        password = simpleCrypto.decrypt(savedPassword);
      } catch (err) {
        // console.log("Decrypt ERR");
        removeKey(PASSWORD);
        const encryptedPassword = simpleCrypto.encrypt(password);
        saveValue(PASSWORD, encryptedPassword);
      }
      const companyCode = getSavedValue(COMPANY_CODE, null);
      this.setState({
        isSavePassword: isTrue(isSavePassword),
        user: { username, password, companyCode: companyCode || DEFAULT_COMPANY_CODE }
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
    const password = this.state.user.password;
    const savedPassword = !isNullOrEmpty(password) ? simpleCrypto.encrypt(password) : password;
    // const decryptPassword = !isNullOrEmpty(savedPassword) ? simpleCrypto.decrypt(savedPassword) : savedPassword;
    const fields = {
      [SAVE_PWD]: checked,
      [USERNAME]: this.state.user.username,
      [PASSWORD]: savedPassword,
      [COMPANY_CODE]: this.state.user.companyCode
    };
    Object.keys(fields).forEach((field) => {
      func.call(this, field, fields[field]);
    });
  };

  render() {
    const { isLocalhost } = this.state;
    return (
      <section style={{display: 'flex', flexDirection: 'row', width: '100%', height: '100vh'}}>
      <section className="login-bg">
        <img src='/assets/img/ezlog-logo-full.png' alt='Logmaster logo' width={150}/>
        <div className="bg-blob bg-blob-blue"></div>
        <div className="bg-blob bg-blob-green"></div>
        <div className="container">
          <div className="row gy-4 align-items-center">
            <div>
              <div style={{marginBottom: 32, marginTop: 48}}>
                <h1 style={{ marginBottom: '1rem', fontSize: '1.875rem', fontWeight: '800',
                  lineHeight: '2.25rem', color: '#0f172a'
                }}>
                  Nền tảng <span style={{color: '#3B82F6'}}>quản lý vận tải</span> <span style={{color: '#10B981'}}>toàn diện</span>
                </h1>
                <p style={{ fontSize: '1.125rem', color: '#64748b', lineHeight: '1.75rem'}}>
                  <span style={{fontWeight: 'bold', color: '#1F2937'}}>SẢN PHẨM THUẦN VIỆT</span> - Giải pháp tối ưu cho doanh nghiệp vận tải và hậu cần.
                </p>
              </div>
              <p className="lead"><CheckCircleOutlined className='list-icon-item'/>Tạo đơn hàng và quản lý tạm ứng, thanh toán nội bộ, thanh toán khách hàng.</p>
              <p className="lead"><CheckCircleOutlined className='list-icon-item'/>Kết hợp GSHT và mobile app để điều phối vận tải trên giao diện bản đồ.</p>
              <p className="lead"><CheckCircleOutlined className='list-icon-item'/>Báo cáo quản trị theo thời gian thực, nhanh chóng, tiện lợi.</p>
              <p className="lead"><CheckCircleOutlined className='list-icon-item'/>Triển khai toàn bộ hoặc theo module kết nối với phần mềm của doanh nghiệp.</p>
              <p className="lead"><CheckCircleOutlined className='list-icon-item'/>Phù hợp dịch vụ vận tải xe cont, xe trung chuyển, xe tải, chuyển phát nhanh.</p>
              {/* <p className="lead">Liên hệ: 0922.223.668 để được tư vấn và trải nghiệm dịch vụ.</p> */}
              <img
                className="img-fluid rounded mb-4"
                loading="lazy"
                src="/assets/img/bg-login-image.svg"
                width="100%"
                height="auto"
                alt="Logsmaster Logo"
              ></img>
            </div>
          </div>
        </div>
      </section>
      <section className='login-form'>
        <div className='login-form-header'><img src='/assets/img/ezlog-logo-full.png' alt='Logmaster logo' width={150}/></div>
        <div>
              {' '}
              <Card
                className="rounded-4"
                style={{
                  // width: 400,
                  border: 'none',
                  borderRadius: '20px',
                  maxHeight: '530px'

                  //   borderRight: '2px solid #c5c5c5',
                  //   boxShadow: '3px 0px red'
                }}
              >
                <div className="p-3 p-md-4 p-xl-5">
                  <Form onSubmit={(event) => this.onSubmit(event)}>
                    <h3 className="text-info">Chào mừng bạn quay lại</h3>
                    <p className="text-info">Đăng nhập vào tài khoản</p>
                    <ToastContainer
                      enableMultiContainer
                      containerId={'errorToast'}
                      position={toast.POSITION.TOP_CENTER}
                    />
                    <FormGroup>
                      <Label style={{ fontWeight: 'bold' }}>Tên đăng nhập</Label>
                      <InputGroup className={this.state.errors.username === '' ? 'mb-3' : ''}>
                        <Input
                          type="text"
                          placeholder="Tên đăng nhập"
                          autoComplete="username"
                          value={this.state.user.username}
                          onChange={(event) => this.onChangeUserField('username', event)}
                          style={{ borderRadius: '15px' }}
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
                        <Input
                          type="password"
                          placeholder="Mật khẩu"
                          autoComplete="current-password"
                          value={this.state.user.password}
                          onChange={(event) => this.onChangeUserField('password', event)}
                          style={{ borderRadius: '15px' }}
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
                          <Input
                            type="password"
                            placeholder="Mã bảo mật"
                            autoComplete="companyCode"
                            value={this.state.user.companyCode}
                            onChange={(event) => this.onChangeUserField('companyCode', event)}
                            style={{ borderRadius: '15px' }}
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
                          className="btn btn-ladda btn-info px-4"
                          loading={this.props.loading}
                          onClick={(event) => this.onSubmit(event)}
                          // data-color="#20a8d8"
                          style={{
                            color: '#fff',
                            width: '100%',
                            borderRadius: 15,
                            display: 'flex',
                            alignItems: 'center',
                            justifyContent: 'center',
                            minHeight: 35,
                          }}
                          data-style={SLIDE_UP}
                        >
                          {this.props.loading ? '' : 'Đăng nhập'}
                        </LaddaButton>
                      </Col>
                    </Row>

                    <p className="text-center mt-3" style={{ marginBottom: 0 }}>
                      Version 2.0.4 / Production
                    </p>
                  </Form>
                </div>
              </Card>
              <div className='card-form-footer'>
                <Button className="btn-login-contact hdsd-btn">
                  <ReadOutlined style={{color: '#3B82F6', fontSize: '20px', marginRight: '8px'}}/>
                  <span style={{whiteSpace: 'nowrap'}}>Hướng dẫn sử dụng</span>
                </Button>
                <Button className="btn-login-contact"
                  onClick={() => window.open('https://zalo.me/0923553355', '_blank')}
                >
                  <PhoneOutlined style={{color: '#3B82F6', fontSize: '20px', marginRight: '8px'}}/>
                  <span style={{whiteSpace: 'nowrap'}}>Hotline: 0923553355</span>
                </Button>
                <Button className="btn-login-contact"
                  onClick={() => window.open('https://www.facebook.com/Mattech.vn', '_blank')}
                >
                  <CommentOutlined style={{color: '#3B82F6', fontSize: '20px', marginRight: '8px'}}/>
                  <span style={{whiteSpace: 'nowrap'}}>Nhắn tin</span>
                </Button>
              </div>
            </div>
      </section>
      </section>
    );
  }
}

function mapStateToProps(state) {
  return {
    ...state.authStore
  };
}

export default connect(mapStateToProps, { signinUser, getAllSettingInfo })(Login);
