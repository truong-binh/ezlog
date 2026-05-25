import React from 'react';
import { DateRangePicker } from 'react-dates';
import { connect } from 'react-redux';
import Select from 'react-select';
import { toast } from 'react-toastify';
import {
  Button,
  Card,
  CardBody,
  CardHeader,
  Col,
  InputGroup,
  InputGroupAddon,
  InputGroupText,
  Modal,
  ModalBody,
  ModalHeader,
  Row
} from 'reactstrap';
import { exportExcel } from 'actions';
import { getDataPerPage, getDataPerPageAll } from 'actions/report/consignmentReport';
import { getSettingInfoByGroupId } from 'actions/settingInfo.js';
import { fetchSetupDialogColumns } from 'actions/setupDialogAction.js';
import { Checkbox, Tooltip } from 'antd';
import { formatCurrency } from 'commons/formatedNumber';
import { GetAllDataDowload } from 'commons/GetAllDataDowload';
import { getValue } from 'commons/SelectUtils';
import { getMathByFomule, onSearchByPagination } from 'commons/utils';
import { TIME_SHOW_ALERT_MESS } from 'const/common';
import { styleWithCard, styleWithScrollTable } from 'const/styleConstant';
import moment from 'moment';
import { OverlayWrapper } from 'views/ConditionalWrapper';
import CustomizePaginationNew from 'views/CustomizePaginationNew';
import SetupDialog from 'views/SetupDialog';
import { CustomBtn } from 'views/UtitButton/CustomBtn';

import ModalDetail from './ModalDetail';
import { SettingOutlined } from '@ant-design/icons';

import 'react-dates/initialize';
import 'react-dates/lib/css/_datepicker.css';
import 'react-toastify/dist/ReactToastify.css';
import 'Pages/Report/Form/react_dates_overrides.css';
import './react_dates_overrides.css';
import './style.css';

const CustomizeTable = React.lazy(() => import('../../../views/CustomizeTable/CustomizeTable'));
const PAGE_SIZE = 50;
const TRACTORTRAILER_OUT_COMPANY_ID = 1;
const searchField = [
  {
    value: 1,
    label: 'Mã lô hàng',
    placeholder: 'Nhập vào mã lô hàng muốn tìm kiếm'
  },
  {
    value: 2,
    label: 'Mã hóa đơn',
    placeholder: 'Nhập vào mã hóa đơn muốn tìm kiếm'
  },
  {
    value: 3,
    label: 'Tên khách hàng',
    placeholder: 'Nhập vào tên khách hàng muốn tìm kiếm'
  }
];
const aggregations = [
  { index: 'Quantity', func: 'sum' },
  { index: 'InternalSettlementAmount', func: 'sum' },
  { index: 'CustomerSettlementAmount', func: 'sum' },
  { index: 'UnitDiff', func: 'sum' },
  { index: 'InternalSettlementTotalAmount', func: 'sum' },
  { index: 'CustomerSettlementTotalAmount', func: 'sum' },
  { index: 'TotalDiff', func: 'sum' }
];
const searchDataDate = [
  { value: 0, label: 'Ngày tạo lô' },
  { value: 1, label: 'Ngày thanh toán' }
];
class ConsignmentReport extends React.Component {
  constructor(props) {
    super(props);
    this.state = {
      loading: true,
      screenName: `ConsignmentReport`,
      searchPayload: {
        month: moment().format('YYYY-MM'),
        fromDate: moment().startOf('month'),
        toDate: moment().endOf('month')
      },
      searchParams: {},
      isShowModal: false,
      modalData: {},
      searchMode: searchField[0],
      dateMode: searchDataDate[0]
    };
  }

  componentDidMount() {
    Promise.all([
      this.props.fetchSetupDialogColumns(this.state.screenName),
      this.props.getSettingInfoByGroupId(2),
      this.onSearch()
    ])
      .catch((err) => {
        toast.error('Đã xảy ra lỗi khi lấy dữ liệu', {
          position: toast.POSITION.TOP_CENTER,
          autoClose: TIME_SHOW_ALERT_MESS
        });
      })
      .finally(() => {
        this.setState({ loading: false });
      });
  }
  UNSAFE_componentWillReceiveProps() {}

  renderSetupDialog() {
    return (
      <div>
        <SetupDialog
          isShowModal={this.state.isShowSetupModal}
          screenName={this.state.screenName}
          handleCloseModal={() => this.handleCloseSetupModal()}
        />
      </div>
    );
  }
  onClickSetup = () => {
    this.setState({
      isShowSetupModal: true
    });
  };

  exportExel = async (pageNo = 1) => {
    // downloadExcel(
    //   `${this.state.screenName}TableData`,
    //   `BÁO CÁO LÔ HÀNG.xlsx`,
    //   'Data',
    //   this.props.columnInfos,
    //   'Báo cáo lô hàng',
    //   this.props.dataItems
    // );
    try {
      this.setState({ disableExcel: true });
      const { searchPayload, searchParams } = this.state;
      const params = {
        ...searchParams,
        fromDate: searchPayload.fromDate ? moment(searchPayload.fromDate).format('YYYY-MM-DD') : '',
        toDate: searchPayload.toDate ? moment(searchPayload.toDate).format('YYYY-MM-DD') : '',
        DateMode: getValue(this.state.dateMode),
        pageIndex: pageNo,
        pageSize: 2000
      };

      const resultsAll = await GetAllDataDowload(params, this.props?.getDataPerPageAll);
      this.props
        .exportExcel({
          data: this.mapData(resultsAll),
          displayColumnInfos: this.props.displayColumnInfos,
          sheetName: `BÁO CÁO LÔ HÀNG`,
          title: `BÁO CÁO LÔ HÀNG`,
          companyInfo: this.props.dataItems,
          formulas: aggregations.reduce((a, v) => ({ ...a, [v.index]: 'sum' }), {}),
          seachTime: {
            fromDate: moment(params.fromDate).format('l'),
            toDate: moment(params.toDate).format('l')
          }
        })
        .then(() => {
          this.setState({ disableExcel: false });
        });
    } catch (err) {
      console.log(err);
      this.setState({ disableExcel: false });
    }
  };

  renderCardHeader() {
    return (
      <div>
        <Row>
          <Col md="5" xs="5">
            <span className="title_span"> Báo cáo lô hàng</span>
          </Col>
          <Col md="7" xs="7">
            <div className="d-flex" style={{ float: 'right' }}>
              <CustomBtn
                disabled={this.state.disableExcel}
                onHandleClick={() => {
                  this.exportExel();
                }}
              />
              <Tooltip title="Cài đặt">
                <Button className="second-btn" onClick={this.onClickSetup}>
                  <SettingOutlined/>
                </Button>
              </Tooltip>
            </div>
          </Col>
        </Row>
      </div>
    );
  }

  onHandleDateChange(fromDate, toDate) {
    if (fromDate === null && toDate === null) {
      fromDate = moment().startOf('month');
      toDate = moment().endOf('month');
    }
    this.setState(
      {
        searchPayload: {
          ...this.state.searchPayload,
          fromDate: fromDate,
          toDate: toDate
        }
      },
      () => {
        this.onSearch();
      }
    );
  }

  onChangeSearchValue = (e) => {
    this.setState({
      searchPayload: {
        ...this.state.searchPayload,
        value: e.target.value
      }
    });
  };

  changeKeyEnterText = (e) => {
    if (e.key === 'Enter') {
      this.onSearch();
    }
  };

  changeDateMode = (value) => {
    this.setState({ dateMode: value }, () => {
      this.onSearch();
    });
  };

  renderHeaderTable = () => {
    return (
      <div>
        <Row className="align-items-center mb-3">
          <Col lg={3} md={5} sm={12}>
            <Select
              placeholder={'Chọn thời gian tìm kiếm'}
              value={this.state.dateMode}
              onChange={(value) => this.changeDateMode(value)}
              options={searchDataDate}
              // isMulti
              // isClearable
            />
          </Col>
          <Col md={7} lg={8} sm={12}>
            <InputGroup>
              <InputGroupAddon addonType="prepend">
                <InputGroupText>
                  <i className="fa fa-calendar"></i>
                </InputGroupText>
              </InputGroupAddon>
              <DateRangePicker
                startDate={this.state?.searchPayload?.fromDate}
                startDatePlaceholderText="Từ ngày"
                endDatePlaceholderText="Đến ngày"
                startDateId="startDate"
                endDate={this.state?.searchPayload?.toDate}
                endDateId="endDate"
                onDatesChange={({ startDate, endDate }) => this.onHandleDateChange(startDate, endDate)}
                focusedInput={this.state.focusedInput}
                onFocusChange={(focusedInput) => this.setState({ focusedInput })}
                isOutsideRange={(day) => false}
                showClearDates
                minimumNights={0}
                displayFormat="DD/MM/YYYY"
              />
            </InputGroup>
          </Col>
        </Row>
      </div>
    );
  };

  renderPagination() {
    return (
      <Row>
        <Col sm={12}>
          <InputGroup className="header-table-actions-and-paging">
            <CustomizePaginationNew 
              onChange={(page, pageSize) => this.changePageData(page, pageSize)} 
              onShowSizeChange={(page, pageSize) => this.changePageData(page, pageSize)}
              {...this.props.pagination}
            />
          </InputGroup>
        </Col>
      </Row>
    )
  }

  handleCloseSetupModal = () => {
    this.setState({
      isShowSetupModal: false
    });
  };

  getImplementationDate(advanceOnConsignments) {
    let result = [];
    if (Array.isArray(advanceOnConsignments)) {
      advanceOnConsignments.forEach((element) => {
        if (element.CreatedDate) {
          result.push(moment(element.CreatedDate).format('DD-MM-YYYY'));
        } else result.push('');
      });
    }
    // if (Array.isArray(truckingPlans)) {
    //   truckingPlans.forEach(element => {
    //     result.push(moment(element.CreatedDate).format("DD-MM-YYYY"))
    //   });
    // }
    return result;
  }

  getFeeName(advanceOnConsignments) {
    let result = [];
    if (Array.isArray(advanceOnConsignments)) {
      advanceOnConsignments.forEach((element) => {
        if (element.FeeName) {
          result.push(element.FeeName);
        } else if (element.StandardFeeName) {
          result.push(element.StandardFeeName);
        } else result.push('');
      });
    }
    return result;
  }

  getItem(advanceOnConsignments, key) {
    let result = [];
    if (Array.isArray(advanceOnConsignments)) {
      advanceOnConsignments.forEach((element) => {
        result.push(element[key] ?? '');
      });
    }
    return result;
  }

  getSettlementDate(advanceOnConsignments) {
    let result = [];
    if (Array.isArray(advanceOnConsignments)) {
      advanceOnConsignments.forEach((element) => {
        result.push(element.SettlementDate ? moment(element.SettlementDate).format('YYYY-MM-DD') : '');
      });
    }
    return result;
  }

  getUnitName(advanceOnConsignments) {
    let result = [];
    if (Array.isArray(advanceOnConsignments)) {
      advanceOnConsignments.forEach((element) => {
        if (element.Unit && element.Unit.Abbr) {
          result.push(element.Unit.Abbr);
          //check fee is OverTime or TruckingFee (phí lưu ca hoặc cước vận chuyển)
        } else if (element.FeeCategoryId) {
          switch (element.FeeCategoryId) {
            // cước vận chuyển
            case 4:
              result.push('VNĐ');
              break;
            // phí lưu ca
            case 5:
              result.push('Ngày');
              break;

            default:
              break;
          }
        } else result.push('');
      });
    }
    // if (Array.isArray(truckingPlans)) {
    //   truckingPlans.forEach(element => {
    //     result.push('VNĐ')
    //   });
    // }
    return result;
  }

  getQuantity(advanceOnConsignments) {
    let result = [];
    if (Array.isArray(advanceOnConsignments)) {
      advanceOnConsignments.forEach((element) => {
        // if (element.Quantity || element.Quantity === 0) {
        //   result.push(element.Quantity)
        // }
        // else
        if (element.ActualQuantity || element.ActualQuantity === 0) {
          result.push(element.ActualQuantity);
        } else result.push('');
      });
    }
    // if (Array.isArray(truckingPlans)) {
    //   truckingPlans.forEach(element => {
    //     if (element.OverTime || element.OverTime === 0) {
    //       result.push(element.OverTime)
    //     }
    //     else result.push('')
    //   });
    // }
    return result;
  }

  getInternalSettlementUnitPrice(advanceOnConsignments) {
    let result = [];
    if (Array.isArray(advanceOnConsignments)) {
      advanceOnConsignments.forEach((element) => {
        // feecategiryId = 8 hoặc = 4 và abbr !-= TruckingFee: Phí dịch vụ thông quan thì chi thực tế = 0
        if (element.FeeCategoryId == 8 || (element.FeeCategoryId === 4 && element.Abbr !== 'TruckingFee')) {
          result.push(0);
        } else if (element.ActualUnitPrice || element.ActualUnitPrice === 0) {
          result.push(formatCurrency(element.ActualUnitPrice));
        } else result.push('');
      });
    }
    return result;
  }

  getInternalSettlementActual(advanceOnConsignments) {
    let result = [];
    if (Array.isArray(advanceOnConsignments)) {
      advanceOnConsignments.forEach((element) => {
        // feecategiryId = 8 hoặc = 4 và abbr !-= TruckingFee: Phí dịch vụ thông quan thì chi thực tế = 0
        if (element.FeeCategoryId === 8 || (element.FeeCategoryId === 4 && element.Abbr !== 'TruckingFee')) {
          result.push(0);
        } else if (element.ActualTotalAmount || element.ActualTotalAmount === 0) {
          result.push(element.ActualTotalAmount);
        } else result.push('');
      });
    }
    return result;
  }

  getInternalSettlementContract(advanceOnConsignments) {
    let result = [];
    if (Array.isArray(advanceOnConsignments)) {
      advanceOnConsignments.forEach((element) => {
        // feecategiryId = 1 : phí hải quan thì thu khách hàng = 0
        if (element.FeeCategoryId == 1) {
          result.push(0);
        } else if (element.ContractTotalAmount || element.ContractTotalAmount === 0) {
          result.push(element.ContractTotalAmount);
        } else result.push('');
      });
    }
    return result;
  }

  getCustomerSettlementUnitPrice(advanceOnConsignments) {
    let result = [];
    if (Array.isArray(advanceOnConsignments)) {
      advanceOnConsignments.forEach((element) => {
        // feecategiryId = 1 : phí hải quan thì thu khách hàng = 0
        if (element.FeeCategoryId == 1) {
          result.push(0);
        } else if (
          element.CustomFeeInfo &&
          (element.CustomFeeInfo.ContractUnitPrice || element.CustomFeeInfo.ContractUnitPrice === 0)
        ) {
          result.push(formatCurrency(element.CustomFeeInfo.ContractUnitPrice));
        }
        // return PaymentOnBehalfInfo if avaiable
        else if (
          element.PaymentOnBehalfInfo &&
          (element.PaymentOnBehalfInfo.ContractUnitPrice || element.PaymentOnBehalfInfo.ContractUnitPrice === 0)
        ) {
          result.push(formatCurrency(element.PaymentOnBehalfInfo.ContractUnitPrice));
        }
        // return UnitPrice if avaiable
        else if (element.ContractUnitPrice || element.ContractUnitPrice === 0) {
          result.push(formatCurrency(element.ContractUnitPrice));
        } else result.push('');
      });
    }
    // if (Array.isArray(truckingPlans)) {
    //   truckingPlans.forEach(element => {
    //     if ((element.OverTimePrice || element.OverTimePrice === 0) && (element.OverTime || element.OverTime === 0)) {
    //       result.push(parseInt(element.OverTimePrice) * parseInt(element.OverTime))
    //     }
    //     else result.push('')
    //   });
    // }
    return result;
  }
  getOutShiftFee(advanceOnConsignments) {
    const result = advanceOnConsignments?.filter((item) => item?.FeeName !== 'Phí lưu ca');
    return result;
  }

  getCustomerSettlementContractTotal(advanceOnConsignments) {
    let result = [];
    if (Array.isArray(advanceOnConsignments)) {
      advanceOnConsignments.forEach((element) => {
        // return CustomFeeInfo if avaiable
        let contractUnitPrice = '';
        let quantity = '';
        // set CustomFeeInfo if avaiable
        if (
          element.CustomFeeInfo &&
          (element.CustomFeeInfo.ContractUnitPrice || element.CustomFeeInfo.ContractUnitPrice === 0)
        ) {
          contractUnitPrice = element.CustomFeeInfo.ContractUnitPrice;
        }
        // set PaymentOnBehalfInfo if avaiable
        else if (
          element.PaymentOnBehalfInfo &&
          (element.PaymentOnBehalfInfo.ContractUnitPrice || element.PaymentOnBehalfInfo.ContractUnitPrice === 0)
        ) {
          contractUnitPrice = element.PaymentOnBehalfInfo.ContractUnitPrice;
        }
        // set UnitPrice if avaiable
        else if (element.ContractUnitPrice || element.ContractUnitPrice === 0) {
          contractUnitPrice = element.ContractUnitPrice;
        }

        //check type trucking fee
        // feecategiryId = 1 : phí hải quan thì thu khách hàng = 0
        if (element.FeeCategoryId == 1) {
          result.push(0);
        } else if (element.CustomFeeInfo && element.CustomFeeInfo.type === 'TruckingFee') {
          result.push(formatCurrency(element.CustomFeeInfo.TruckingFee));
        }
        // calculate amount
        else if ((element.ActualQuantity || element.ActualQuantity === 0) && typeof contractUnitPrice === 'number') {
          result.push(formatCurrency(parseInt(element.ActualQuantity) * parseInt(contractUnitPrice)));
          // result.push(parseInt(element?.ContractTotalAmount));
        } else result.push('');
      });
    }
    // if (As

    return result;
  }
  getInternalSettlementActualTotal(advanceOnConsignments) {
    let result = [];
    if (Array.isArray(advanceOnConsignments)) {
      advanceOnConsignments.forEach((element) => {
        // return CustomFeeInfo if avaiable
        let ActualUnitPrice = '';
        let quantity = '';
        // set CustomFeeInfo if avaiable
        if (
          element.CustomFeeInfo &&
          (element.CustomFeeInfo.ActualUnitPrice || element.CustomFeeInfo.ActualUnitPrice === 0)
        ) {
          ActualUnitPrice = element.CustomFeeInfo.ActualUnitPrice;
        }
        // set PaymentOnBehalfInfo if avaiable
        else if (
          element.PaymentOnBehalfInfo &&
          (element.PaymentOnBehalfInfo.ActualUnitPrice || element.PaymentOnBehalfInfo.ActualUnitPrice === 0)
        ) {
          ActualUnitPrice = element.PaymentOnBehalfInfo.ActualUnitPrice;
        }
        // set UnitPrice if avaiable
        else if (element.ActualUnitPrice || element.ActualUnitPrice === 0) {
          ActualUnitPrice = element.ActualUnitPrice;
        }

        //check type trucking fee
        // feecategoryId = 1 hoặc = 4 và abbr !-= TruckingFee: phí hải quan thì thu khách hàng = 0
        if (element.FeeCategoryId == 1 || (element.FeeCategoryId === 4 && element.Abbr !== 'TruckingFee')) {
          result.push(0);
        } else if (element.CustomFeeInfo && element.CustomFeeInfo.type === 'TruckingFee') {
          result.push(formatCurrency(element.CustomFeeInfo.TruckingFee));
        }
        // calculate amount
        else if ((element.ActualQuantity || element.ActualQuantity === 0) && typeof ActualUnitPrice === 'number') {
          result.push(formatCurrency(parseInt(element.ActualQuantity) * parseInt(ActualUnitPrice)));
          // result.push(parseInt(element?.ContractTotalAmount));
        } else result.push('');
      });
    }
    // if (As

    return result;
  }

  getUnitDiff(advanceOnConsignments, truckingPlans) {
    let result = [];
    let customerSettlementAmounts = this.getInternalSettlementContract(advanceOnConsignments, truckingPlans);
    let internalSettlementAmount = this.getInternalSettlementActual(advanceOnConsignments, truckingPlans);
    if (Array.isArray(customerSettlementAmounts) && Array.isArray(internalSettlementAmount)) {
      for (let i = 0; i < customerSettlementAmounts.length; i++) {
        let customerSettlement = customerSettlementAmounts[i] === '' ? 0 : customerSettlementAmounts[i];
        let internalSettlement = internalSettlementAmount[i] === '' ? 0 : internalSettlementAmount[i];
        result.push(formatCurrency(parseInt(customerSettlement) - parseInt(internalSettlement)));
      }
    }
    return result;
  }

  getNote(advanceOnConsignments, truckingPlans) {
    let result = [];
    if (Array.isArray(advanceOnConsignments)) {
      advanceOnConsignments.forEach((element) => {
        result.push(element.Note);
      });
    }
    // if (Array.isArray(truckingPlans)) {
    //   truckingPlans.forEach(element => {
    //     result.push(element.Note)
    //   });
    // }
    return result;
  }

  getInternalSettlementTotalAmount(advanceOnConsignments, truckingPlans) {
    let result = 0;
    let internalSettlementAmounts = this.getInternalSettlementActual(advanceOnConsignments, truckingPlans);
    if (Array.isArray(internalSettlementAmounts)) {
      internalSettlementAmounts.forEach((element) => {
        if (typeof element === 'number') result = result + element;
      });
    }
    return result;
  }

  getCustomerSettlementTotalAmount(advanceOnConsignments, truckingPlans) {
    let result = 0;
    let customerSettlementAmounts = this.getInternalSettlementContract(advanceOnConsignments, truckingPlans);
    if (Array.isArray(customerSettlementAmounts)) {
      customerSettlementAmounts.forEach((element) => {
        // console.log('element', element);
        if (typeof element === 'number') result = result + element;
      });
    }
    // console.log('result', result);
    return result;
  }

  getTotalDiff(advanceOnConsignments, truckingPlans) {
    let result = 0;
    const customerSettlementTotalAmount = this.getCustomerSettlementTotalAmount(advanceOnConsignments, truckingPlans);
    const internalSettlementTotalAmount = this.getInternalSettlementTotalAmount(advanceOnConsignments, truckingPlans);
    result = customerSettlementTotalAmount - internalSettlementTotalAmount;
    return formatCurrency(result);
  }

  //   getDriverPlanCode(advanceOnConsignments, truckingPlans) {
  //     let result = [];
  //     if (Array.isArray(advanceOnConsignments) && Array.isArray(truckingPlans)) {
  //       advanceOnConsignments.forEach((element) => {
  //         if (element.TruckingPlanId) {
  //           // search truckingplan which is matched with truckingplan in advanceOnConsignment
  //           const matchcedTruckingPlans = truckingPlans.filter((plan, i) => {
  //             return plan.Id === element.TruckingPlanId;
  //           });
  //           let driverPlanCode =
  //             matchcedTruckingPlans.length > 0 && matchcedTruckingPlans[0] && matchcedTruckingPlans[0].DriverPlanCode
  //               ? matchcedTruckingPlans[0].DriverPlanCode
  //               : '';
  //           result.push(driverPlanCode);
  //         } else result.push('');
  //       });
  //     }
  //     return result;
  //   }

  getDriverPlanCode(advanceOnConsignments) {
    let result = [];
    if (Array.isArray(advanceOnConsignments)) {
      advanceOnConsignments.forEach((element) => {
        if (element.DriverPlanCode) {
          result.push(element.DriverPlanCode);
        } else result.push('');
      });
    }
    return result;
  }

  getBillNo(advanceOnConsignments, truckingPlans) {
    let result = [];
    if (Array.isArray(advanceOnConsignments)) {
      advanceOnConsignments.forEach((element) => {
        if (element.BillNo) {
          result.push(element.BillNo);
        } else result.push('');
      });
    }
    return result;
  }

  mapTruckingPlanData = (arr) => {
    if (arr.length === 0) return [];
    const result = arr.map((el) => {
      return {
        ...el,
        AdvanceOnConsignments: [
          ...this.mapDataTruckingFee(el.TruckingPlans),
          ...this.mapDataOverTime(el.TruckingPlans),
          ...el.AdvanceOnConsignments
        ]
      };
    });
    return result;
  };

  mapTransportData = (arr) => {
    if (arr.length === 0) return [];
    const result = arr.map((el) => {
      return {
        ...el,
        AdvanceOnConsignments: [...el.AdvanceOnConsignments, ...this.mapDataTransportFee(el.TransportFees)]
      };
    });
    return result;
  };

  mapDataOverTime = (arr) => {
    if (arr.length === 0) return [];
    const dataOverTimeNotNull = arr.filter((el) => {
      return el.OverTime > 0;
    });

    if (dataOverTimeNotNull.length === 0) return [];

    const result = dataOverTimeNotNull.map((item) => {
      return {
        ...item,
        FeeName: 'Phí lưu ca',
        Unit: { Abbr: 'Ngày' },
        ActualQuantity: item.OverTime,
        ActualUnitPrice: 0,
        ActualTotalAmount: 0,
        CustomFeeInfo: { ContractUnitPrice: item.OverTimePrice },
        mapType: 'transport-fee'
      };
    });
    return result;
  };

  mapDataTruckingFee = (arr) => {
    if (arr.length === 0) return [];
    const result = arr.map((item) => {
      return {
        ...item,
        FeeName: 'Cước vận chuyển',
        Unit: { Abbr: '-' },
        ActualQuantity: 1,
        ActualUnitPrice:
          item.TransportCompanyId === TRACTORTRAILER_OUT_COMPANY_ID ? item.TruckingFee : item.RentedTruckingFee,
        ActualTotalAmount:
          item.TransportCompanyId === TRACTORTRAILER_OUT_COMPANY_ID ? item.TruckingFee : item.RentedTruckingFee,
        CustomFeeInfo: {
          ContractUnitPrice: item.TruckingFeeContract,
          type: 'TruckingFee',
          TruckingFee: item.TruckingFeeContract
        }
      };
    });
    return result;
  };

  mapDataTransportFee = (arr) => {
    if (arr.length === 0) return [];
    const result = arr.map((item) => {
      return {
        ...item,
        FeeName: item.FeeName ? item.FeeName : '',
        Unit: { Abbr: 'VNĐ' },
        ActualQuantity: 1,
        ActualUnitPrice: item.TotalMoney ? item.TotalMoney : 0,
        ActualTotalAmount: item.TotalMoney ? item.TotalMoney : 0,
        CustomFeeInfo: {
          ContractUnitPrice: item.TotalContractMoney ? item.TotalContractMoney : 0,
          type: '',
          TruckingFee: 0
        },
        mapType: 'transport-fee',
        Note: ''
      };
    });
    return result;
  };
  setSearchParamsAndSearch = (data) => {
    const searchParams = {
      ...data,
      customerName: data.Customer
    };
    this.setState({ searchParams }, () => {
      this.onSearch(undefined, searchParams);
    });
  };

  mapData = (data, pagination, pageNo) => {
    // const dataRender = this.mapTruckingPlanData(data);
    // const dataRenderWithTruckingFee = this.mapTransportData(dataRender);
    // console.log('sss', dataRenderWithTruckingFee);
    const newData = data?.map((item, i) => {
      const advanceOnConsignments = this.getOutShiftFee(item.AdvanceOnConsignments);
      const customerSettlementAmount = this.getInternalSettlementContract(advanceOnConsignments, item.TruckingPlans);
      const driverPlanCode = this.getDriverPlanCode(advanceOnConsignments, item.TruckingPlans);
      let countDriverPlan = -1;
      const CheckedSettlement = this.getItem(advanceOnConsignments, 'CheckSettlement').map((value, index) => {
        if (pagination || pageNo) {
          return <Checkbox key={index} checked={value} className="ml-3" />;
        } else {
          return value ? 'X' : '';
        }
      });
      return {
        ...item,
        //STT: i + 1 + (pagination ? (pageNo - 1) * PAGE_SIZE : 0),
        STT: i + 1,
        InternalSettlementUnitPrice: this.getInternalSettlementUnitPrice(advanceOnConsignments, item.TruckingPlans),
        PercentVat: this.getItem(advanceOnConsignments, 'Vat'),
        InternalSettlementAmountBeforeVat: this.getInternalSettlementActualTotal(
          advanceOnConsignments,
          item.TruckingPlans
        ),
        InternalSettlementAmount: this.getInternalSettlementActual(advanceOnConsignments, item.TruckingPlans).map(
          (el) => {
            return el !== '' ? formatCurrency(el) : '';
          }
        ),
        ImplementationDate: this.getImplementationDate(advanceOnConsignments, item.TruckingPlans),
        BillNo: this.getBillNo(advanceOnConsignments, item.TruckingPlans),
        CheckedSettlement: CheckedSettlement,
        FeeNote: this.getFeeName(advanceOnConsignments, item.TruckingPlans),
        Unit: this.getUnitName(advanceOnConsignments, item.TruckingPlans),
        ContSerialNo: this.getItem(advanceOnConsignments, 'ContSerialNo'),
        BillBookingNo: this.getItem(advanceOnConsignments, 'BillBookingNo'),
        PercentVatCustomerSettlement: this.getItem(advanceOnConsignments, 'Vat'),
        SettlementDate: this.getSettlementDate(advanceOnConsignments, 'SettlementDate'),
        Quantity: this.getQuantity(advanceOnConsignments, item.TruckingPlans),

        CustomerSettlementAmountBeforeVat: this.getCustomerSettlementContractTotal(
          advanceOnConsignments,
          item.TruckingPlans
        ),

        CustomerSettlementUnitPrice: this.getCustomerSettlementUnitPrice(advanceOnConsignments, item.TruckingPlans),
        CustomerSettlementAmount: customerSettlementAmount.map((el) => {
          return el !== '' ? formatCurrency(el) : '';
        }),
        UnitDiff: this.getUnitDiff(advanceOnConsignments, item.TruckingPlans),
        Note: this.getNote(advanceOnConsignments, item.TruckingPlans),
        Customer: item.Customer && item.Customer.PreConsignmentCode ? item.Customer.PreConsignmentCode : '',
        InternalSettlementTotalAmount: formatCurrency(
          this.getInternalSettlementTotalAmount(advanceOnConsignments, item.TruckingPlans)
        ),
        CustomerSettlementTotalAmount: formatCurrency(
          this.getCustomerSettlementTotalAmount(advanceOnConsignments, item.TruckingPlans)
        ),
        TotalDiff: this.getTotalDiff(advanceOnConsignments, item.TruckingPlans),
        DriverPlanCode: driverPlanCode.map((el, p) => {
          const truckingPlan = item.TruckingPlans;
          if (el !== '') {
            countDriverPlan += 1;
            //   console.log('countDriverPlan', countDriverPlan);
            if (pagination) {
              return (
                <React.Fragment>
                  <p
                    className={
                      item &&
                      advanceOnConsignments &&
                      advanceOnConsignments[p] &&
                      advanceOnConsignments[p].mapType &&
                      advanceOnConsignments[p].mapType === 'transport-fee'
                        ? ''
                        : `text-info link-detail`
                    }
                    onClick={() => this.onClickDriverCode(truckingPlan, p, advanceOnConsignments[p])}
                  >
                    {el}
                  </p>
                  {/*<span id={`index-driverplan-${p}`} style={{ opacity: 0.5 }}>
                {countDriverPlan}
            </span>*/}
                  <input id={`index-driverplan-${p}`} type="hidden" value={countDriverPlan} />
                </React.Fragment>
              );
            } else {
              return el;
            }
          } else {
            return '';
          }
        })
      };
    });
    return newData;
  };

  renderTableData() {
    const { loading, listPerPage, pagination, columns } = this.props;
    const dataSources = listPerPage && listPerPage.length > 0 ? listPerPage : [];
    const dataRender = this.mapTruckingPlanData(dataSources);
    const pageNo = pagination && pagination.pageNo ? pagination.pageNo : 1;
    return (
      <OverlayWrapper active={loading}>
        <CustomizeTable
          bordered
          responsive
          ref={this.table}
          id={`${this.state.screenName}TableData`}
          dataSource={this.mapData(dataSources, pagination, pageNo)}
          pageSize={PAGE_SIZE}
          column={columns}
          className={styleWithScrollTable('max-content-carmanage')}
          //loading={loading}
          pagination={{
            customizable: true,
            // (listPerPage && listPerPage.length === 0) || loading || (pagination && pagination.totalPage <= 1)
            //   ? true
            //   : false,
            total: pagination && pagination.totalRecord ? pagination.totalRecord : 0,
            current: pageNo
            //onChange: (e) => this.changePageData(e)
          }}
          allowSelection={true}
          filterBy={{
            ConsignmentCode: 'input',
            CustomsDeclarationNo: 'input',
            BillBookingNo: 'input',
            Customer: 'input',
            FeeNote: 'input',
            onSearch: this.setSearchParamsAndSearch
          }}
          summaryBy={{
            label: 'Tổng',
            aggregations: getMathByFomule(columns)
          }}
          fetchMoreData={this.fetchMoreData}
          useVirtualize
        />
      </OverlayWrapper>
    );
  }

  fetchMoreData = () => {
    setTimeout(() => {
      if (this.props?.pagination?.pageNo < this.props?.pagination?.totalPage) {
        this.onSearch(this.props?.pagination?.pageNo + 1);
      } else return;
    }, 200);
  };

  changePageData = (pageNo, pageSize) => {
    // change page data
    onSearchByPagination(pageNo, this.props.pagination.pageNo, this.onSearchPagination, pageSize);
  };

  getPayload = (pageNo, pageSize = PAGE_SIZE) => {
    const { searchPayload, searchParams } = this.state;
    const params = {
      ...searchParams,
      fromDate: searchPayload.fromDate ? moment(searchPayload.fromDate).format('YYYY-MM-DD') : '',
      toDate: searchPayload.toDate ? moment(searchPayload.toDate).format('YYYY-MM-DD') : '',
      DateMode: getValue(this.state.dateMode),
      pageIndex: pageNo,
      pageSize: pageSize,
    };
    return params;
  };

  onSearchPagination = (pageNo = 1, pageSize) => {
    // search
    const params = this.getPayload(pageNo, pageSize);
    return this.props.getDataPerPage(params);
  };

  onSearch(pageNo = 1) {
    // search
    const { searchPayload, searchParams } = this.state;
    const params = {
      ...searchParams,
      fromDate: searchPayload.fromDate ? moment(searchPayload.fromDate).format('YYYY-MM-DD') : '',
      toDate: searchPayload.toDate ? moment(searchPayload.toDate).format('YYYY-MM-DD') : '',
      DateMode: getValue(this.state.dateMode),
      pageIndex: pageNo,
      pageSize: PAGE_SIZE
    };
    this.props.getDataPerPage(params);
  }

  handleOpenModal() {
    this.setState({
      isShowModal: !this.state.isShowModal
    });
  }

  handleCloseModal() {
    this.setState({
      isShowModal: false
    });
  }

  onClickDriverCode(item, index, advanceOnConsignments) {
    const indexDriverPlan = document.getElementById(`index-driverplan-${index}`).value;
    const mapType = advanceOnConsignments.mapType;
    if (mapType === 'transport-fee') {
      return;
    }
    // console.log('index', index);
    this.setState({
      modalData: advanceOnConsignments,
      isShowModal: true
    });
  }

  renderModalDetail() {
    return (
      <Row className="align-items-center">
        <Col sm={12}>
          <Row className="mt-1">
            <Col sm={12} md={12} lg={12} xl={8}></Col>
            <Col sm={12} md={12} lg={12} xl={4}>
              <Modal
                backdrop="static"
                isOpen={this.state.isShowModal}
                toggle={() => this.handleOpenModal('create')}
                className={'modal-primary modal-lg ' + this.props.className}
              >
                <ModalHeader toggle={() => this.handleOpenModal('create')}>Thông tin chuyến xe</ModalHeader>
                <ModalBody>
                  <ModalDetail
                    value={this.state.modalData}
                    handleCloseModal={() => this.handleCloseModal()}
                    onHandleSubmit={(payload) => this.onHandleSubmit(payload)}
                  />
                </ModalBody>
              </Modal>
            </Col>
          </Row>
        </Col>
      </Row>
    );
  }

  render() {
    return (
      <div>
        <Row>
          <Col>
            <Card className={styleWithCard()}>
              {this.renderSetupDialog()}
              {this.renderModalDetail()}
              <CardHeader>{this.renderCardHeader()}</CardHeader>
              <CardBody>
                {this.renderHeaderTable()}
                {this.renderTableData()}
                {this.renderPagination()}
              </CardBody>
            </Card>
          </Col>
        </Row>
      </div>
    );
  }
}

function mapStateToProps(state) {
  return {
    loading: state.settingInfoStore.loading || state.setupDialogStore.loading || state.consignmentReportStore.loading,
    columns: state.setupDialogStore.displayColumns,
    dataItems: state.settingInfoStore.dataItems,
    listPerPage: state.consignmentReportStore.listPerPage,
    pagination: state.consignmentReportStore.pagination,
    columnInfos: state.setupDialogStore.displayColumnInfos,
    displayColumnInfos: state.setupDialogStore.displayColumns
  };
}

const mapDispatchToProps = (dispatch) => {
  return {
    exportExcel: (data) => dispatch(exportExcel(data)),
    fetchSetupDialogColumns: (screenName) => dispatch(fetchSetupDialogColumns(screenName)),
    getSettingInfoByGroupId: (groupId) => dispatch(getSettingInfoByGroupId(groupId)),
    getDataPerPage: (params) => dispatch(getDataPerPage(params)),
    getDataPerPageAll: (params) => dispatch(getDataPerPageAll(params))
  };
};

export default connect(mapStateToProps, mapDispatchToProps)(ConsignmentReport);
