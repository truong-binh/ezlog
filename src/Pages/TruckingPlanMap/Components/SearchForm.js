import React, { Component } from 'react';
import { connect } from 'react-redux';
import { Button, Card, CardBody, CardHeader, Col, ListGroup, ListGroupItem, Row } from 'reactstrap';
import { retrieveFormValues } from 'commons/utils';
import PropTypes from 'prop-types';
import { Field, reduxForm } from 'redux-form';
import SearchableSelectInput from 'views/FormComponent/SearchableSelectInput';

export const MAP_SEARCH_FORM = 'MapSearchForm';
class SearchForm extends Component {
  constructor(props) {
    super(props);
    this.state = {};
  }

  onClickSearch() {
    this.props.onClickSearch();
  }

  render() {
    const { onClickItem, listPosition } = this.props;
    const customerDataRenderSelect = this.props.customers
      ? this.props.customers.map((item) => ({
          label: item.CustomerName,
          value: item.Id
        }))
      : [];
    return (
      <Card form style={{ height: `850px` }}>
        <CardHeader>
          <Row>
            <Col lg={12} md={12} sm={12} style={{ zIndex: 5 }}>
              <Field
                name="Customers"
                type="select"
                placeholder={'Chọn khách hàng'}
                component={SearchableSelectInput}
                // onChange={(values) => this.onChangeCarSelect(values)}
                options={customerDataRenderSelect}
                isClearable
                isMulti
                closeMenuOnSelect={false}
              />
            </Col>
            <Col lg={12} md={12} sm={12}>
              <Row className="mt-2">
                <Col lg={10} md={10} sm={10}>
                  <Field
                    name="CarsNo"
                    type="select"
                    component={SearchableSelectInput}
                    placeholder={'Chọn xe'}
                    options={this.props?.allCars?.map((car) => ({
                      label: `${car.PrePlateNo}-${car.PlateNo}`,
                      value: car.Id
                    }))}
                    // onChange={(e) => this.changeCarReport(e)}
                    isClearable
                    isMulti
                    closeMenuOnSelect={false}
                  />
                </Col>
                <Col lg={2} md={2} sm={2}>
                  <Button type="button" color="primary" className="float-right" onClick={() => this.onClickSearch()}>
                    <i className="fa fa-search" />
                  </Button>
                </Col>
              </Row>
            </Col>
          </Row>
        </CardHeader>
        <CardBody style={{ overflowY: 'scroll' }}>
          {listPosition.map((location, index) => {
            return (
              <div key={index}>
                <ListGroup className="list-group-action-hover" onClick={(e) => onClickItem(location)}>
                  <ListGroupItem style={{ border: 'none' }}>
                    <i className="fa fa-car" style={{ marginRight: '10px' }}></i>
                    {location.Numberplate}
                    <span
                      style={{
                        float: 'right',
                        height: '20px',
                        width: '20px',
                        backgroundColor: location.HasTruckingPlan ? '#148231' : '#2afad4',
                        borderRadius: '50%'
                      }}
                    ></span>
                  </ListGroupItem>
                  <ListGroupItem style={{ border: 'none' }}>
                    <i className="fa fa-clock-o" style={{ marginRight: '10px' }}></i>
                    {location.Date}
                  </ListGroupItem>
                  <ListGroupItem style={{ border: 'none' }}>
                    <i className="fa fa-map-marker" style={{ marginRight: '10px' }}></i>
                    {location.Address}
                  </ListGroupItem>
                </ListGroup>{' '}
                <hr />
              </div>
            );
          })}
        </CardBody>
      </Card>
    );
  }
}

SearchForm.propTypes = {
  onClickItem: PropTypes.func
  //   onClickAdd: PropTypes.func
};

function getFormInitialValues(state, props) {
  const initialValues = {
    SearchValue: ''
  };
  return initialValues;
}
function mapStateToProps(state, props) {
  const searchFormData = retrieveFormValues(state, MAP_SEARCH_FORM);
  return {
    initialValues: getFormInitialValues(state, props),
    searchFormData,
    allCars: state.vehicleInfoStore.allData.data
  };
}

export default connect(mapStateToProps)(reduxForm({ form: MAP_SEARCH_FORM })(SearchForm));
