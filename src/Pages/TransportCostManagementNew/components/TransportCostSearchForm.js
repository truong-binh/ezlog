// Import library
import React, {
  Component
  // Fragment
} from 'react';
import { connect } from 'react-redux';
import { Button, Col, InputGroup, Row } from 'reactstrap';
// import custom utils
import {
  // isNull,
  // isNullOrEmpty,
  retrieveFormValues
} from 'commons/utils';
import { headerPaging } from 'const/styleConstant';
import PropTypes from 'prop-types';
import { reduxForm } from 'redux-form';
import CustomizePaginationNew from 'views/CustomizePaginationNew';
// import { SCREEN_NAME } from '../../../const/common';
// import SelectInput from '../../../views/CustomInput/SelectInput';

//#region constant START
export const TRANSPORT_COST_SEARCH_FORM_NAME = 'TRANSPORT_COST_SEARCH_FORM_NAME';
//#endregion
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
class TransportCostNewSearchForm extends Component {
  onClickSearch = () => {
    this.props.onClickSearch();
  };

  onClickAdd = () => {
    this.props.onClickOpenFormModal({}, 'create');
  };

  onKeyUp = (e) => {
    if (e.key === 'Enter') {
      this.props.onClickSearch();
    }
  };

  renderAppearSearchHeader() {
    return (
      <Row form>
        <Col lg={12} md={12} sm={12}>
          <InputGroup className={headerPaging}>
            <Button
              // block
              type="button"
              color="success"
              onClick={() => this.onClickAdd()}
              style={{ paddingLeft: 2, paddingRight: 4, border: 7 }}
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
        <Row>
          <Col lg={12} md={12} sm={12}>
            {this.renderAppearSearchHeader()}
          </Col>
        </Row>
      </div>
    );
  }
}

TransportCostNewSearchForm.propTypes = {
  onClickSearch: PropTypes.func,
  onClickAdd: PropTypes.func,
  onChangeSearchField: PropTypes.func
};

function getFormInitialValues(state, props) {
  const initialValues = {
    value: ''
  };
  return initialValues;
}

function mapStateToProps(state, props) {
  const searchFormData = retrieveFormValues(state, TRANSPORT_COST_SEARCH_FORM_NAME);
  return {
    initialValues: getFormInitialValues(state, props),
    searchFormData,
    ...state.TransportCostNewStore
  };
}

export default connect(mapStateToProps)(
  reduxForm({ form: TRANSPORT_COST_SEARCH_FORM_NAME })(TransportCostNewSearchForm)
);
