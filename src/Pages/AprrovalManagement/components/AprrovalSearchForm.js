// Import library
import React, {
  Component
  // Fragment
} from 'react';
import { connect } from 'react-redux';
import {
  Button,
  Col,
  InputGroup,
  // Input
  Row
} from 'reactstrap';
import {
  // getValue,
  normalizeToOptions
} from 'commons/SelectUtils';
// import custom utils
import {
  dispatchFunctionMap,
  // isNull,
  // isNullOrEmpty,
  retrieveFormValues
} from 'commons/utils';
import { headerPaging } from 'const/styleConstant';
import moment from 'moment';
import PropTypes from 'prop-types';
import { change, Field, reduxForm } from 'redux-form';
import CustomizePaginationNew from 'views/CustomizePaginationNew';
// import custom components
import { renderField } from 'views/FormComponent/CustomInput';
// import { SCREEN_NAME } from '../../../const/common';
// import SelectInput from '../../../views/CustomInput/SelectInput';

//#region constant START
export const APRROVAL_SEARCH_FORM_NAME = 'APRROVAL_SEARCH_FORM_NAME';
//#endregion
const WAITING_FOR_APPROVED_STATUS_ID = 2;
const APPROVED_STATUS_ID = 3;
const fieldSearchOptions = [
  {
    label: 'Mã phê duyệt',
    value: 1
  },
  {
    label: 'Nội dung',
    value: 2
  }
];
class AprrovalSearchForm extends Component {
  onClickSearch = async (values) => {
    await this.props.change('approvalStatus', values);
    const submitData = { ...this.props.searchFormData };
    this.props.onClickSearch(submitData);
  };

  onChangeDate = async (values) => {
    await this.props.change('monthYear', values);
    const submitData = { ...this.props.searchFormData };
    this.props.onClickSearch(submitData);
  };

  onClickAdd = () => {
    this.props.onClickOpenFormModal({}, 'create');
  };

  renderAppearSearchHeader() {
    return (
      <Row form>
        {/* <Col lg={12} md={12} sm={12}> */}
        {/* <InputGroup> */}
        <Col md={3}>
          <Field
            type="month"
            name="monthYear"
            component={renderField}
            onChange={(values) => this.onChangeDate(values)}
          />
        </Col>
        {/* <Col style={{ paddingRight: 0 }}>
              <Field className="ml-2" type="hidden" name="approvalStatus" component={renderField} />
            </Col>
            <Col style={{ paddingRight: 0 }}>
              <Field className="ml-2" type="hidden" name="approvedCode" component={renderField} />
            </Col>
            <Col style={{ paddingRight: 0 }}>
              <Field className="ml-2" type="hidden" name="approvedContent" component={renderField} />
            </Col>  */}
        <Col>
          <InputGroup className={headerPaging}>
            <Button
              // block
              type="button"
              color="success"
              onClick={() => this.onClickAdd()}
            >
              <i className="fa fa-plus" /> Thêm mới
            </Button>
            <CustomizePaginationNew
              {...this.props.pagination}
              onChange={(page) => this.props.handleOnChangePage(page)}
            />
          </InputGroup>
        </Col>
      </Row>
    );
  }

  render() {
    return (
      <div>
        <Row className=" mb-1">
          <Col lg={12} md={12} sm={12}>
            {this.renderAppearSearchHeader()}
          </Col>
        </Row>
      </div>
    );
  }
}

AprrovalSearchForm.propTypes = {
  onClickSearch: PropTypes.func,
  onClickAdd: PropTypes.func,
  onChangeSearchField: PropTypes.func
};

function getFormInitialValues(state, props) {
  const initialValues = {
    SearchValue: '',
    monthYear: moment().format('YYYY-MM'),
    approvalStatus: null,
    searchField: null
  };
  return initialValues;
}

function mapStateToProps(state, props) {
  const searchFormData = retrieveFormValues(state, APRROVAL_SEARCH_FORM_NAME);
  return {
    initialValues: getFormInitialValues(state, props),
    searchFormData,
    approvalStatuses: normalizeToOptions(state.aprrovalStore?.allApprovalStatuses, 'Name'),
    ...state.aprrovalStore
  };
}

function mapDispatchToProps(dispatch) {
  const functionsMap = {
    change
  };

  return dispatchFunctionMap(functionsMap)(dispatch);
}

export default connect(mapStateToProps)(reduxForm({ form: APRROVAL_SEARCH_FORM_NAME })(AprrovalSearchForm));
