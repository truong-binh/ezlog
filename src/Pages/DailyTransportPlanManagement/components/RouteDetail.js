import React from 'react';
import { connect } from 'react-redux';
import { Button, Form, FormGroup } from 'reactstrap';
import { getValue } from 'commons/SelectUtils';
import { retrieveFormValues } from 'commons/utils';
import { distanceUrl } from 'const/common';
import httpClient from 'HttpClient';
import RouteGroups from 'Pages/DailyTransportPlanManagement/components/RouteGroups';
import { FieldArray, formValueSelector, reduxForm } from 'redux-form';
import { OverlayWrapper } from 'views/ConditionalWrapper';

class RouteDetailForm extends React.Component {
  constructor(props) {
    super(props);
    this.state = {};
  }

  onAddNewRouteGroup = () => {
    const currentRoutes = this.props.selectedRouteValues;
    const length = currentRoutes.length;
    let lastRoute = currentRoutes[length - 1];
    const routeNextToLast = currentRoutes[length - 2];
    const newRoute = {
      StartingPointId: routeNextToLast.DestinationId,
      StartingPoint: routeNextToLast?.Destination,
      DestinationId: null,
      Distance: 0,
      IsLoad: true
    };
    lastRoute = {
      ...lastRoute,
      StartingPointId: null,
      Distance: 0,
      IsLoad: lastRoute.IsLoad ? true : false
    };
    this.getDistancePromise([newRoute, lastRoute]).then((res) => {
      currentRoutes.splice(length - 1, 1, newRoute, lastRoute);
      this.props.change('RouteGroups', currentRoutes);
    });
  };

  onRemoveRouteGroup = () => {
    const currentRoutes = this.props.selectedRouteValues;
    const length = currentRoutes.length;
    if (length < 3) return;
    let lastRoute = currentRoutes[length - 1];
    let routeNextToDelete = currentRoutes[length - 3];
    lastRoute = {
      ...lastRoute,
      StartingPointId: routeNextToDelete.DestinationId,
      Distance: 0
    };
    this.getDistancePromise([lastRoute]).then((res) => {
      const Routes = currentRoutes.slice(0, length - 2).concat([lastRoute]);
      this.props.change('RouteGroups', Routes);
    });
  };

  onChangeDestination = (value, index) => {
    const currentRoutes = [...this.props.selectedRouteValues];
    const destinationId = getValue(value);
    const relatedAddressId = value?.RelatedAddressId ?? null;
    let indexRoute = currentRoutes[index];
    indexRoute = {
      ...indexRoute,
      Destination: value,
      DestinationId: destinationId,
      DestinationRelatedAddressId: relatedAddressId
    };
    const routes = [indexRoute];

    if (index < currentRoutes.length - 1) {
      let nextIndexRoute = currentRoutes[index + 1];
      nextIndexRoute = {
        ...nextIndexRoute,
        StartingPoint: value,
        StartingPointId: destinationId,
        StartingPointRelatedAddressId: relatedAddressId
      };
      routes.push(nextIndexRoute);
    }

    this.getDistancePromise(routes).then((res) => {
      const newRoutes = routes.map((route, j) => {
        const newRoute = {
          ...currentRoutes[index + j],
          ...route,
          Distance: route.Distance,
          StartingPointId: route.StartingPointId,
          DestinationId: route.DestinationId,
          IsLoad: route.IsLoad,
          StartingPointRelatedAddressId: route.StartingPointRelatedAddressId,
          DestinationRelatedAddressId: route.DestinationRelatedAddressId
        };
        return newRoute;
      });

      currentRoutes.splice(index, newRoutes.length, ...newRoutes);
      this.props.change('RouteGroups', [...currentRoutes]);
    });
  };

  onChangeStartingPoint = (value, index) => {
    const currentRoutes = this.props.selectedRouteValues;
    const startingPointId = getValue(value);
    const relatedAddressId = value?.RelatedAddressId ?? null;
    const { RouteGroups } = this.props.formData;
    let indexRoute = currentRoutes[index];
    indexRoute = {
      ...indexRoute,
      StartingPoint: value,
      StartingPointId: startingPointId,
      StartingPointRelatedAddressId: relatedAddressId
    };
    let lastRoute = currentRoutes[currentRoutes.length - 1];

    if (!RouteGroups[currentRoutes.length - 1].DestinationId) {
      lastRoute = {
        ...lastRoute,
        DestinationId: startingPointId,
        DestinationRelatedAddressId: relatedAddressId
      };
    }
    const routes = [indexRoute, lastRoute];

    this.getDistancePromise(routes).then((res) => {
      let updateRoutes = [...currentRoutes];
      updateRoutes.splice(index, 1, indexRoute);
      updateRoutes.splice(currentRoutes.length - 1, 1, lastRoute);
      this.props.change('RouteGroups', updateRoutes);
    });
  };

  getDistancePromise(routes) {
    return Promise.all(
      routes.map((route, index) => {
        const startingPointId = getValue(route.StartingPointId);
        const destinationId = getValue(route.DestinationId);
        const params = { startingPointId, destinationId };
        return httpClient.get(distanceUrl, { params }).then((res) => {
          // console.log('process get distance response START....');
          if (res.data.data) {
            routes[index].Distance = res.data.data.Distance;
          } else {
            routes[index].Distance = 0;
          }
          // console.log('process get distance response END');
          return routes[index];
        });
      })
    );
  }

  onChangeIsLoad = (event, index) => {
    const value = event.target.checked;
    const currentRoutes = this.props.selectedRouteValues;
    let indexRoute = currentRoutes[index];
    indexRoute = {
      ...indexRoute,
      IsLoad: value
    };
    const newRoutes = [...currentRoutes];
    newRoutes.splice(index, 1, indexRoute);
    this.props.change('RouteGroups', newRoutes);
  };

  render() {
    const { pristine, submitting, invalid, handleCloseModal, address } = this.props;
    return (
      <OverlayWrapper active={this.props.loading}>
        <Form>
          <FieldArray
            component={RouteGroups}
            allAddresses={address}
            name="RouteGroups"
            selectedRouteValues={this.props.selectedRouteValues}
            onAddNewField={this.onAddNewRouteGroup}
            onRemoveField={this.onRemoveRouteGroup}
            onChangeDestination={this.onChangeDestination}
            onChangeStartingPoint={this.onChangeStartingPoint}
            onChangeIsLoad={this.onChangeIsLoad}
          />
          <FormGroup className="submitSection">
            <Button
              className="submitBtn float-right"
              type="submit"
              disabled={submitting || pristine || invalid}
              color="success"
              onClick={this.props.handleSubmit(this.props.onHandleSubmit)}
            >
              <i className="fa fa-save"></i>&nbsp; Lưu
            </Button>
            <Button className="submitBtn float-right ml-2" color="secondary" onClick={() => handleCloseModal()}>
              <i className="fa fa-times"></i>&nbsp; Đóng
            </Button>
          </FormGroup>
        </Form>
      </OverlayWrapper>
    );
  }
}

function validate(values) {
  const errors = {};

  return errors;
}

const selector = formValueSelector('RouteDetailForm');

function getSelectedRoutes(Routes) {
  if (!Routes) return [];
  else return Routes;
}

const mapStateToProps = (state, props) => {
  const Routes = selector(state, 'RouteGroups');
  const selectedRouteValues = getSelectedRoutes(Routes);
  return {
    initialValues: { RouteGroups: props?.formValues, routeGroupDetailIndex: props.routeGroupDetailIndex },
    selectedRouteValues: selectedRouteValues,
    formData: retrieveFormValues(state, 'RouteDetailForm')
  };
};

export default connect(
  mapStateToProps,
  {}
)(
  reduxForm({
    form: 'RouteDetailForm',
    validate
  })(RouteDetailForm)
);
