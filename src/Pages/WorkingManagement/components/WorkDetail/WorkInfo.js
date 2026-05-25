import React, { Component } from 'react';
import { isNullOrEmpty } from 'commons/utils';
import moment from 'moment';
import PropTypes from 'prop-types';

import './style.css';

class WorkInfo extends Component {
  renderTaskInfo() {
    const { working } = this.props;
    return (
      <div className="attributes">
        <div className="splitcontent">
          <div className="splitcontentleft">
            <div className="status attribute">
              <div className="label">Trạng thái:</div>
              <div className="value">{working?.WorkingStatusInfo?.Name}</div>
            </div>
            <div className="priority attribute">
              <div className="label">Độ ưu tiên:</div>
              <div className="value">{working?.WorkingPriorityInfo?.Name}</div>
            </div>
            <div className="assigned-to attribute">
              <div className="label">Người làm:</div>
              <div className="value">{working?.Assignee?.UserName}</div>
            </div>
            <div className="start-date attribute">
              <div className="label">Ngày bắt đầu:</div>
              <div className="value">{working?.StartDate ? moment(working?.StartDate).format('DD/MM/YYYY') : ''}</div>
            </div>
            <div className="due-date attribute">
              <div className="label">Hạn hoàn thành:</div>
              <div className="value">{working?.DueDate ? moment(working?.DueDate).format('DD/MM/YYYY') : ''}</div>
            </div>
            <div className="estimated-hours attribute">
              <div className="label">Số giờ dự kiến:</div>
              <div className="value">{working?.EstimatedTime}</div>
            </div>
          </div>
          <div className="splitcontentleft">
            <div className="done-percent attribute">
              <div className="label">% Hoàn thành công việc:</div>
              <div className="value">{working?.Done ?? 0}%</div>
            </div>
            <div className="complete-date attribute">
              <div className="label">Ngày hoàn thành:</div>
              <div className="value">
                {working?.CompleteDate ? moment(working?.CompleteDate).format('DD/MM/YYYY') : ''}
              </div>
            </div>
            <div className="spent-hours attribute">
              <div className="label">Số giờ thực tế:</div>
              <div className="value">{working?.SpentHour}</div>
            </div>
            <div className="spent-hours attribute">
              <div className="label">Trạng thái phê duyệt:</div>
              <div className="value">{working?.WorkingApprovalStatusInfo?.Name}</div>
            </div>
            <div className="spent-hours attribute">
              <div className="label">Người phê duyệt:</div>
              <div className="value">{working?.Approver?.UserName}</div>
            </div>
            <div className="complete-date attribute">
              <div className="label">Ngày phê duyệt:</div>
              <div className="value">
                {working?.ApprovalDate ? moment(working?.ApprovalDate).format('DD/MM/YYYY') : ''}
              </div>
            </div>
          </div>
        </div>
      </div>
    );
  }

  renderDescription() {
    const { working } = this.props;
    return (
      <div className="description">
        <p>
          <strong>Mô tả</strong>
        </p>
        <div className="wiki">
          <p>{working?.Description}</p>
        </div>
      </div>
    );
  }

  renderAttachment() {
    const { working } = this.props;
    const workingFiles = working.ListWorkingFileInfo;
    return (
      !isNullOrEmpty(workingFiles) && (
        <>
          <p>
            <strong>Files</strong>
          </p>
          <div className="attachments">
            <table>
              <tbody>
                {workingFiles.map((file, index) => (
                  <tr key={index}>
                    <td>
                      <a className="icon icon-attachment" href={`${file.FileUrl}`}>
                        {file.FileName}
                      </a>{' '}
                      <span className="size">(${file.Size / 1024} KB)</span>
                    </td>
                    <td></td>
                    <td>
                      <i
                        className="fa fa-trash"
                        onClick={(event) => {
                          const isAgree = window.confirm(`Bạn có đồng ý xóa file ${file.FileName} không?`);
                          if (isAgree) {
                            this.props.onClickDeleteFile(file.Id);
                          }
                          return false;
                        }}
                      />
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </>
      )
    );
  }

  render() {
    return (
      <div>
        <div style={{ marginLeft: 14 }}>
          {this.renderTaskInfo()}
          <hr />
          {this.renderDescription()}
          <hr />
          {this.renderAttachment()}
        </div>
      </div>
    );
  }
}

WorkInfo.propTypes = {
  working: PropTypes.object,
  onClickDeleteFile: PropTypes.func
};

export default WorkInfo;
