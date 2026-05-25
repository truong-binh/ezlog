import React from 'react';
import { Link } from 'react-router-dom';
import moment from 'moment';

export default function DropDownDashBoard({ activeTab, warningCars, handleClick, item }) {
  const isActive = activeTab === item.id;
  const isDanger = item.id === 4; // "Quản lý quá hạn" là danger
  
  return (
    <div className={`dropdown-dashboard ${isDanger ? 'danger' : ''} ${isActive ? 'active' : ''}`}>
      {/* Header */}
      <div className="header-dropdown" onClick={() => handleClick(item.id)}>
        <span>{item.name}</span>
        <i className="fa fa-chevron-right"></i>
      </div>

      {/* Dropdown Content */}
      {isActive && (
        <div className="dropdown-content">
          <div className="table-wrapper">
            {warningCars && warningCars.length > 0 ? (
              <table>
                <thead>
                  <tr>
                    <th>Biển số</th>
                    <th>Loại</th>
                    <th>Ngày hết hạn</th>
                    <th>Còn lại</th>
                  </tr>
                </thead>
                <tbody>
                  {warningCars.map((car, index) => {
                    const expirationDate = car.ExpirationDate 
                      ? moment(car.ExpirationDate).format('DD/MM/YYYY')
                      : 'N/A';
                    
                    const daysLeft = car.ExpirationDate
                      ? moment(car.ExpirationDate).diff(moment(), 'days')
                      : null;
                    
                    const getStatusBadge = () => {
                      if (daysLeft === null) return null;
                      if (daysLeft < 0) {
                        return <span className="status-badge danger">Quá hạn {Math.abs(daysLeft)} ngày</span>;
                      } else if (daysLeft <= 7) {
                        return <span className="status-badge danger">Còn {daysLeft} ngày</span>;
                      } else if (daysLeft <= 30) {
                        return <span className="status-badge warning">Còn {daysLeft} ngày</span>;
                      } else {
                        return <span className="status-badge success">Còn {daysLeft} ngày</span>;
                      }
                    };

                    return (
                      <tr key={index}>
                        <td>
                          <Link to={`/quan-ly-xe/chi-tiet/${car.TractorTrailerId}`}>
                            {car.PlateNumber || car.TractorTrailerPlateNumber || 'N/A'}
                          </Link>
                        </td>
                        <td>{car.TypeName || car.Name || 'N/A'}</td>
                        <td>{expirationDate}</td>
                        <td>{getStatusBadge()}</td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            ) : (
              <div className="empty-state">
                <i className="fa fa-check-circle"></i>
                <p>Không có cảnh báo</p>
              </div>
            )}
          </div>

          {/* Footer - View All Link */}
          {warningCars && warningCars.length > 0 && (
            <div className="dropdown-footer">
              <Link to={getViewAllLink(item.id)}>
                Xem tất cả <i className="fa fa-arrow-right"></i>
              </Link>
            </div>
          )}
        </div>
      )}
    </div>
  );
}

// Helper function to get "View All" link
function getViewAllLink(itemId) {
  switch (itemId) {
    case 0:
      return '/quan-ly-xe/han-dang-kiem';
    case 1:
      return '/quan-ly-xe/han-bao-hiem';
    case 2:
      return '/quan-ly-xe/khau-hao';
    case 3:
      return '/dich-vu/theo-xe';
    case 4:
      return '/quan-ly/qua-han';
    default:
      return '#';
  }
}