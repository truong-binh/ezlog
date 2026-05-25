import React, { useEffect, useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { useHistory } from 'react-router-dom';
import { Card, CardBody, Row, Col, Button } from 'reactstrap';
import { Bar } from 'react-chartjs-2';
import moment from 'moment';
import {
  getRealTimeTractorTrailer,
  getTruckingPlanGrouped,
  getPermissions,
  GetRevenueByDay,
  GetReportPayment,
  GetFuelUsageReport,
  GetSemiTrailerWeight
} from 'actions';
import { formatNumberCalculateResult } from 'commons/MathUtils';
import { registerTopicFirebase } from 'commons/notificationConfigUtils';
import { decodeJwt } from 'commons/utils';
import { 
  vietSubDataCarHeader, 
  vietsubRealTimeTractorTrailer 
} from './data';
import WarningCarTable from './WarningCarTable';
import './Dashboard.css';

const Dashboard = () => {
  const dispatch = useDispatch();
  const history = useHistory();
  const [loading, setLoading] = useState(false);
  const [dataCarHeader, setDataCarHeader] = useState([]);

  // Get data from Redux store - GIỐNG FILE CŨ
  const { 
    RealTimeTractorTrailer = [], 
    TruckingPlanGrouped = [], 
    RevenueByDay = [],
    SemiTrailerWeight = [],
    Permissions = []
  } = useSelector((state) => state.dashboardStore || {});

  // Register Firebase notification - GIỐNG FILE CŨ
  const registerTopicForNotification = () => {
    const accessToken = localStorage.getItem('access_token');
    if (!accessToken) return;
    const decodeTokenInfo = decodeJwt(accessToken);
    const { groups = '', companyName } = decodeTokenInfo;
    const payload = {
      user_id: +localStorage.getItem('employeeInfoId'),
      db_id: +localStorage.getItem('companyId'),
      user_name: localStorage.getItem('username'),
      full_name: localStorage.getItem('displayName'),
      company_name: companyName,
      group_ids: groups.split(',')?.map((el) => +el)
    };
    registerTopicFirebase(payload);
  };

  // Load all dashboard data - GIỐNG FILE CŨ
  const loadDashboardData = async () => {
    setLoading(true);
    try {
      await dispatch(getRealTimeTractorTrailer());
      await dispatch(getTruckingPlanGrouped());
      await dispatch(getPermissions());
      
      const fromDate = moment().add(-7, 'days').format('YYYY-MM-DD');
      const toDate = moment().format('YYYY-MM-DD');
      await dispatch(GetSemiTrailerWeight({ fromDate, toDate }));
      
      // Load revenue, payment, fuel data - GIỐNG FILE CŨ
      const results = await Promise.all([
        dispatch(GetRevenueByDay()),
        dispatch(GetReportPayment()),
        dispatch(GetFuelUsageReport())
      ]);
      
      const dataHeader = results.map((item) => item.value?.data?.data || []);
      setDataCarHeader(dataHeader);
      
      // Register notification
      registerTopicForNotification();
    } catch (error) {
      console.error('Error loading dashboard data:', error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadDashboardData();
  }, []);

  // Calculate percent change - GIỐNG FILE CŨ
  const getPercent = (item) => {
    if (!item || !item[0] || !item[1]) return 0;
    const percent = item[1].Total - item[0].Total;
    return percent === -Infinity ? 0 : percent;
  };

  const formatPercent = (item) => {
    if (!item || !item[0] || !item[1]) return '0';
    const percent = (item[1].Total / item[0].Total) * 100;
    const result = percent === -Infinity ? 0 : percent;
    return formatNumberCalculateResult(Math.abs(percent ? result : 0), 0)
      .toString()
      .replace(/\B(?=(\d{3})+(?!\d))/g, ',');
  };

  // Map dataCarHeader với vietSubDataCarHeader từ data.js - GIỐNG FILE CŨ
  const arrCarHeader = dataCarHeader.map((item, index) => {
    return {
      Total: (item.length > 1 ? item?.[1] : item?.[0])?.Total?.toString().replace(/\B(?=(\d{3})+(?!\d))/g, ',') ?? 0,
      percen: getPercent(item),
      percenFormat: formatPercent(item),
      name: vietSubDataCarHeader[index]?.name,
      unit: vietSubDataCarHeader[index]?.unit,
      time: vietSubDataCarHeader[index]?.time,
      linkTo: vietSubDataCarHeader[index]?.linkTo,
      disable: vietSubDataCarHeader[index]?.disable,
      chartData: item.map(it => it?.Total || 0)
    };
  });

  // Map RealTimeTractorTrailer với vietsubRealTimeTractorTrailer từ data.js - GIỐNG FILE CŨ
  const arrayRealTimeTractorTrailer = [];
  RealTimeTractorTrailer.forEach((item) => {
    Object.keys(item).forEach((it) => {
      if (it === 'TractorTrailerCount') return;
      if (vietsubRealTimeTractorTrailer[it]) {
        arrayRealTimeTractorTrailer.push({
          key: it,
          vietsub: vietsubRealTimeTractorTrailer[it].realTime,
          svgTractorTrailer: vietsubRealTimeTractorTrailer[it].svg,
          color: vietsubRealTimeTractorTrailer[it].color,
          value: item[it],
          linkTo: vietsubRealTimeTractorTrailer[it].linkTo,
          disable: vietsubRealTimeTractorTrailer[it].disable
        });
      }
    });
  });

  // Format chart data from TruckingPlanGrouped - GIỐNG FILE CŨ
  const getChartData = () => {
    if (!TruckingPlanGrouped || TruckingPlanGrouped.length === 0) {
      return null;
    }

    const labels = TruckingPlanGrouped.map((item) => moment(item.Date).format('DD/MM'));
    const internalData = TruckingPlanGrouped.map((item) => item.PrimaryCompanyCount || 0);
    const vendorData = TruckingPlanGrouped.map((item) => item.VendorCount || 0);

    return {
      labels: labels,
      datasets: [
        {
          label: 'Xe nội bộ',
          backgroundColor: '#ef4444',
          borderColor: '#ef4444',
          borderWidth: 1,
          data: internalData
        },
        {
          label: 'Xe vendor',
          backgroundColor: '#10b981',
          borderColor: '#10b981',
          borderWidth: 1,
          data: vendorData
        }
      ]
    };
  };

  // Check permission - SỬ DỤNG PERMISSIONS TỪ DATA.JS
  const hasPermission = (permissionCode) => {
    return Permissions && Permissions.includes(permissionCode);
  };

  // Handle card click - NAVIGATE ĐẾN LINK TỪ DATA.JS
  const handleCardClick = (linkTo, permissionCode) => {
    if (permissionCode && !hasPermission(permissionCode)) {
      return;
    }
    if (linkTo) {
      history.push('/' + linkTo);
    }
  };

  // Refresh dashboard
  const handleRefresh = () => {
    loadDashboardData();
  };

  // Render mini chart
  const renderMiniChart = (data) => {
    if (!data || data.length === 0) {
      const chartValues = [...Array(7)].map(() => Math.random() * 100);
      return (
        <div className="mini-chart">
          {chartValues.map((val, i) => (
            <div
              key={i}
              className="mini-bar"
              style={{
                height: `${val}%`,
                backgroundColor: i === chartValues.length - 1 ? '#f97316' : '#fed7aa'
              }}
            />
          ))}
        </div>
      );
    }

    // Normalize data to percentage
    const maxVal = Math.max(...data);
    const normalizedData = data.map(val => (maxVal > 0 ? (val / maxVal) * 100 : 0));
    
    return (
      <div className="mini-chart">
        {normalizedData.slice(-7).map((val, i) => (
          <div
            key={i}
            className="mini-bar"
            style={{
              height: `${val}%`,
              backgroundColor: i === normalizedData.length - 1 ? '#f97316' : '#fed7aa'
            }}
          />
        ))}
      </div>
    );
  };

  // Render stat card - SỬ DỤNG DỮ LIỆU TỪ ARRCARHEADER
  const renderStatCard = (item, index) => {
    if (!item) return null;

    const { Total, percen, percenFormat, name, unit, linkTo, disable, chartData } = item;
    const isPositive = percen >= 0;
    const hasLinkPermission = hasPermission(disable);
    
    return (
      <div 
        className={`stat-card ${hasLinkPermission ? 'clickable' : ''}`}
        onClick={() => hasLinkPermission && handleCardClick(linkTo, disable)}
        style={{ cursor: hasLinkPermission ? 'pointer' : 'default' }}
      >
        <div className="stat-card-header">
          <span className="stat-card-title">{name}</span>
          <i className="fa fa-chart-line stat-card-icon"></i>
        </div>
        <div className="stat-card-value">
          {Total} <span className="stat-card-unit">{unit}</span>
        </div>
        <div className="stat-card-footer">
          <div className={`stat-card-trend ${isPositive ? 'up' : 'down'}`}>
            <i className={`fa fa-arrow-${isPositive ? 'up' : 'down'}`}></i>
            {percenFormat}%
          </div>
          <span className="stat-card-compare">vs {item.time} trước</span>
          {renderMiniChart(chartData)}
        </div>
      </div>
    );
  };

  // Render vehicle status card - SỬ DỤNG ARRAYREALTIME
  const renderVehicleStatusCard = () => {
    // Map colors theo key
    const colorMap = {
      'TractorTrailerAlreadyDispatched': '#3b82f6',
      'TractorTrailerIdling': '#6366f1',
      'TractorTrailerRepairing': '#ef4444',
      'TractorTrailerVendorCount': '#10b981'
    };

    return (
      <Card className="report-card">
        <CardBody>
          <div className="report-header">
            <h5>Báo cáo tỉ lệ sử dụng phương tiện</h5>
            <div className="report-actions">
              <Button 
                color="link" 
                size="sm" 
                className="icon-btn"
                onClick={handleRefresh}
                title="Làm mới"
              >
                <i className="fa fa-refresh"></i>
              </Button>
              <Button 
                color="link" 
                size="sm" 
                className="icon-btn"
                title="Cài đặt"
              >
                <i className="fa fa-cog"></i>
              </Button>
            </div>
          </div>
          
          <div className="vehicle-status-grid">
            {arrayRealTimeTractorTrailer.map((item, index) => {
              const hasLinkPermission = hasPermission(item.disable);
              const borderColor = colorMap[item.key] || '#cbd5e1';
              
              return (
                <div 
                  key={index}
                  className={`status-item ${hasLinkPermission ? 'clickable' : ''}`}
                  style={{ 
                    borderColor: borderColor,
                    cursor: hasLinkPermission ? 'pointer' : 'default'
                  }}
                  onClick={() => hasLinkPermission && handleCardClick(item.linkTo, item.disable)}
                >
                  <div className="status-label">{item.vietsub}</div>
                  <div className="status-value" style={{ color: borderColor }}>
                    {item.value || 0}
                  </div>
                  <div className="status-online">Đang trực tuyến</div>
                </div>
              );
            })}
          </div>
        </CardBody>
      </Card>
    );
  };

  // Render chart
  const renderChart = () => {
    const chartData = getChartData();
    const hasData = chartData && chartData.datasets && chartData.datasets.length > 0;

    const chartOptions = {
      maintainAspectRatio: false,
      responsive: true,
      legend: {
        display: false
      },
      scales: {
        xAxes: [{
          gridLines: {
            display: false
          },
          ticks: {
            fontColor: '#64748b',
            fontSize: 12
          }
        }],
        yAxes: [{
          gridLines: {
            color: '#e2e8f0',
            drawBorder: false
          },
          ticks: {
            beginAtZero: true,
            fontColor: '#64748b',
            fontSize: 12,
            callback: function(value) {
              return value.toLocaleString('vi-VN');
            }
          }
        }]
      },
      tooltips: {
        mode: 'index',
        intersect: false,
        callbacks: {
          label: function(tooltipItem, data) {
            let label = data.datasets[tooltipItem.datasetIndex].label || '';
            if (label) {
              label += ': ';
            }
            label += tooltipItem.yLabel.toLocaleString('vi-VN');
            return label;
          }
        }
      }
    };

    return (
      <Card className="chart-card">
        <CardBody>
          <div className="chart-container">
            {!hasData ? (
              <div className="chart-empty">
                <i className="fa fa-bar-chart"></i>
                <p>Biểu đồ thống kê chi tiết</p>
              </div>
            ) : (
              <div style={{ height: '280px' }}>
                <Bar data={chartData} options={chartOptions} />
              </div>
            )}
            <div className="chart-legend">
              <span className="legend-item">
                <span className="legend-dot red"></span> Xe nội bộ
              </span>
              <span className="legend-item">
                <span className="legend-dot green"></span> Xe vendor
              </span>
            </div>
          </div>
        </CardBody>
      </Card>
    );
  };

  return (
    <div className="dashboard-new-wrapper">
      {loading && (
        <div className="dashboard-loading">
          <i className="fa fa-spinner fa-spin"></i> Đang tải dữ liệu...
        </div>
      )}
      
      <Row className="dashboard-content">
        {/* Main Content - Left */}
        <Col xl={9} lg={8} md={12} className="dashboard-main">
          {/* Stat Cards - SỬ DỤNG ARRCARHEADER */}
          <Row className="stat-cards-row">
            {arrCarHeader.map((item, index) => (
              <Col key={index} lg={4} md={4} sm={12} className="mb-3">
                {renderStatCard(item, index)}
              </Col>
            ))}
          </Row>

          {/* Vehicle Status Report */}
          <Row className="mb-3">
            <Col xs={12}>
              {renderVehicleStatusCard()}
            </Col>
          </Row>

          {/* Chart */}
          <Row>
            <Col xs={12}>
              {renderChart()}
            </Col>
          </Row>
        </Col>

        {/* Sidebar - Right - SỬ DỤNG WARNINGCARTABLE GIỐNG FILE CŨ */}
        <Col xl={3} lg={4} md={12} className="dashboard-sidebar">
          <div className="sidebar-warning-wrapper">
            <WarningCarTable />
            
            {/* Notification Card */}
            <Card className="notification-card">
              <CardBody>
                <div className="notification-header">
                  <i className="fa fa-info-circle"></i>
                  <span>Thông báo hệ thống</span>
                </div>
                <p className="notification-message">
                  Báo trí hệ thống dự kiến diễn ra vào lúc 02:00 ngày mai.
                </p>
                <a href="#" className="notification-link" onClick={(e) => e.preventDefault()}>
                  Xem chi tiết
                </a>
              </CardBody>
            </Card>
          </div>
        </Col>
      </Row>
    </div>
  );
};

export default Dashboard;