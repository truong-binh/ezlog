import React, { Component } from 'react';
import { Marker, Popup, Tooltip } from 'react-leaflet';
import { ListGroup, ListGroupItem } from 'reactstrap';
import L from 'leaflet';

import 'leaflet/dist/leaflet.css';

const carIcon = L.icon({
  iconUrl: require('../../../assets/img/brand/ro_mooc.png'),
  iconSize: new L.Point(73, 28)
});

export default class MarkerWithInfoWindow extends Component {
  constructor(props) {
    super(props);
    this.state = {
      isOpen: false
    };
    this.toggle = this.toggle.bind(this);
    this.closeHover = this.closeHover.bind(this);
  }

  toggle() {
    this.setState({
      isOpen: !this.state.isOpen
    });
  }

  closeHover() {
    this.setState({
      isOpen: false
    });
  }

  render() {
    const { location, onClickMarkers } = this.props;
    const position = [location.Lt, location.Ln];

    return (
      <Marker
        eventHandlers={{
          click: () => {
            onClickMarkers(location);
          },
          mouseover: (e) => {
            // e.target.setIcon(
            //   L.icon({
            //     iconUrl: require('../../../assets/img/brand/ro_mooc.png'),
            //     iconSize: new L.Point(109, 32),
            //     zIndex: 1
            //   })
            // );
            e.target.openPopup();
          },
          mouseout: (e) => {
            // e.target.setIcon(carIcon);
            e.target.closePopup();
          }
        }}
        position={position}
        icon={carIcon}
      >
        <Tooltip direction="bottom" offset={[0, 5]} opacity={1} permanent>
          {location.Numberplate}
        </Tooltip>
        <Popup>
          <div>
            <ListGroup>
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
            </ListGroup>
          </div>
        </Popup>
      </Marker>
    );
  }
}
