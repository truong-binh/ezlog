import React, { Fragment } from 'react';
import { connect } from 'react-redux';
import { toast, ToastContainer } from 'react-toastify';
import {
  Button,
  Col,
  Input,
  InputGroup,
  InputGroupAddon,
  InputGroupText,
  Modal,
  ModalBody,
  ModalHeader,
  Row
} from 'reactstrap';
import { fetchReports, fetchSetupDialogColumns, setReportSearchParams } from 'actions';
import {
  capNhatMothYearAction,
  monthlySalaryTimekeeping,
  StatusInfoAction,
  toggleDetailAction,
  updateAllMonth
} from 'actions/TimeSheetAction';
import { Popconfirm } from 'antd';
import { TIME_SHOW_ALERT_MESS } from 'const/common';
import moment from 'moment';

import FileUploaderButton from './FIleUploaderButton';
import FormTimeSheet from './form/FormTimeSheet';
import ReportForm from './util/index';
// import './react_dates_overrides.css';
import { preprocessingReportsForProductSalary } from './utils';

import 'Pages/Report/Form/react_dates_overrides.css';
import 'react-dates/initialize';
import 'react-dates/lib/css/_datepicker.css';
import 'react-toastify/dist/ReactToastify.css';
import { EditOutlined, PlusOutlined } from '@ant-design/icons';

// const [demoDate, setDemoDate] = useState(new Date());

class ChargeControlReport extends React.Component {
  constructor(props) {
    super(props);
    this.state = {
      title: 'Báo cáo chấm công',
      reportUrl: '/GeneralAdvancePaymentAndSettlementReport/paging/page',
      searchUrl: '/GeneralAdvancePaymentAndSettlementReport/paging/page',
      showSearch: true,
      preprocessingReportsFunc: preprocessingReportsForProductSalary,
      screenName: 'TimeSheet',
      loading: false,
      month: moment().format('YYYY-MM'),
      startDate: moment().startOf('month'),
      endDate: moment(),

      showReportForm: false,
      searchReports: {
        monthYear: ''
      }
    };
  }

  componentDidMount() {
    //cap nhat ngay
    const date = new Date();
    const monthYear = moment(date).format('YYYY-MM');
    this.setState({
      searchReports: {
        monthYear: monthYear
      }
    });
    //
    this.timeout = setTimeout(() => {
      this.handleSearch(1);
      this.setState({ loading: true });
    }, 100);
    this.props.StatusInfoAction();
  }

  componentWillUnmount() {
    if (this.timeout) {
      clearTimeout(this.timeout);
    }
  }
  toggleDetail() {
    this.setState({ showReportForm: !this.state.showReportForm });
  }

  onHandleDateChange(startDate, endDate) {
    this.props.setReportSearchParams({
      startDate: startDate,
      endDate: endDate
    });

    this.setState({ startDate: startDate, endDate: endDate });
    const pageNo = 1;
    const search = { ...this.props.search, startDate, endDate };
    this.handleSearch(pageNo, search);
  }

  extractSearchParams(search) {
    const searchParams = {
      fromDate: search.startDate ? search.startDate.format('YYYY-MM-DD') : '',
      toDate: search.endDate ? search.endDate.format('YYYY-MM-DD') : ''
    };
    return searchParams;
  }

  handleSearch = (page = 1, search = this.props.search) => {
    const searchParams = this.extractSearchParams(search);
    this.fetchReports(this.state.searchUrl, page, this.props.pagination.pageSize, searchParams);
    this.setState({ searching: true, loading: true });
  };

  fetchReports(url, page, size, searchParams) {
    this.props
      .fetchReports(url, page, size, searchParams)
      .then((res) => {})
      .catch((err) => {
        toast.error(this.props.reportAlertMessage, {
          containerId: 'paymentSettlementReportNotificationToast',
          autoClose: TIME_SHOW_ALERT_MESS
        });
      })
      .finally(() => {
        this.setState({ loading: true });
      });
  }
  handleChangeMonth = (e) => {
    const { value } = e.target;
    this.props.capNhatMothYearAction(value);

    this.props.monthlySalaryTimekeeping(value);
  };

  onShowHideSearch = () => {
    const currentValue = !this.state.showSearch;
    this.setState({ showSearch: currentValue });
  };

  renderModal = () => {
    return (
      <Modal
        isOpen={this.props.showReportForm}
        toggle={() => this.props.toggleDetailAction('create')}
        className={'modal-primary modal-lg '}
      >
        <ModalHeader toggle={() => this.props.toggleDetailAction()}>Bảng chấm công</ModalHeader>
        <ModalBody>
          <FormTimeSheet />
        </ModalBody>
      </Modal>
    );
  };

  handleUpdateAllMonth = () => {
    const monthYear = this.props.monthYear;
    this.props.updateAllMonth(monthYear).then((res) => {
      this.props.monthlySalaryTimekeeping(monthYear);
      toast.info('Chấm công thành công');
    });
  };

  renderSearchForm = () => {
    return (
      <Row>
        <Col lg={3} md={3} sm={12}>
          <InputGroup>
            <InputGroupAddon addonType="prepend">
              <InputGroupText>
                <i className="fa fa-calendar"></i>
              </InputGroupText>
            </InputGroupAddon>
            <Input
              onChange={this.handleChangeMonth}
              type="month"
              value={this.props.monthYear}
              max={moment().format('YYYY-MM')}
            />
          </InputGroup>
        </Col>

        <Col style={{display: 'flex', textAlign: 'right', justifyContent: 'right'}}>
          <Popconfirm
            placement="bottom"
            title={'Chấm công'}
            description={'Khi bạn chấm công các dữ liệu cũ sẽ được xóa đi và cập nhật bởi dữ liệu mới'}
            onConfirm={() => {
              this.handleUpdateAllMonth();
            }}
            okText="Xác nhận"
            cancelText="Từ chối"
            overlayStyle={{ width: '400px' }}
            fontSize={100}
          >
            <Button className="btn-primary">
              <EditOutlined/>Chấm công cả tháng
            </Button>
          </Popconfirm>
          <Button className="btn-primary" onClick={() => this.props.toggleDetailAction()}>
            <PlusOutlined /> Thêm mới
          </Button>
          <InputGroupAddon addonType="prepend" style={{ marginLeft: 5, float: 'right' }}>
            <FileUploaderButton
              label="Nhập từ excel"
              onChangeFile={this.onChangeFile}
              onClickRaiseButton={this.onClickImportExcel}
              disabled
            />
          </InputGroupAddon>
        </Col>
      </Row>
    );
  };
  handleOpenModalReport = (status, data) => {
    this.setState({
      showReportForm: !this.state.showReportForm
    });
  };

  render() {
    // console.log(this.state.preprocessingReportsFunc)
    const exportTitle = `Báo cáo tổng hợp chấm công (${this.state.startDate?.format('DD/MM/YYYY') ?? ``} - ${
      this.state.endDate?.format('DD/MM/YYYY') ?? ``
    } )`;
    const reportTitle = `Báo cáo tổng hợp chấm công`;
    const subTitle = `(${this.state.startDate?.format('DD/MM/YYYY') ?? ``} - ${
      this.state.endDate?.format('DD/MM/YYYY') ?? ``
    } )`;
    const filterBy = {
      fullName: 'input'
    };
    return (
      <Fragment>
        <ToastContainer containerId={'paymentSettlementReportNotificationToast'} position={toast.POSITION.TOP_CENTER} />
        <ReportForm
          title={this.state.title}
          exportTitle={exportTitle}
          searchUrl={this.state.searchUrl}
          reportTitle={reportTitle}
          subTitle={subTitle}
          searchPlaceHolder={this.state.searchPlaceHolder}
          screenName={this.state.screenName}
          preprocessingReportsFunc={this.state.preprocessingReportsFunc}
          makeAdditionalDataFunc={(item, index, pagination, ...params) => {
            const result = {};
            result.STT = index + 1;
            return result;
          }}
          customSearch={{
            render: this.renderSearchForm,
            extractSearchParams: this.extractSearchParams
          }}
          filterBy={filterBy}
        />
        {this.renderModal()}
      </Fragment>
    );
  }
}

function mapStateToProps(state) {
  return {
    pagination: state.reportStore.pagination,
    alertMessage: state.vehicleInfoStore.alertMessage,
    search: state.reportStore.search,
    showReportForm: state.TimeSheetReducer?.showReportForm,
    monthYear: state.TimeSheetReducer?.monthYear
  };
}

export default connect(mapStateToProps, {
  StatusInfoAction,
  fetchReports,
  setReportSearchParams,
  fetchSetupDialogColumns,
  toggleDetailAction,
  monthlySalaryTimekeeping,
  capNhatMothYearAction,
  updateAllMonth
})(ChargeControlReport);
