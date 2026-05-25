// import library
import React, { Component } from 'react';
import { connect } from 'react-redux';
// import actions
import {
  actionGetGoodCategory,
  fetchAllRouteAddresses,
  fetchCalculatingType,
  getInteralVehicles as fetchAllInteralTractorTrailers
} from 'actions';
import { getValue, normalizeToOptions } from 'commons/SelectUtils';
//import custom utils
import { composePlateNo, dispatchFunctionMap, retrieveFormValues } from 'commons/utils';
// import custom components
import { TRANSPORT_COST_NEW_FORM_NAME,TransportCostNewForm } from 'Pages/TransportCostManagementNew/components';
import PropTypes from 'prop-types';
import { change } from 'redux-form';

export const Kms = [
  {
    label: 'Km5',
    value: 5
  },
  {
    label: 'Km10',
    value: 10
  },
  {
    label: 'Km20',
    value: 20
  },
  {
    label: 'Km50',
    value: 50
  },
  {
    label: 'Km100',
    value: 100
  },
  {
    label: 'Km150',
    value: 150
  },
  {
    label: 'Km200',
    value: 200
  },
  {
    label: 'Km400',
    value: 400
  },
  {
    label: 'Km500',
    value: 500
  },
  {
    label: 'Km1000',
    value: 1000
  },
  {
    label: 'Km1200',
    value: 1200
  },
  {
    label: 'Km1300',
    value: 1300
  },
  {
    label: 'Còn lại',
    value: 'Max'
  }
];

class TransportCostNewFormContainer extends Component {
  //#region life cycle
  constructor(props) {
    super(props);
    this.state = {
      loading: true
    };
  }
  componentDidMount() {
    this.props.fetchAllInteralTractorTrailers();
    this.props.getAllGoodCategories();
    this.props.fetchCalculatingType();
    this.props.fetchAllRouteAddresses();
  }
  UNSAFE_componentWillReceiveProps(nextProps) {}
  //#endregion

  //#region  logic START
  onChangeCalculatingType = (value) => {
    if (value !== this.props.formData.ListNorm) {
      switch (getValue(value)) {
        case 1:
        case 2:
        case 5:
          this.props.change(TRANSPORT_COST_NEW_FORM_NAME, 'ListNorm', [{ FromDistance: 0 }]);
          break;
        case 3:
          this.props.change(TRANSPORT_COST_NEW_FORM_NAME, 'ListNorm30', [{ FromDistance: 0, KmsNorm: [{}] }]);
          this.props.change(TRANSPORT_COST_NEW_FORM_NAME, 'ListNorm70', [{ FromDistance: 0, KmsNorm: [{}] }]);
          break;
        case 4:
          this.props.change(TRANSPORT_COST_NEW_FORM_NAME, 'ListNorm100', [{ FromDistance: 0, KmsNorm: [{}] }]);
          break;
        default:
          break;
      }
    }
  };
  onAddNewField = (index, item) => {
    const ListNorm = [...this.props.formData.ListNorm, item];
    this.props.change(TRANSPORT_COST_NEW_FORM_NAME, 'ListNorm', ListNorm);
  };
  onAddNewFieldByType = (field, data) => {
    const ListNorm = [...this.props.formData[field], data];
    this.props.change(TRANSPORT_COST_NEW_FORM_NAME, field, ListNorm);
  };
  onAddNewFieldByKm = (fieldParent, index, data) => {
    const parentListNorm = this.props.formData[fieldParent.field][fieldParent.indexParent];
    const KmsNorm = [...parentListNorm.KmsNorm, data];
    let newData = this.props.formData[fieldParent.field];
    newData[fieldParent.indexParent] = {
      ...newData[fieldParent.indexParent],
      KmsNorm
    };
    // const endIndex = field.lastIndexOf('[')
    // const fieldList = field.slice(0, endIndex);
    // const listDataNew =[...this.props.formData[fieldList], data]
    this.props.change(TRANSPORT_COST_NEW_FORM_NAME, fieldParent.field[fieldParent.field], newData);
  };
  changeDistanceNormal = (e, field, index) => {
    const isLast = index === this.props.formData.ListNorm.length - 1;
    if (!isLast) {
      this.props.change(TRANSPORT_COST_NEW_FORM_NAME, `ListNorm[${index + 1}].FromDistance`, e.target.value);
    }
  };
  changeToDistanceStepNorm = (e, field, index) => {
    const isLast = index === this.props.formData[field].length - 1;
    if (!isLast) {
      const fieldName = field + '[' + (index + 1) + '].' + 'FromDistance';
      this.props.change(TRANSPORT_COST_NEW_FORM_NAME, fieldName, e.target.value);
    }
  };
  //#endregion

  render() {
    const { formLoading, defaultValue, Users } = this.props;
    return (
      <TransportCostNewForm
        {...this.props.options}
        defaultValue={defaultValue}
        formLoading={formLoading}
        onCloseModal={this.props.onCloseModal}
        onHandleSubmit={this.props.onHandleSubmit}
        onChangeCalculatingType={this.onChangeCalculatingType}
        CalculatingTypeId={this.state.CalculatingTypeId}
        onAddNewField={this.onAddNewField}
        onAddNewFieldByType={this.onAddNewFieldByType}
        onAddNewFieldByKm={this.onAddNewFieldByKm}
        changeDistanceNormal={this.changeDistanceNormal}
        changeToDistanceStepNorm={this.changeToDistanceStepNorm}
        // onClickImportFile={this.onClickImportFile}
        // imgSrc={this.state.imgSrc}
      />
    );
  }
}

TransportCostNewFormContainer.propTypes = {
  onHandleSubmit: PropTypes.func,
  onCloseModal: PropTypes.func
};

function mapStateToProps(state, props) {
  return {
    ...state.TransportCostNewStore,
    options: {
      tractorTrailers: normalizeToOptions(state.vehicleInfoStore.allData.data, (item) => composePlateNo(item, true)),
      goodCategories: normalizeToOptions(state.customerStore?.goods?.data ?? [], 'GoodsCategoryName'),
      CalculatingType: normalizeToOptions(state.TransportCostNewStore.calculatingType, 'Name'),
      allAddresses: normalizeToOptions(state.addressStore?.allAddresses, 'Address'),
      Kms
    },
    dataItems: state.settingInfoStore.dataItems,
    dataUnit: state.unitTypeStore.unitType?.data,
    authUser: state.authStore.authUser,
    typeForm: state.aprrovalStore.type,
    formData: retrieveFormValues(state, TRANSPORT_COST_NEW_FORM_NAME)
  };
}

const mapDispatchToProps = (dispatch) => {
  const functionsMap = {
    fetchAllInteralTractorTrailers,
    change,
    getAllGoodCategories: actionGetGoodCategory,
    fetchCalculatingType,
    fetchAllRouteAddresses
  };
  return dispatchFunctionMap(functionsMap)(dispatch);
};

export default connect(mapStateToProps, mapDispatchToProps)(TransportCostNewFormContainer);
