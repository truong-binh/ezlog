import React from 'react';

export class TriangleBadges extends React.Component {
  constructor(props) {
    super(props);
  }
  render() {
    return (
      <span
        className="position-absolute translate-middle rounded-0"
        style={{
          width: 0,
          height: 0,
          borderTop: '10px solid transparent',
          borderBottom: '10px solid transparent',
          borderRight: '10px solid red',
          transform: `rotate(${this.props.deg}deg)`,
          transformOrigin: '19% 40%',
          top: this.props.top,
          right: this.props.right
        }}
      >
        {' '}
      </span>
    );
  }
}
