import React from 'react';
import { connect } from 'react-redux';
import { Link } from 'react-router-dom';
import CIcon from '@coreui/icons-react';
import { CCard, CCardBody, CCol, CNav, CNavItem, CNavLink, CTabContent, CTabPane, CTabs } from '@coreui/react';
import { getListDataDriverPlan } from 'actions/mobile/driverPlan';
import style from 'Pages/MobileWeb/style.module.css';
import { OverlayWrapper } from 'views/ConditionalWrapper';

import { addDate, parseDateToStringSearch, removeDate, sliceDate } from './CommonsDate';

import 'Pages/MobileWeb/style.css';
const defualtDateSearch = 7;
const styleContant = {
  cardBody: 'card-body',
  navLink: 'nav-link',
  navtabs: 'nav-tabs',
  navItems: 'nav-item'
};

class ContentHomeScreen extends React.Component {
  constructor(props) {
    super(props);
    this.state = { active: 0 };
  }
  setActive(index) {
    this.setState({ active: index });
    const car = localStorage.getItem('username');
    const carString = (car + '').replace('-', '');
    const fromDate = parseDateToStringSearch(removeDate(defualtDateSearch));
    const toDate = parseDateToStringSearch(new Date());
    if (index === 1) {
      this.props.getListDataDriverPlan(carString.trim(), fromDate, toDate, 1, 20);
    } else {
      //   const fromDate = "2020-08-25";
      const fromDate = parseDateToStringSearch(removeDate(defualtDateSearch));
      const dateAfterAdd = addDate(defualtDateSearch);
      const toDate = parseDateToStringSearch(dateAfterAdd);
      const car = localStorage.getItem('username');
      const carString = (car + '').replace('-', '');
      this.props.getListDataDriverPlan(carString.trim(), fromDate, toDate, 1, 20);
    }
  }

  componentDidMount() {
    const fromDate = parseDateToStringSearch(removeDate(defualtDateSearch));
    // const fromDate = "2020-08-25";
    const dateAfterAdd = addDate(defualtDateSearch);
    const toDate = parseDateToStringSearch(dateAfterAdd);
    const car = localStorage.getItem('username');
    const carString = (car + '').replace('-', '');
    this.props.getListDataDriverPlan(carString.trim(), fromDate, toDate, 1, 20);
  }

  getAddressTxt(item, field, index = 0) {
    // console.log('getAddressTxt', item, field, index);
    const Routes = item.Routes;
    if (!Routes || Routes.length === 0 || index < 0 || index >= Routes.length) return '';
    const indexRoute = Routes[index];
    const indexRouteField = indexRoute[field];
    if (!indexRouteField) return '';
    return indexRouteField.Address;
  }

  redirectLocation = (el) => {
    const urlDetail = `/mobile/detail/${el.Id}/${el.DriverPlanCode}`;
    // const urlHome = '/';
    // const dateTransport = el.DeliveryDate ? el.DeliveryDate.slice(0, 10) : '';
    // const url = dateTransport === parseDateToStringSearch(new Date()) ? urlDetail : urlHome;
    return urlDetail;
  };

  render() {
    const { listPerPage } = this.props;

    const dataMapWithStatus = listPerPage
      ? listPerPage.map((el) => {
          return {
            ...el,
            statusTransport: el.TrunckingStatus ? el.TrunckingStatus.Abbr : null
          };
        })
      : [];
    const dataRender = dataMapWithStatus.filter((el) => {
      return el.TrunckingStatus.Abbr !== 'Về Bãi';
    });

    const dataRenderNotTransport = dataMapWithStatus.filter((el) => {
      return (
        el.TrunckingStatus.Abbr === 'Về Bãi'
        // ||
        // el.TrunckingStatus.Abbr === "Đã vận chuyển"
      );
    });

    const dataRenderTransporting = dataMapWithStatus.filter((el) => {
      return el.TrunckingStatus.Abbr === 'Đang vận chuyển';
    });

    const dataTransportDayNow = dataRenderTransporting.filter((el) => {
      return el.DeliveryDate.slice(0, 10) === parseDateToStringSearch(new Date());
    });

    return (
      <React.Fragment>
        <OverlayWrapper active={this.props.loading}>
          <CCol xs="12" md="12" className={`${style[styleContant.cardBody]} `}>
            <CCard className={style.card}>
              <CCardBody>
                <CTabs activeTab={this.state.active} onActiveTabChange={(idx) => this.setActive(idx)}>
                  <CNav variant="tabs" className={`${style[styleContant.navtabs]} `}>
                    <CNavItem className={`${style[styleContant.navItems]}`}>
                      <CNavLink
                        className={`${style[styleContant.navLink]} ${style[styleContant.navtabs]} ${this.state
                          .active === 0 && style.active} `}
                      >
                        <CIcon name="cil-truck" />
                        <span className="header-tabs"> Kế hoạch VC</span>
                      </CNavLink>
                    </CNavItem>
                    <CNavItem className={`${style[styleContant.navItems]}`}>
                      <CNavLink
                        className={`${style[styleContant.navLink]} ${style[styleContant.navtabs]} ${this.state
                          .active === 1 && style.active} `}
                      >
                        <CIcon name="cil-gift" />
                        <span className="header-tabs"> Đã VC</span>
                      </CNavLink>
                    </CNavItem>
                  </CNav>

                  <CTabContent className="pt-5">
                    <CTabPane className="cus">
                      {dataRender.length > 0 ? (
                        dataRender.map((el, i) => (
                          <React.Fragment key={i}>
                            <Link to={this.redirectLocation(el)}>
                              <div className="row test">
                                <div className="col-4">
                                  <div className="set-size charts-container">
                                    <div
                                      className={`pie-wrapper ${
                                        el.statusTransport === 'Chưa vận chuyển'
                                          ? 'progress-0'
                                          : el.statusTransport === 'Đang vận chuyển'
                                          ? 'progress-40'
                                          : 'progress-80'
                                      } style-2`}
                                    >
                                      <span className="label font-weight-bold percent">
                                        {el.statusTransport === 'Chưa vận chuyển'
                                          ? 0
                                          : el.statusTransport === 'Đang vận chuyển'
                                          ? 40
                                          : 80}
                                        <span className="smaller font-weight-bold percent">%</span>
                                      </span>
                                      <div className="pie">
                                        <div className="left-side half-circle" />
                                        <div className="right-side half-circle" />
                                      </div>
                                      <div className="shadow" />
                                    </div>
                                  </div>
                                </div>
                                <div className="col-8 align-self-center">
                                  <div className="row content-item">
                                    <div className="col-6">
                                      <div className="row">{sliceDate(el.DeliveryDate)}</div>
                                      <div className="row">{this.getAddressTxt(el, 'Destination')}</div>
                                    </div>
                                    <div className="col-6 align-self-center">
                                      {' '}
                                      <div className="row font-weight-bold">{el.DriverPlanCode}</div>
                                    </div>
                                  </div>
                                </div>
                              </div>
                            </Link>
                          </React.Fragment>
                        ))
                      ) : (
                        <p className="text-danger text-center">Không có dữ liệu !</p>
                      )}
                    </CTabPane>
                    <CTabPane>
                      {dataRenderNotTransport.length > 0 ? (
                        dataRenderNotTransport.map((el, i) => (
                          <React.Fragment key={i}>
                            <Link
                              //   to={`/mobile/detail/${el.Id}/${el.DriverPlanCode}`}
                              to={``}
                            >
                              <div className="row test">
                                <div className="col-4">
                                  <div className="set-size charts-container">
                                    <div className={`pie-wrapper progress-100 style-2`}>
                                      <span className="label font-weight-bold percent">
                                        100
                                        <span className="smaller font-weight-bold percent">%</span>
                                      </span>
                                      <div className="pie">
                                        <div className="left-side half-circle" />
                                        <div className="right-side half-circle" />
                                      </div>
                                      <div className="shadow" />
                                    </div>
                                  </div>
                                </div>
                                <div className="col-8 align-self-center">
                                  <div className="row content-item">
                                    <div className="col-6">
                                      <div className="row">{sliceDate(el.DeliveryDate)}</div>
                                      <div className="row">{this.getAddressTxt(el, 'Destination')}</div>
                                    </div>
                                    <div className="col-6 align-self-center">
                                      {' '}
                                      <div className="row font-weight-bold">{el.DriverPlanCode}</div>
                                    </div>
                                  </div>
                                </div>
                              </div>
                            </Link>
                          </React.Fragment>
                        ))
                      ) : (
                        <p className="text-danger text-center">Không có dữ liệu !</p>
                      )}
                    </CTabPane>
                    <CTabPane>
                      {dataTransportDayNow.length > 0 ? (
                        dataTransportDayNow.map((el, i) => (
                          <React.Fragment key={i}>
                            <Link
                              to={`/mobile/detail/${el.Id}/${el.DriverPlanCode}`}
                              //   to={`/`}
                            >
                              <div className="row item-list pb-2">
                                <div className="col-md-8 col-sm-6 col-6">
                                  <div className="row p-2">
                                    <i className="fa fa-sticky-note-o" aria-hidden="true">
                                      {' '}
                                      {el.DriverPlanCode}
                                    </i>
                                  </div>
                                  <div className="row p-2">
                                    <i className="fa fa-map-marker" aria-hidden="true">
                                      {' '}
                                      {this.getAddressTxt(el, 'Destination')}
                                    </i>
                                  </div>
                                </div>
                                <div className="col-md-4 col-sm-6 col-6">
                                  <i className="fa fa-calendar" aria-hidden="true">
                                    {' '}
                                    {sliceDate(el.DeliveryDate)}
                                  </i>
                                </div>
                              </div>
                            </Link>
                          </React.Fragment>
                        ))
                      ) : (
                        <p className="text-danger text-center">Không có chuyến nào đang vận chuyển !</p>
                      )}
                    </CTabPane>
                    <CTabPane>
                      <div className="row test">
                        <div className="col-4">
                          <div className="set-size charts-container">
                            <div className="pie-wrapper progress-45 style-2">
                              <span className="label font-weight-bold">
                                45
                                <span className="smaller font-weight-bold">%</span>
                              </span>
                              <div className="pie">
                                <div className="left-side half-circle" />
                                <div className="right-side half-circle" />
                              </div>
                              <div className="shadow" />
                            </div>
                          </div>
                        </div>
                        <div className="col-8 align-self-center">
                          <div className="row">
                            <div className="col-6">
                              <div className="row">2020-09-04</div>
                              <div className="row">Sơn Tây -Hà Nội</div>
                            </div>
                            <div className="col-6 align-self-center">
                              {' '}
                              <div className="row font-weight-bold">HK0001</div>
                            </div>
                          </div>
                        </div>
                      </div>
                      <div className="row test mb-2">
                        <div className="col-4">
                          <div className="set-size charts-container">
                            <div className="pie-wrapper progress-45 style-2">
                              <span className="label font-weight-bold">
                                45
                                <span className="smaller font-weight-bold">%</span>
                              </span>
                              <div className="pie">
                                <div className="left-side half-circle" />
                                <div className="right-side half-circle" />
                              </div>
                              <div className="shadow" />
                            </div>
                          </div>
                        </div>
                        <div className="col-8 align-self-center">
                          <div className="row">
                            <div className="col-6">
                              <div className="row">2020-09-04</div>
                              <div className="row">Sơn Tây -Hà Nội</div>
                            </div>
                            <div className="col-6 align-self-center">
                              {' '}
                              <div className="row font-weight-bold">HK0001</div>
                            </div>
                          </div>
                        </div>
                      </div>
                    </CTabPane>
                  </CTabContent>
                </CTabs>
              </CCardBody>
            </CCard>
          </CCol>
        </OverlayWrapper>
      </React.Fragment>
    );
  }
}
const mapStateToProps = (state) => ({
  ...state,
  listPerPage: state.driverPlanMobileStore.listPerPage.map((item) => ({
    ...item
    // BasicSalary: formatNumberToReadableString(employee.BasicSalary),
    // PhoneNumber: employee.PhoneNumber ? employee.PhoneNumber.split(",") : [],
  })),
  //   listJobPosition: state.driverPlanMobileStore.listJobPosition,
  //   listTransportCompany: state.driverPlanMobileStore.listTransportCompany,
  loading: state.driverPlanMobileStore.loading,
  pagination: state.driverPlanMobileStore.pagination,
  typeMessage: state.driverPlanMobileStore.typeMessage,
  message: state.driverPlanMobileStore.message,
  isShowMessage: state.driverPlanMobileStore.isShowMessage,
  isCloseModal: state.driverPlanMobileStore.isCloseModal,
  isSearch: state.driverPlanMobileStore.isSearch
});

const mapDispatchToProps = (dispatch) => {
  return {
    getListDataDriverPlan: (car, startDate, endDate, pageNo, pageSize) =>
      dispatch(getListDataDriverPlan(car, startDate, endDate, pageNo, pageSize))
    // actionUpdateEmployees: (params) => {
    //   dispatch(actionUpdateEmployees(params));
    // },
    // actionDeleteEmployees: (id) => dispatch(actionDeleteEmployees(id)),
    // getJobPosition: () => {
    //   dispatch(getJobPosition());
    // },
    // getTransportCompany: () => {
    //   dispatch(getTransportCompany());
    // },
    // updateShowAlert: () => {
    //   dispatch(updateShowAlert());
    // },
    // actionSearchEmployees: (value, pageNo, pageSize) => {
    //   dispatch(actionSearchEmployees(value, pageNo, pageSize));
    // },
    // fetchSetupDialogColumns: (screenName) =>
    //   dispatch(fetchSetupDialogColumns(screenName)),
  };
};
export default connect(mapStateToProps, mapDispatchToProps)(ContentHomeScreen);
